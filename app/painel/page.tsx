"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function Painel() {
  const router = useRouter();
  const [email, setEmail] = useState("");

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        router.push("/entrar");
        return;
      }
      setEmail(data.user.email ?? "");
    });
  }, [router]);

  async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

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
        <h1 className="mt-3 text-3xl font-semibold">Seu caixa ainda não está conectado.</h1>
        <p className="mt-4 text-slate-300">
          A conta foi criada. O próximo passo é ligar o banco pela Open Finance.
        </p>
      </section>
    </main>
  );
}