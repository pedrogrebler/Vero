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

function money(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function cashReading(accounts: Account[], projection: Projection[]) {
  const cashNow = accounts
    .filter((account) => account.type === "BANK")
    .reduce((sum, account) => sum + account.balance, 0);
  const inSevenDays = projection.find((item) => item.days === 7);
  if (!inSevenDays) return "";

  const daily = (inSevenDays.balance - cashNow) / 7;
  const value = money(Math.abs(daily));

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

  const cashAccounts = accounts.filter((account) => account.type === "BANK");
  const cardAccounts = accounts.filter((account) => account.type === "CREDIT");
  const cashTotal = cashAccounts.reduce((sum, account) => sum + account.balance, 0);
  const reading = cashReading(accounts, projection);

  return (
    <main className="min-h-screen bg-[#f6f5f1] px-6 py-10 text-[#14201a]">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        <p className="text-sm text-neutral-500">{email}</p>
        <button onClick={logout} className="text-sm text-neutral-500">
          Sair
        </button>
      </div>

      <section className="mx-auto mt-16 max-w-3xl rounded-3xl border border-black/5 bg-white p-10">
        <p className="text-sm font-medium uppercase tracking-widest text-emerald-700">
          Caixa
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">
          {cashAccounts.length > 0
            ? money(cashTotal)
            : "Seu caixa ainda não está conectado."}
        </h1>
        <p className="mt-4 text-neutral-500">
          Este saldo é só da conta corrente. O cartão aparece à parte e não entra nesta conta.
        </p>

        <button
          onClick={connectBank}
          className="mt-8 rounded-full bg-emerald-400 px-6 py-3 font-medium text-[#14201a]"
        >
          Conectar banco de teste
        </button>
        {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}

        <div className="mt-8 space-y-3">
          {cashAccounts.map((account) => (
            <div
              key={account.id}
              className="flex items-center justify-between rounded-2xl border border-black/5 px-4 py-3"
            >
              <div>
                <p>{account.name}</p>
                <p className="text-sm text-neutral-500">Conta corrente</p>
              </div>
              <p>{money(account.balance)}</p>
            </div>
          ))}
          {cardAccounts.map((account) => (
            <div
              key={account.id}
              className="flex items-center justify-between rounded-2xl border border-black/5 px-4 py-3"
            >
              <div>
                <p>{account.name}</p>
                <p className="text-sm text-neutral-500">Fatura em aberto</p>
              </div>
              <p className="text-red-600">{money(Math.abs(account.balance))}</p>
            </div>
          ))}
        </div>

        {projection.length > 0 ? (
          <div className="mt-8">
            <h2 className="text-lg font-medium">Projeção de caixa</h2>
            <p className="mt-2 text-sm text-neutral-500">
              Se o ritmo recente da conta corrente continuar. O cartão não entra nesta conta.
            </p>
            {reading ? <p className="mt-3 text-emerald-700">{reading}</p> : null}
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {projection.map((item) => (
                <div key={item.days} className="rounded-2xl border border-black/5 px-4 py-3">
                  <p className="text-sm text-neutral-500">Em {item.days} dias</p>
                  <p className="mt-1 text-lg">{money(item.balance)}</p>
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
                    <p className="text-neutral-500">
                      {new Date(movement.date).toLocaleDateString("pt-BR")} · {movement.accountName}
                    </p>
                  </div>
                  <p className={movement.amount < 0 ? "text-red-600" : "text-emerald-700"}>
                    {money(movement.amount)}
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