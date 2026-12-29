"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PluggyConnect } from "react-pluggy-connect";
import { createClient } from "@/lib/supabase/client";

type Account = {
  id: string;
  name: string;
  balance: number;
  type: string;
};

export default function Painel() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [connectToken, setConnectToken] = useState("");
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [error, setError] = useState("");

  async function loadAccounts(itemId: string) {
    const response = await fetch(`/api/pluggy/accounts?itemId=${itemId}`);
    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? "Não foi possível ler o saldo.");
      return;
    }
    setAccounts(data.results ?? []);
  }

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        router.push("/entrar");
        return;
      }
      setEmail(data.user.email ?? "");
    });

    const savedItemId = localStorage.getItem("vero_item_id");
    if (savedItemId) {
      loadAccounts(savedItemId);
    }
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
          Este saldo vem de um banco de teste. Nenhum banco real foi acessado.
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
      </section>

      {connectToken ? (
        <PluggyConnect
          connectToken={connectToken}
          includeSandbox
          onSuccess={({ item }) => {
            localStorage.setItem("vero_item_id", item.id);
            setConnectToken("");
            loadAccounts(item.id);
          }}
          onClose={() => setConnectToken("")}
        />
      ) : null}
    </main>
  );
}