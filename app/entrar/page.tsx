"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function Entrar() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [plano, setPlano] = useState<"" | "essencial" | "pro">("");

  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("plano");
    if (value === "pro" || value === "essencial") setPlano(value);
  }, []);

  async function guardarPlano() {
    if (!plano) return;
    const supabase = createClient();
    await supabase.auth.updateUser({ data: { plan: plano } });
  }

  async function entrarComGoogle() {
    setLoading(true);
    setMessage("");
    const supabase = createClient();
    const destino = new URL("/auth/callback", window.location.origin);
    if (plano) destino.searchParams.set("plano", plano);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: destino.toString() },
    });
    if (error) {
      setLoading(false);
      setMessage(error.message);
    }
  }

  async function entrarComPasskey() {
    setLoading(true);
    setMessage("");
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPasskey();
    setLoading(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    await guardarPlano();
    router.push("/painel");
    router.refresh();
  }

  async function enviar(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const supabase = createClient();
    const destino = new URL("/auth/callback", window.location.origin);
    destino.searchParams.set("next", "/painel");
    if (plano) destino.searchParams.set("plano", plano);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: destino.toString(),
        shouldCreateUser: true,
        data: { plan: plano || "essencial" },
      },
    });
    setLoading(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    setSent(true);
  }

  async function confirmar(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const supabase = createClient();
    const { error } = await supabase.auth.verifyOtp({
      email,
      token: code.trim(),
      type: "email",
    });
    if (error) {
      setLoading(false);
      setMessage("Código incorreto ou vencido. Peça outro.");
      return;
    }
    await guardarPlano();
    router.push("/painel");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f6f5f1] px-6 text-[#14201a]">
      <form onSubmit={sent ? confirmar : enviar} className="w-full max-w-md rounded-3xl border border-black/5 bg-white p-8">
        <p className="text-sm font-medium uppercase tracking-widest text-emerald-700">Saldo Direto</p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">
          {sent ? "Digite o código" : "Entrar"}
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          {sent
            ? `Enviamos um código e um link para ${email}. O link abre o painel. O código serve para digitar aqui.`
            : plano === "pro"
              ? "Plano Pro · até 3 bancos. Sem senha: o acesso chega no e-mail."
              : "Plano Essencial · 1 banco. Sem senha: o acesso chega no e-mail."}
        </p>

        {sent ? (
          <>
            <label className="mt-6 block text-sm">Código de 6 números</label>
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              value={code}
              onChange={(event) => setCode(event.target.value)}
              className="mt-2 w-full rounded-xl border border-black/10 bg-[#f6f5f1] px-4 py-3 tracking-[0.3em]"
            />
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={entrarComGoogle}
              disabled={loading}
              className="mt-6 flex w-full items-center justify-center gap-3 rounded-full border border-black/10 py-3 font-medium disabled:opacity-60"
            >
              <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.5z" />
                <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 12 24 12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 16.3 4 9.6 8.3 6.3 14.7z" />
                <path fill="#4CAF50" d="M24 44c5.2 0 10-2 13.6-5.2l-6.3-5.3C29.3 35.1 26.8 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
                <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-1.1 3.2-3.5 5.7-6.6 7.1l.1.1 6.3 5.3C36.9 41.6 44 36 44 24c0-1.3-.1-2.7-.4-3.5z" />
              </svg>
              Continuar com Google
            </button>
            <button
              type="button"
              onClick={entrarComPasskey}
              disabled={loading}
              className="mt-3 flex w-full items-center justify-center gap-3 rounded-full border border-black/10 py-3 font-medium disabled:opacity-60"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="8" r="3.1" stroke="currentColor" strokeWidth="1.8" />
                <path d="M6.2 19.2c1.15-2.85 3.25-4.3 5.8-4.3s4.65 1.45 5.8 4.3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              Continuar com chave de acesso
            </button>
            <p className="mt-4 text-center text-xs text-neutral-400">ou</p>
            <label className="mt-4 block text-sm">E-mail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 w-full rounded-xl border border-black/10 bg-[#f6f5f1] px-4 py-3"
            />
          </>
        )}

        {message ? <p className="mt-4 text-sm text-red-600">{message}</p> : null}
        <button
          disabled={loading}
          className="mt-6 w-full rounded-full bg-emerald-400 py-3 font-medium text-[#14201a] disabled:opacity-60"
        >
          {loading ? "Aguarde..." : sent ? "Entrar" : "Receber acesso"}
        </button>
        {sent ? (
          <button
            type="button"
            onClick={() => { setSent(false); setCode(""); setMessage(""); }}
            className="mt-4 w-full text-sm text-neutral-500"
          >
            Usar outro e-mail
          </button>
        ) : null}
      </form>
    </main>
  );
}