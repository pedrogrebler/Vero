"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { createClient } from "@/lib/supabase/client";

const PluggyConnect = dynamic(
  () => import("react-pluggy-connect").then((mod) => mod.PluggyConnect),
  { ssr: false }
);

type Account = {
  id: string;
  name: string;
  balance: number;
  type: string;
};

type Movement = {
  id: string;
  description: string;
  amount: number;
  date: string;
  accountName: string;
};

type Projection = {
  days: number;
  balance: number;
};

function cashReading(accounts: Account[], projection: Projection[]) {
  const cashNow = accounts
    .filter((account) => account.type === "BANK")
    .reduce((sum, account) => sum + account.balance, 0);
  const inSevenDays = projection.find((item) => item.days === 7);
  if (!inSevenDays) return "";

  const daily = (inSevenDays.balance - cashNow) / 7;
  const value = Math.abs(daily).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

  if (daily > 1) return `Seu caixa de teste sobe cerca de ${value} por dia.`;
  if (daily < -1) return `Seu caixa de teste cai cerca de ${value} por dia.`;
  return "Seu caixa de teste está estável.";
}

export default function Painel() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState("");
  const [connectToken, setConnectToken] = useState("");
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [projection, setProjection] = useState<Projection[]>([]);
  const [error, setError] = useState("");

  async function saveConnection(currentUserId: string, itemId: string) {
    const supabase = createClient();
    const { error: saveError } = await supabase.from("bank_connections").upsert(
      { user_id: currentUserId, item_id: itemId },
      { onConflict: "user_id,item_id" }
    );
    if (saveError) {
      setError(saveError.message);
    }
  }

  async function loadBank(itemId: string) {
    const response = await fetch(`/api/pluggy/transactions?itemId=${itemId}`);
    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? "Não foi possível ler o banco.");
      return;
    }
    setAccounts(data.accounts ?? []);
    setMovements(data.transactions ?? []);
    setProjection(data.projection ?? []);
  }

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) {
        router.push("/entrar");
        return;
      }
      setEmail(data.user.email ?? "");
      setUserId(data.user.id);

      const { data: rows, error: readError } = await supabase
        .from("bank_connections")
        .select("item_id")
        .eq("user_id", data.user.id)
        .order("created_at", { ascending: false })
        .limit(1);

      if (readError) {
        setError(readError.message);
        return;
      }

      const itemId = rows?.[0]?.item_id ?? localStorage.getItem("vero_item_id");
      if (itemId) {
        localStorage.setItem("vero_item_id", itemId);
        if (!rows?.[0]?.item_id) {
          await saveConnection(data.user.id, itemId);
        }
        await loadBank(itemId);
      }
    });
  }, [router]);

  async function connectBank() {
    setError("");
    const response = await fetch("/api/pluggy/connect-token", { method: "POST" });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? "Não foi possível abrir a conexão.");
      return;
    }
    setConnectToken(data.accessToken);
  }

  async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  const total = accounts.reduce((sum, account) => sum + account.balance, 0);
  const reading = cashReading(accounts, projection);

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        <p className="text-sm text-slate-400">{email}</p>
        <button onClick={logout} className="text-sm text-slate-300">
          Sair
        </button>
      </div>

      <section className="mx-auto mt-16 max-w-3xl rounded-3xl border border-slate-800 bg-slate-900 p-10">
        <p className="text-sm uppercase tracking-widest text-emerald-400">Painel</p>
        <h1 className="mt-3 text-4xl font-semibold">
          {accounts.length > 0
            ? total.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
            : "Seu caixa ainda não está conectado."}
        </h1>
        <p className="mt-4 text-slate-300">
          Este saldo vem de um banco de teste e fica salvo na sua conta.
        </p>

        <button
          onClick={connectBank}
          className="mt-8 rounded-full bg-emerald-400 px-6 py-3 font-medium text-slate-950"
        >
          Conectar banco de teste
        </button>
        {error ? <p className="mt-4 text-sm text-red-400">{error}</p> : null}

        <div className="mt-8 space-y-3">
          {accounts.map((account) => (
            <div key={account.id} className="flex items-center justify-between rounded-2xl border border-slate-800 px-4 py-3">
              <div>
                <p>{account.name}</p>
                <p className="text-sm text-slate-400">{account.type}</p>
              </div>
              <p>
                {account.balance.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
              </p>
            </div>
          ))}
        </div>

        {projection.length > 0 ? (
          <div className="mt-8">
            <h2 className="text-lg font-medium">Projeção de caixa</h2>
            <p className="mt-2 text-sm text-slate-400">
              Se o ritmo recente da conta corrente continuar. O cartão não entra nesta conta.
            </p>
            {reading ? <p className="mt-3 text-emerald-300">{reading}</p> : null}
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {projection.map((item) => (
                <div key={item.days} className="rounded-2xl border border-slate-800 px-4 py-3">
                  <p className="text-sm text-slate-400">Em {item.days} dias</p>
                  <p className="mt-1 text-lg">
                    {item.balance.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {movements.length > 0 ? (
          <div className="mt-8">
            <h2 className="text-lg font-medium">Últimas movimentações</h2>
            <div className="mt-4 space-y-3">
              {movements.map((movement) => (
                <div key={movement.id} className="flex items-center justify-between gap-4 text-sm">
                  <div>
                    <p>{movement.description}</p>
                    <p className="text-slate-400">
                      {new Date(movement.date).toLocaleDateString("pt-BR")} · {movement.accountName}
                    </p>
                  </div>
                  <p className={movement.amount < 0 ? "text-red-300" : "text-emerald-300"}>
                    {movement.amount.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {connectToken ? (
        <PluggyConnect
          connectToken={connectToken}
          includeSandbox
          onSuccess={({ item }) => {
            localStorage.setItem("vero_item_id", item.id);
            setConnectToken("");
            if (userId) {
              saveConnection(userId, item.id);
            }
            loadBank(item.id);
          }}
          onClose={() => setConnectToken("")}
        />
      ) : null}
    </main>
  );
}