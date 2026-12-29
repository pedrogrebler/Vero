"use client";

import { useState } from "react";

function Logo() {
  return (
    <span className="text-2xl font-semibold tracking-tight text-white">
      ver
      <span className="relative inline-block">
        o
        <span className="absolute left-1/2 top-full mt-0.5 h-[3px] w-3 -translate-x-1/2 rounded-full bg-emerald-400" />
      </span>
    </span>
  );
}

const plans = {
  mensal: [
    { name: "Essencial", price: "R$ 99", note: "por mês" },
    { name: "Pro", price: "R$ 129", note: "por mês", highlight: true },
  ],
  anual: [
    { name: "Essencial", price: "R$ 990", note: "pague 10 e leve 12" },
    { name: "Pro", price: "R$ 1.290", note: "pague 10 e leve 12", highlight: true },
  ],
};

const faqs = [
  [
    "O Vero substitui meu ERP?",
    "Não. O Vero complementa seu ERP. O ERP continua cuidando de notas, estoque e contas. O Vero mostra o caixa real, vindo direto do banco, sem você digitar nada.",
  ],
  [
    "Preciso lançar contas a pagar e a receber?",
    "Não. Os números vêm da conta bancária pela Open Finance. Não depende de preenchimento nem de estimativa.",
  ],
  [
    "De onde vêm os dados?",
    "Direto do banco, com a sua autorização. Sem planilha, sem digitação e sem risco de número manipulado.",
  ],
  [
    "O que eu vejo no produto?",
    "O caixa de agora, a projeção das próximas 13 semanas e alertas no WhatsApp quando o caixa apertar.",
  ],
];

export default function Home() {
  const [cycle, setCycle] = useState<"mensal" | "anual">("anual");

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Logo />
        <a
          href="#precos"
          className="rounded-full bg-emerald-400 px-4 py-2 text-sm font-medium text-slate-950"
        >
          Ver planos
        </a>
      </header>

      <section className="mx-auto max-w-4xl px-6 py-20 text-center">
        <p className="mb-4 text-sm uppercase tracking-widest text-emerald-400">
          Clareza de caixa
        </p>
        <h1 className="text-4xl font-semibold leading-tight md:text-6xl">
          Seu caixa, direto do banco.
          <br />
          Sem digitar nada.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-300">
          O Vero complementa seu ERP de forma automática. Os números vêm do
          banco, sem intervenção humana e sem erro de digitação.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <a
            href="#precos"
            className="rounded-full bg-emerald-400 px-6 py-3 font-medium text-slate-950"
          >
            Começar agora
          </a>
          <a
            href="#como-funciona"
            className="rounded-full border border-slate-700 px-6 py-3 font-medium"
          >
            Como funciona
          </a>
        </div>
      </section>

      <section id="como-funciona" className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-center text-3xl font-semibold">Como funciona</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            ["1. Conecte o banco", "Autorização via Open Finance. Leva poucos minutos."],
            ["2. Veja o caixa real", "Saldo e movimentação vêm direto da conta, sem lançamento manual."],
            ["3. Receba alertas", "Projeção de 13 semanas e avisos no WhatsApp quando o caixa apertar."],
          ].map(([title, text]) => (
            <div key={title} className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <h3 className="text-lg font-medium">{title}</h3>
              <p className="mt-3 text-slate-300">{text}</p>
            </div>
          ))}
        </div>
      </section>

            <section className="mx-auto max-w-5xl px-6 py-16">
        <div className="rounded-3xl border border-emerald-400/40 bg-slate-900 px-8 py-12 text-center">
          <p className="text-sm uppercase tracking-widest text-emerald-400">
            Open Finance de verdade
          </p>
          <h2 className="mt-4 text-3xl font-semibold md:text-4xl">
            Análise de fluxo de caixa em tempo real
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-300">
            Os números vêm direto do banco. Não depende de preenchimento ou
            estimativas. Sem risco de autoengano ou erros de digitação.
          </p>
        </div>
      </section>

      <section id="precos" className="mx-auto max-w-5xl px-6 py-16">
        <h2 className="text-center text-3xl font-semibold">Planos</h2>
        <p className="mt-3 text-center text-slate-300">
          Pague 10 e leve 12 no plano anual.
        </p>

        <div className="mx-auto mt-8 flex w-fit rounded-full border border-slate-700 p-1">
          <button
            onClick={() => setCycle("mensal")}
            className={`rounded-full px-5 py-2 text-sm ${
              cycle === "mensal" ? "bg-white text-slate-950" : "text-slate-300"
            }`}
          >
            Mensal
          </button>
          <button
            onClick={() => setCycle("anual")}
            className={`rounded-full px-5 py-2 text-sm ${
              cycle === "anual" ? "bg-emerald-400 text-slate-950" : "text-slate-300"
            }`}
          >
            Anual
          </button>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {plans[cycle].map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl bg-slate-900 p-8 ${
                plan.highlight
                  ? "border border-emerald-400"
                  : "border border-slate-800"
              }`}
            >
              <h3 className="text-xl font-medium">{plan.name}</h3>
              <p className="mt-4 text-4xl font-semibold">{plan.price}</p>
              <p className="mt-2 text-sm text-slate-400">{plan.note}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 py-16">
        <h2 className="text-center text-3xl font-semibold">Perguntas frequentes</h2>
        <div className="mt-10 space-y-4">
          {faqs.map(([question, answer]) => (
            <div key={question} className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <h3 className="text-lg font-medium">{question}</h3>
              <p className="mt-3 text-slate-300">{answer}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-800 px-6 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <Logo />
          <p className="text-sm text-slate-400">
            Vero complementa seu ERP. Clareza de caixa, direto do banco.
          </p>
        </div>
      </footer>
    </main>
  );
}