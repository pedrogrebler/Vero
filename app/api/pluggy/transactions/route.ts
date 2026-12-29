import { NextRequest, NextResponse } from "next/server";

type PluggyAccount = {
  id: string;
  name: string;
  balance: number;
  type: string;
};

type PluggyTransaction = {
  id: string;
  description: string;
  amount: number;
  date: string;
  type: string;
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
  const itemId = request.nextUrl.searchParams.get("itemId");
  if (!itemId) {
    return NextResponse.json({ error: "Conta não informada" }, { status: 400 });
  }

  try {
    const apiKey = await pluggyKey();
    const accountsResponse = await fetch(
      `https://api.pluggy.ai/accounts?itemId=${itemId}`,
      { headers: { "X-API-KEY": apiKey } }
    );
    const accountsData = await accountsResponse.json();
    if (!accountsResponse.ok) {
      return NextResponse.json({ error: "Falha ao buscar as contas" }, { status: 500 });
    }

    const accounts = (accountsData.results ?? []) as PluggyAccount[];
    const transactions = [];

    for (const account of accounts) {
      const response = await fetch(
        `https://api.pluggy.ai/v2/transactions?accountId=${account.id}&dateFrom=2024-01-01`,
        { headers: { "X-API-KEY": apiKey } }
      );
      const data = await response.json();
      if (!response.ok) {
        return NextResponse.json({ error: "Falha ao buscar as movimentações" }, { status: 500 });
      }

      for (const transaction of (data.results ?? []) as PluggyTransaction[]) {
        const absolute = Math.abs(transaction.amount);
        transactions.push({
          id: transaction.id,
          description: transaction.description,
          date: transaction.date,
          accountName: account.name,
          amount: transaction.type === "DEBIT" ? -absolute : absolute,
        });
      }
    }

    transactions.sort((a, b) => b.date.localeCompare(a.date));

    return NextResponse.json({
      accounts,
      transactions: transactions.slice(0, 12),
    });
  } catch {
    return NextResponse.json({ error: "Falha ao autenticar na Pluggy" }, { status: 500 });
  }
}