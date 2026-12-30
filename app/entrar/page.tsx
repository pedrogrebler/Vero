"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function Entrar() {
  const router = useRouter();
  const [mode, setMode] = useState<"entrar" | "criar">("criar");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [plano, setPlano] = useState<"" | "essencial" | "pro">("");

  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("plano");
    if (value === "pro" || value === "essencial") setPlano(value);
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const supabase = createClient();

    if (mode === "criar") {
      const result = await supabase.auth.signUp({
        email,
        password,
        options: { data: { plan: plano || "essencial" } },
      });
      setLoading(false);
      if (result.error) {
        setMessage(result.error.message);
        return;
      }
    } else {
      const result = await supabase.auth.signInWithPassword({ email, password });
      if (result.error) {
        setLoading(false);
        setMessage(result.error.message);
        return;
      }
      if (plano) {
        const update = await supabase.auth.updateUser({ data: { plan: plano } });
        if (update.error) {
          setLoading(false);
          setMessage(update.error.message);
          return;
        }
      }
      setLoading(false);
    }

    router.push("/painel");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f6f5f1] px-6 text-[#14201a]">
      <form onSubmit={onSubmit} className="w-full max-w-md rounded-3xl border border-black/5 bg-white p-8">
        <p className="text-sm font-medium uppercase tracking-widest text-emerald-700">Saldo Direto</p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">
          {mode === "criar" ? "Criar conta" : "Entrar"}
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          {plano === "pro"
            ? "Plano Pro · até 3 bancos. A gravação diária do caixa vale nos dois planos."
            : "Plano Essencial · 1 banco. A gravação diária do caixa vale nos dois planos."}
        </p>
        <label className="mt-6 block text-sm">E-mail</label>
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-2 w-full rounded-xl border border-black/10 bg-[#f6f5f1] px-4 py-3"
        />
        <label className="mt-4 block text-sm">Senha</label>
        <input
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-2 w-full rounded-xl border border-black/10 bg-[#f6f5f1] px-4 py-3"
        />
        {message ? <p className="mt-4 text-sm text-red-600">{message}</p> : null}
        <button
          disabled={loading}
          className="mt-6 w-full rounded-full bg-emerald-400 py-3 font-medium text-[#14201a] disabled:opacity-60"
        >
          {loading ? "Aguarde..." : mode === "criar" ? "Criar conta" : "Entrar"}
        </button>
        <button
          type="button"
          onClick={() => setMode(mode === "criar" ? "entrar" : "criar")}
          className="mt-4 w-full text-sm text-neutral-500"
        >
          {mode === "criar" ? "Já tenho conta" : "Ainda não tenho conta"}
        </button>
      </form>
    </main>
  );
}