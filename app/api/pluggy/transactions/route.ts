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
    const itemResponse = await fetch(`https://api.pluggy.ai/items/${itemId}`, {
      headers: { "X-API-KEY": apiKey },
    });
    const itemData = await itemResponse.json();
    const itemStatus = itemResponse.ok ? String(itemData.status ?? "ERRO") : "ERRO";
    const updatedAt = itemResponse.ok
      ? String(itemData.lastUpdatedAt ?? new Date().toISOString())
      : new Date().toISOString();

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

    const accounts = (accountsData.results ?? []) as PluggyAccount[];
    const transactions = [];

    for (const account of accounts) {
      const response = await fetch(
        `https://api.pluggy.ai/v2/transactions?accountId=${account.id}&dateFrom=2024-01-01`,
        { headers: { "X-API-KEY": apiKey } }
      );
      const data = await response.json();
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
          amount: transaction.type === "DEBIT" ? -absolute : absolute,
        });
      }
    }

    transactions.sort((a, b) => b.date.localeCompare(a.date));

    const bankTransactions = transactions.filter((item) => item.accountType === "BANK");
    const cashNow = accounts
      .filter((account) => account.type === "BANK")
      .reduce((sum, account) => sum + account.balance, 0);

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
      transactions: transactions.slice(0, 12),
      projection,
      itemStatus,
      updatedAt,
    });
  } catch {
    return NextResponse.json({ error: "Falha ao autenticar na Pluggy" }, { status: 500 });
  }
}