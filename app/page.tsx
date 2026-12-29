export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="text-2xl font-semibold tracking-tight">
          vero<span className="text-emerald-400">.</span>
        </div>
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
        <div className="mt-10 flex justify-center gap-4">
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

      <section id="precos" className="mx-auto max-w-5xl px-6 py-16">
        <h2 className="text-center text-3xl font-semibold">Planos</h2>
        <p className="mt-3 text-center text-slate-300">
          Anual: pague 10 e leve 12.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8">
            <h3 className="text-xl font-medium">Essencial</h3>
            <p className="mt-4 text-4xl font-semibold">
              R$ 99<span className="text-base font-normal text-slate-400">/mês</span>
            </p>
            <p className="mt-2 text-sm text-slate-400">ou R$ 990 no anual</p>
          </div>
          <div className="rounded-2xl border border-emerald-400 bg-slate-900 p-8">
            <h3 className="text-xl font-medium">Pro</h3>
            <p className="mt-4 text-4xl font-semibold">
              R$ 129<span className="text-base font-normal text-slate-400">/mês</span>
            </p>
            <p className="mt-2 text-sm text-slate-400">ou R$ 1.290 no anual</p>
          </div>
        </div>
      </section>
    </main>
  );
}