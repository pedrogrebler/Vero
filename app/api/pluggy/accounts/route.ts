import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const itemId = request.nextUrl.searchParams.get("itemId");
  if (!itemId) {
    return NextResponse.json({ error: "Conta não informada" }, { status: 400 });
  }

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
    return NextResponse.json({ error: "Falha ao autenticar na Pluggy" }, { status: 500 });
  }

  const accountsResponse = await fetch(
    `https://api.pluggy.ai/accounts?itemId=${itemId}`,
    { headers: { "X-API-KEY": authData.apiKey } }
  );

  const accountsData = await accountsResponse.json();
  if (!accountsResponse.ok) {
    return NextResponse.json({ error: "Falha ao buscar as contas" }, { status: 500 });
  }

  return NextResponse.json(accountsData);
}