import { NextResponse } from "next/server";

export async function POST() {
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

  const tokenResponse = await fetch("https://api.pluggy.ai/connect_token", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": authData.apiKey,
    },
    body: JSON.stringify({}),
  });

  const tokenData = await tokenResponse.json();
  if (!tokenResponse.ok) {
    return NextResponse.json({ error: "Falha ao criar o token de conexão" }, { status: 500 });
  }

  return NextResponse.json({ accessToken: tokenData.accessToken });
}