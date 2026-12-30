import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

type PluggyAccount = {
  id: string;
  name: string;
  balance: number;
  type: string;
  subtype?: string;
};

async function pluggyKey() {
  const authResponse = await fetch("https://api.pluggy.ai/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      clientId: process.env.PLUGGY_CLIENT_ID,
      clientSecret: process.env.PLUGGY_CLIENT_SECRET,
    }),
  });
  const authData = await authResponse.json();
  if (!authResponse.ok) {
    throw new Error("Falha ao autenticar na Pluggy");
  }
  return authData.apiKey as string;
}

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    return NextResponse.json({ error: "Banco não configurado" }, { status: 500 });
  }

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false },
  });

  const { data: connections, error } = await supabase
    .from("bank_connections")
    .select("user_id, item_id")
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const apiKey = await pluggyKey();
  let saved = 0;
  const plans = new Map<string, string>();
  const used = new Map<string, number>();

  for (const connection of connections ?? []) {
    let plan = plans.get(connection.user_id);
    if (!plan) {
      const { data: userData } = await supabase.auth.admin.getUserById(connection.user_id);
      plan = userData.user?.user_metadata?.plan === "pro" ? "pro" : "essencial";
      plans.set(connection.user_id, plan);
    }
    const count = used.get(connection.user_id) ?? 0;
    const limit = plan === "pro" ? 3 : 1;
    if (count >= limit) continue;
    used.set(connection.user_id, count + 1);

    const accountsResponse = await fetch(
      `https://api.pluggy.ai/accounts?itemId=${connection.item_id}`,
      { headers: { "X-API-KEY": apiKey } }
    );
    const accountsData = await accountsResponse.json();
    if (!accountsResponse.ok) continue;

    const itemResponse = await fetch(`https://api.pluggy.ai/items/${connection.item_id}`, {
      headers: { "X-API-KEY": apiKey },
    });
    const itemData = await itemResponse.json();
    const accounts = (accountsData.results ?? []) as PluggyAccount[];
    const cash = accounts
      .filter((account) => account.type === "BANK" && account.subtype !== "SAVINGS_ACCOUNT")
      .reduce((sum, account) => sum + account.balance, 0);
    const cards = accounts.filter((account) => account.type === "CREDIT");
    const card = cards.reduce((sum, account) => sum + Math.abs(account.balance), 0);

    const { error: insertError } = await supabase.from("cash_snapshots").insert({
      user_id: connection.user_id,
      item_id: connection.item_id,
      cash_balance: cash,
      card_balance: cards.length > 0 ? card : null,
      item_status: itemResponse.ok ? String(itemData.status ?? "") : "ERRO",
    });

    if (!insertError) saved += 1;
  }

  return NextResponse.json({ saved });
}