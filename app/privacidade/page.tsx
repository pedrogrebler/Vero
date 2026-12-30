import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacidade | Saldo Direto",
  description:
    "Como o Saldo Direto trata os dados da sua empresa e a conexão somente leitura com o banco.",
};

export default function Privacidade() {
  return (
    <main className="min-h-screen bg-[#f6f5f1] px-6 py-16 text-[#14201a]">
      <article className="mx-auto max-w-2xl">
        <Link href="/" className="text-sm text-neutral-500">
          Voltar
        </Link>
        <h1 className="mt-6 text-4xl font-medium tracking-tight">Privacidade</h1>
        <p className="mt-4 text-sm text-neutral-500">Atualizado em 30 de dezembro de 2026.</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-neutral-700">
          <p>
            O Saldo Direto mostra o caixa da empresa a partir do banco. Esta página
            explica quais dados entram, para que servem e o que não fazemos com eles.
          </p>
          <h2 className="text-lg font-semibold text-[#14201a]">O que coletamos</h2>
          <p>
            E-mail e senha da conta. Identificador da conexão bancária. Saldos e
            movimentações que o banco libera pela conexão de leitura.
          </p>
          <h2 className="text-lg font-semibold text-[#14201a]">Para que usamos</h2>
          <p>
            Para entrar no painel, mostrar o saldo, listar movimentações e calcular a
            projeção de caixa. Não vendemos esses dados e não usamos para anúncio de
            terceiros.
          </p>
          <h2 className="text-lg font-semibold text-[#14201a]">O que não fazemos</h2>
          <p>
            A conexão é somente leitura. O Saldo Direto não transfere, não paga e não
            saca dinheiro. A autorização pode ser cancelada no próprio banco.
          </p>
          <h2 className="text-lg font-semibold text-[#14201a]">Quem trata os dados</h2>
          <p>
            A conta fica na Supabase. A conexão com o banco passa pela Pluggy, no
            Open Finance regulado pelo Banco Central. Cada um trata os dados
            necessários para o próprio serviço.
          </p>
          <h2 className="text-lg font-semibold text-[#14201a]">Seus direitos</h2>
          <p>
            Você pode pedir acesso, correção ou exclusão dos dados da conta pelo
            e-mail contato@saldodireto.com.br.
          </p>
        </div>
      </article>
    </main>
  );
}