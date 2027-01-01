"use client";

import { useEffect, useState } from "react";

function Logo({ large = false }: { large?: boolean }) {
  return (
    <span className={`inline-flex items-end pb-1 ${large ? "gap-0" : "gap-0"}`}>
      <span
        className={`relative inline-block font-semibold leading-none tracking-tight text-[#14201a] ${
          large ? "text-4xl sm:text-5xl" : "text-xl"
        }`}
      >
        saldodireto
        <span className="absolute right-[0.1em] top-[0.98em] h-[0.07em] w-[0.4em] rounded-full bg-emerald-500" />
      </span>
      <span
        className={`font-medium leading-none text-neutral-500 ${
          large ? "text-xl sm:text-2xl" : "text-sm"
        }`}
      >
        .com.br
      </span>
    </span>
  );
}

const produto = [
  ["Caixa em tempo real", "O saldo sai do banco, não de um lançamento.", "#caixa"],
  ["Projeção", "7, 14 e 30 dias a partir do movimento real.", "#projecao"],
  ["Leitura do dia", "Uma frase sobre se o caixa sobe ou desce.", "#leitura"],
];

export default function Home() {
  const [anual, setAnual] = useState(true);
  const [aberto, setAberto] = useState(false);
  const [menu, setMenu] = useState(false);
  const [rolando, setRolando] = useState(false);

  useEffect(() => {
    const aoRolar = () => setRolando(window.scrollY > 24);
    aoRolar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, []);

  return (
    <main className="min-h-screen bg-[#f6f5f1] text-[#14201a]">
      <header
        className={`fixed left-1/2 z-50 -translate-x-1/2 transition-all duration-500 ease-out ${
          rolando ? "top-0 w-full max-w-none" : "top-3 w-[calc(100%-1.5rem)] max-w-6xl"
        }`}
      >
        <div
          className={`bg-white px-4 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.18)] transition-all duration-500 ease-out sm:px-6 ${
            rolando ? "rounded-b-[2rem] rounded-t-none" : "rounded-[2rem]"
          }`}
        >
          <div
            className={`flex items-center gap-3 transition-all duration-500 ${
              rolando ? "h-16" : "h-16 sm:h-20"
            }`}
          >
            <a href="#topo" className="shrink-0">
              <Logo />
            </a>

            <nav className="hidden flex-1 items-center justify-center lg:flex">
              <a className="rounded-full px-3 py-2 text-sm font-medium text-[#14201a]/70 hover:text-[#14201a]" href="#como">
                Como funciona
              </a>
              <div
                className="relative"
                onMouseEnter={() => setAberto(true)}
                onMouseLeave={() => setAberto(false)}
              >
                <button
                  className="flex items-center gap-1 rounded-full px-3 py-2 text-sm font-medium text-[#14201a]/70 hover:text-[#14201a]"
                  onClick={() => setAberto((v) => !v)}
                >
                  Produto
                  <span className="text-xs">▾</span>
                </button>
                {aberto && (
                  <div className="absolute left-0 top-full z-50 w-72 pt-3">
                    <div className="rounded-2xl border border-black/5 bg-white p-2 shadow-[0_16px_40px_-16px_rgba(0,0,0,0.2)]">
                      {produto.map(([titulo, texto, href]) => (
                        <a key={titulo} href={href} className="block rounded-xl px-3 py-2.5 hover:bg-[#f6f5f1]">
                          <span className="block text-sm font-semibold">{titulo}</span>
                          <span className="block text-xs text-neutral-500">{texto}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <a className="rounded-full px-3 py-2 text-sm font-medium text-[#14201a]/70 hover:text-[#14201a]" href="#planos">
                Planos
              </a>
              <a className="rounded-full px-3 py-2 text-sm font-medium text-[#14201a]/70 hover:text-[#14201a]" href="#faq">
                FAQ
              </a>
            </nav>

            <div className="ml-auto hidden items-center gap-3 sm:flex">
              <a href="/entrar" className="text-sm font-medium text-[#14201a]/70">
                Entrar
              </a>
              <a href="/entrar" className="rounded-full bg-[#14201a] px-5 py-2.5 text-sm font-semibold text-white">
                Começar agora
              </a>
            </div>

            <button
              className="ml-auto rounded-full px-3 py-2 text-sm font-medium lg:hidden"
              onClick={() => setMenu((v) => !v)}
            >
              Menu
            </button>
          </div>

          {menu && (
            <div className="mb-3 rounded-2xl bg-[#f6f5f1] p-2 lg:hidden">
              {[
                ["Como funciona", "#como"],
                ["Planos", "#planos"],
                ["FAQ", "#faq"],
                ["Entrar", "/entrar"],
              ].map(([label, href]) => (
                <a key={label} href={href} className="block rounded-xl px-3 py-2 text-sm font-medium">
                  {label}
                </a>
              ))}
            </div>
          )}
        </div>
      </header>

      <section id="topo" className="px-3 pt-3">
        <div className="overflow-hidden rounded-[2rem] bg-[radial-gradient(80%_60%_at_50%_0%,#ffffff_0%,#e7f6ee_42%,#f6f5f1_100%)]">
          <div className="mx-auto max-w-4xl px-6 pb-10 pt-36 text-center sm:pt-44">
            <p className="text-sm font-medium text-emerald-700">Clareza de caixa</p>
            <h1 className="mt-3 text-4xl font-medium leading-[1.08] tracking-tight sm:text-6xl">
              Seu caixa, direto do banco.
              <br />
              Sem digitar nada.
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base text-neutral-600 sm:text-lg">
              O Saldo Direto complementa seu ERP de forma automática. Os números vêm do banco, sem intervenção humana e sem erro de digitação.
            </p>
            <p className="mx-auto mt-3 max-w-xl text-base text-neutral-600 sm:text-lg">
              Sem senha. O acesso chega no seu e-mail e o link abre o painel.
            </p>
            <a href="/entrar" className="mt-8 inline-flex rounded-full bg-[#14201a] px-8 py-3.5 text-base font-semibold text-white">
              Começar agora
            </a>
          </div>

          <div className="mx-auto w-full max-w-5xl px-4 sm:px-8">
            <div className="overflow-hidden rounded-t-3xl border border-black/5 bg-white shadow-[0_-24px_80px_-24px_rgba(0,0,0,0.28)]">
              <div className="flex bg-[#f4f6f2]">
                <aside className="hidden w-48 shrink-0 flex-col bg-[#16382c] p-3 text-[#d7e4dc] md:flex">
                  <p className="px-2 text-sm font-semibold text-white">saldo direto</p>
                  <p className="mt-4 rounded-lg bg-emerald-400 px-2 py-1.5 text-xs font-semibold text-[#14201a]">
                    Caixa
                  </p>
                  <p className="mt-1 px-2 py-1.5 text-xs">Movimentações</p>
                  <p className="px-2 py-1.5 text-xs">Projeção</p>
                </aside>
                <div className="min-w-0 flex-1 p-4 sm:p-6">
                  <p className="text-xs font-medium uppercase tracking-widest text-neutral-500">Exemplo</p>
                  <p className="mt-1 text-sm text-neutral-500">Conta corrente</p>
                  <p className="text-3xl font-semibold tracking-tight">R$ 84.715,20</p>
                  <p className="mt-2 text-sm text-emerald-700">Seu caixa sobe cerca de R$ 238 por dia.</p>
                  <div className="mt-5 grid gap-3 sm:grid-cols-3">
                    {[
                      ["7 dias", "R$ 86.381"],
                      ["14 dias", "R$ 88.047"],
                      ["30 dias", "R$ 91.855"],
                    ].map(([prazo, valor]) => (
                      <div key={prazo} className="rounded-2xl bg-[#f6f5f1] p-3">
                        <p className="text-xs text-neutral-500">{prazo}</p>
                        <p className="mt-1 font-semibold">{valor}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 space-y-2">
                    {[
                      ["Cliente Norte", "+ R$ 4.200,00"],
                      ["Fornecedor Alfa", "− R$ 1.180,00"],
                      ["Tarifa bancária", "− R$ 49,90"],
                    ].map(([nome, valor]) => (
                      <div key={nome} className="flex items-center justify-between rounded-xl bg-[#f6f5f1] px-3 py-2 text-sm">
                        <span>{nome}</span>
                        <span className={valor.startsWith("+") ? "text-emerald-700" : "text-red-600"}>{valor}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="como" className="mx-auto max-w-5xl px-6 py-24">
        <p className="text-sm text-neutral-500">Como funciona</p>
        <h2 className="mt-2 max-w-xl text-3xl font-medium tracking-tight sm:text-4xl">
          Três passos. Nenhuma linha digitada.
        </h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {[
            ["1", "Conecte o banco", "Pelo Open Finance, só leitura. O dinheiro não sai da conta."],
            ["2", "O caixa aparece", "Saldo e movimentações vêm direto da conta."],
            ["3", "A leitura fica pronta", "Projeção de 7, 14 e 30 dias, mais uma frase do dia."],
          ].map(([n, titulo, texto]) => (
            <div key={n} className="rounded-3xl bg-white p-6 shadow-[0_16px_40px_-24px_rgba(0,0,0,0.25)]">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-400 text-sm font-semibold">
                {n}
              </span>
              <h3 className="mt-4 text-lg font-semibold">{titulo}</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">{texto}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="caixa" className="mx-auto grid max-w-5xl gap-10 px-6 py-10 md:grid-cols-3">
        <div id="projecao">
          <h3 className="text-xl font-semibold">Open Finance de verdade</h3>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600">
            Os números vêm direto do banco. Não depende de preenchimento ou estimativas. Sem risco de autoengano ou erros de digitação.
          </p>
        </div>
        <div id="leitura">
          <h3 className="text-xl font-semibold">Complementa seu ERP</h3>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600">
            O ERP continua com notas, estoque e contas. O Saldo Direto mostra o caixa real, sem você lançar de novo.
          </p>
        </div>
        <div>
          <h3 className="text-xl font-semibold">Uma leitura, não um sistema a mais</h3>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600">
            Você abre e já sabe o saldo, para onde o caixa vai e se o dia está subindo ou descendo.
          </p>
        </div>
      </section>

      <section id="planos" className="mx-auto max-w-5xl px-6 py-24">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm text-neutral-500">Planos</p>
            <h2 className="mt-2 text-3xl font-medium tracking-tight">Pague 10 e leve 12</h2>
          </div>
          <div className="rounded-full bg-white p-1 shadow-sm">
            <button
              onClick={() => setAnual(false)}
              className={`rounded-full px-4 py-2 text-sm ${anual ? "text-neutral-500" : "bg-[#14201a] text-white"}`}
            >
              Mensal
            </button>
            <button
              onClick={() => setAnual(true)}
              className={`rounded-full px-4 py-2 text-sm ${anual ? "bg-[#14201a] text-white" : "text-neutral-500"}`}
            >
              Anual
            </button>
          </div>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {[
            ["Essencial", "99", "1 banco. Saldo, movimentações, projeção e a gravação diária do caixa.", "essencial"],
            ["Pro", "129", "Até 3 bancos. O mesmo do Essencial, só com mais contas conectadas.", "pro"],
          ].map(([nome, preco, texto, plano]) => (
            <div key={nome} className="rounded-3xl bg-white p-8 shadow-[0_16px_40px_-24px_rgba(0,0,0,0.25)]">
              <h3 className="text-lg font-semibold">{nome}</h3>
              <p className="mt-4 text-4xl font-semibold">
                R$ {preco}
                <span className="text-base font-medium text-neutral-500">{anual ? " × 10" : " / mês"}</span>
              </p>
              <p className="mt-2 text-sm text-emerald-700">{anual ? "Pague 10 e leve 12" : "Sem fidelidade"}</p>
              <p className="mt-4 text-sm text-neutral-600">{texto}</p>
              <a href={`/entrar?plano=${plano}`} className="mt-6 inline-flex rounded-full bg-[#14201a] px-5 py-2.5 text-sm font-semibold text-white">
                Começar agora
              </a>
            </div>
          ))}
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-3xl px-6 pb-24">
        <h2 className="text-3xl font-medium tracking-tight">Perguntas frequentes</h2>
        <div className="mt-6 space-y-3">
          {[
            ["Preciso criar uma senha?", "Não. Informe o e-mail. Chega um link e ele abre o painel."],
            ["O Saldo Direto substitui meu ERP?", "Não. Ele complementa. O ERP continua com notas, estoque e contas. O Saldo Direto mostra o caixa real, vindo direto do banco, sem você digitar nada."],
            ["Preciso lançar contas a pagar e a receber?", "Não. O caixa mostrado vem das movimentações do banco."],
            ["O produto mexe no meu dinheiro?", "Não. A conexão é só de leitura."],
            ["Se eu não abrir o painel, o saldo do dia fica gravado?", "Sim, nos dois planos. Todo dia às 8h o saldo é gravado, mesmo com o site fechado. A diferença entre os planos é só a quantidade de bancos: 1 no Essencial e até 3 no Pro."],
            ["Poupança e investimentos entram no saldo?", "A conta corrente entra. A poupança aparece em linha separada e não entra na projeção. A aplicação automática também aparece separada: no Itaú, no Banco do Brasil e no Banrisul esse valor já está dentro do saldo e não deve ser somado de novo. Nos outros bancos, não entra no saldo. CDB, fundo, Tesouro e ações não entram."],
          ].map(([q, a]) => (
            <div key={q} className="rounded-2xl bg-white p-5">
              <p className="font-semibold">{q}</p>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">{a}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-black/5 px-6 py-10">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Logo />
          <p className="text-sm text-neutral-500">
            Saldo Direto complementa seu ERP. Clareza de caixa, direto do banco.{" "}
            <a href="/privacidade" className="underline">
              Privacidade
            </a>
            {" · "}
            <a href="/termos" className="underline">
              Termos
            </a>
          </p>
        </div>
      </footer>
    </main>
  );
}