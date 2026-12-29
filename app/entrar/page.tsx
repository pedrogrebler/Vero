"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function Entrar() {
  const router = useRouter();
  const [mode, setMode] = useState<"entrar" | "criar">("criar");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const supabase = createClient();

    const result =
      mode === "criar"
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password });

    setLoading(false);

    if (result.error) {
      setMessage(result.error.message);
      return;
    }

    router.push("/painel");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-white">
      <form onSubmit={onSubmit} className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-8">
        <h1 className="text-2xl font-semibold">
          {mode === "criar" ? "Criar conta" : "Entrar"}
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Use um e-mail e uma senha com pelo menos 6 caracteres.
        </p>
        <label className="mt-6 block text-sm">E-mail</label>
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"
        />
        <label className="mt-4 block text-sm">Senha</label>
        <input
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"
        />
        {message ? <p className="mt-4 text-sm text-red-400">{message}</p> : null}
        <button
          disabled={loading}
          className="mt-6 w-full rounded-full bg-emerald-400 py-3 font-medium text-slate-950 disabled:opacity-60"
        >
          {loading ? "Aguarde..." : mode === "criar" ? "Criar conta" : "Entrar"}
        </button>
        <button
          type="button"
          onClick={() => setMode(mode === "criar" ? "entrar" : "criar")}
          className="mt-4 w-full text-sm text-slate-300"
        >
          {mode === "criar" ? "Já tenho conta" : "Ainda não tenho conta"}
        </button>
      </form>
    </main>
  );
}