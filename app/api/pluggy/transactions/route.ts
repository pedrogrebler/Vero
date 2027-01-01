import { NextRequest, NextResponse } from "next/server";

type PluggyAccount = {
  id: string;
  name: string;
  balance: number;
  type: string;
  subtype?: string;
  number?: string;
  bankData?: {
    automaticallyInvestedBalance?: number | null;
  };
};

type PluggyTransaction = {
  id: string;
  description: string;
  amount: number;
  date: string;
  type: string;
};

const AUTO_INCLUDED = new Set([601, 618, 611, 662, 659, 660]);

function isChecking(account: { type: string; subtype?: string }) {
  return account.type === "BANK" && account.subtype !== "SAVINGS_ACCOUNT";
}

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
    const itemResponse = await fetch(`https://api.pluggy.ai/items/${itemId}`, {
      headers: { "X-API-KEY": apiKey },
    });
    const itemData = await itemResponse.json();
    const itemStatus = itemResponse.ok ? String(itemData.status ?? "ERRO") : "ERRO";
    const updatedAt = itemResponse.ok
      ? String(itemData.lastUpdatedAt ?? new Date().toISOString())
      : new Date().toISOString();
    const autoIncludedInBalance = AUTO_INCLUDED.has(Number(itemData.connector?.id));
    const bankName = String(itemData.connector?.name ?? "Banco");

    const accountsResponse = await fetch(
      `https://api.pluggy.ai/accounts?itemId=${itemId}`,
      { headers: { "X-API-KEY": apiKey } }
    );
    const accountsData = await accountsResponse.json();
    if (!accountsResponse.ok) {
      return NextResponse.json(
        { error: "Falha ao buscar as contas", itemStatus, updatedAt },
        { status: 500 }
      );
    }

    const rawAccounts = (accountsData.results ?? []) as PluggyAccount[];
    const accounts = rawAccounts.map((account) => ({
      id: account.id,
      name: account.name,
      balance: account.balance,
      type: account.type,
      subtype: account.subtype ?? "",
      automaticInvestment: account.bankData?.automaticallyInvestedBalance ?? null,
      autoIncludedInBalance,
      number: account.number ?? "",
    }));
    const transactions = [];

    for (const account of accounts) {
  let nextPath: string | null =
    `/v2/transactions?accountId=${account.id}&dateFrom=2024-01-01`;
  let pages = 0;

  while (nextPath && pages < 8) {
    const response = await fetch(`https://api.pluggy.ai${nextPath}`, {
      headers: { "X-API-KEY": apiKey },
    });
    const data = (await response.json()) as {
  results?: PluggyTransaction[];
  next?: string | null;
};
    if (!response.ok) {
      return NextResponse.json(
        { error: "Falha ao buscar as movimentações", itemStatus, updatedAt },
        { status: 500 }
      );
    }

    for (const transaction of (data.results ?? []) as PluggyTransaction[]) {
      const absolute = Math.abs(transaction.amount);
      transactions.push({
        id: transaction.id,
        description: transaction.description,
        date: transaction.date,
        accountName: account.name,
        accountType: account.type,
        accountSubtype: account.subtype,
        accountNumber: account.number ?? "",
        amount: transaction.type === "DEBIT" ? -absolute : absolute,
      });
    }

    pages += 1;
    const next = typeof data.next === "string" ? data.next : "";
    nextPath = next
      ? next.startsWith("/v2/")
        ? next
        : `/v2/transactions${next.startsWith("?") ? next : `?${next}`}`
      : null;
  }
}

    transactions.sort((a, b) => b.date.localeCompare(a.date));

    const bankTransactions = transactions.filter(
      (item) => item.accountType === "BANK" && item.accountSubtype !== "SAVINGS_ACCOUNT"
    );
    const cashNow = accounts.filter(isChecking).reduce((sum, account) => sum + account.balance, 0);

    let daily = 0;
    if (bankTransactions.length > 1) {
      const times = bankTransactions.map((item) => new Date(item.date).getTime());
      const spanDays = Math.max(
        1,
        Math.round((Math.max(...times) - Math.min(...times)) / 86400000)
      );
      const net = bankTransactions.reduce((sum, item) => sum + item.amount, 0);
      daily = net / spanDays;
    }

    const projection = [7, 14, 30].map((days) => ({
      days,
      balance: cashNow + daily * days,
    }));

    return NextResponse.json({
      accounts,
      transactions,
      projection,
      itemStatus,
      updatedAt,
      bankName,
    });
  } catch {
    return NextResponse.json({ error: "Falha ao autenticar na Pluggy" }, { status: 500 });
  }
}