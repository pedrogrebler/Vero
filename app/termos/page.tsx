import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Termos | Saldo Direto",
  description:
    "Condições de uso do Saldo Direto, complemento de caixa para quem já tem um ERP.",
};

export default function Termos() {
  return (
    <main className="min-h-screen bg-[#f6f5f1] px-6 py-16 text-[#14201a]">
      <article className="mx-auto max-w-2xl">
        <Link href="/" className="text-sm text-neutral-500">
          Voltar
        </Link>
        <h1 className="mt-6 text-4xl font-medium tracking-tight">Termos de uso</h1>
        <p className="mt-4 text-sm text-neutral-500">Atualizado em 30 de dezembro de 2026.</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-neutral-700">
          <p>
            Ao criar uma conta, você concorda com estas condições. O Saldo Direto é
            uma leitura de caixa. Ele complementa o seu ERP e não o substitui.
          </p>
          <h2 className="text-lg font-semibold text-[#14201a]">O que o produto faz</h2>
          <p>
            Conecta uma conta em modo somente leitura, mostra saldo e movimentações
            e calcula uma projeção a partir desse histórico. Os números vêm do banco.
          </p>
          <h2 className="text-lg font-semibold text-[#14201a]">O que ele não faz</h2>
          <p>
            Não emite nota, não controla estoque, não lança contas a pagar ou a
            receber e não movimenta dinheiro. Decisões da empresa continuam com você.
          </p>
          <h2 className="text-lg font-semibold text-[#14201a]">Conta e plano</h2>
          <p>
            O acesso é pessoal da empresa contratante. Os planos Essencial e Pro, e a
            condição de pagar 10 meses e usar 12 no anual, valem como mostrados na
            página no momento da contratação.
          </p>
          <h2 className="text-lg font-semibold text-[#14201a]">Disponibilidade</h2>
          <p>
            O painel depende do banco e do Open Finance. Uma indisponibilidade deles
            pode atrasar a atualização dos números. Enquanto a conta estiver em
            ambiente de teste, os dados exibidos podem ser de um banco de demonstração.
          </p>
          <h2 className="text-lg font-semibold text-[#14201a]">Contato</h2>
          <p>Dúvidas sobre estes termos: contato@saldodireto.com.br.</p>
        </div>
      </article>
    </main>
  );
}