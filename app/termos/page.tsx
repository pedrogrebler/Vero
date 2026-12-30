import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Termos de uso | Saldo Direto",
  description:
    "Condições de uso do Saldo Direto, leitura de caixa que complementa o ERP.",
};

export default function Termos() {
  return (
    <main className="min-h-screen bg-[#f6f5f1] px-6 py-16 text-[#14201a]">
      <article className="mx-auto max-w-2xl">
        <Link href="/" className="text-sm text-neutral-500">
          Voltar
        </Link>
        <p className="mt-6 text-sm font-medium text-emerald-700">Contrato</p>
        <h1 className="mt-2 text-4xl font-medium tracking-tight">Termos de uso</h1>
        <p className="mt-4 text-sm text-neutral-500">
          Última atualização: 30 de dezembro de 2026.
        </p>

        <div className="mt-8 space-y-8 text-sm leading-relaxed text-neutral-700">
          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">1. Aceitação</h2>
            <p>
              Estes termos regem o uso do site saldodireto.com.br e do painel
              Saldo Direto. Ao criar uma conta, você declara que leu estes termos
              e a Política de Privacidade. Se não concordar, não use o serviço.
            </p>
            <p>
              Você precisa ter pelo menos 18 anos e autoridade para representar a
              empresa cujos dados bancários serão conectados.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">2. O serviço</h2>
            <p>O Saldo Direto oferece:</p>
            <p>conexão somente leitura com uma instituição, via Open Finance;</p>
            <p>saldo e movimentações recebidos dessa conexão;</p>
            <p>projeção de caixa em 7, 14 e 30 dias a partir desse histórico;</p>
            <p>uma leitura curta sobre a direção do caixa.</p>
            <p>
              O produto complementa o ERP. Não substitui contabilidade, não emite
              nota, não controla estoque, não lança contas a pagar ou a receber e
              não executa pagamento.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">3. Planos</h2>
            <p>
              Os planos mostrados no site são o Essencial e o Pro. No ciclo
              mensal, a referência atual é R$ 99 e R$ 129 por mês. No ciclo anual,
              a condição anunciada é pagar 10 meses e usar 12. O preço, o limite e
              o recurso vigentes na página prevalecem sobre este resumo.
            </p>
            <p>
              A cobrança só começa quando um meio de pagamento for pedido e aceito
              por você. Enquanto a cobrança não estiver ativa, não há renovação
              automática nem multa por cancelar. Enquanto a conta usar instituição
              de teste, os números exibidos podem ser de demonstração.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">4. Conta</h2>
            <p>
              Você é responsável pela senha, pelos acessos feitos com ela e pela
              veracidade do e-mail informado. A conta é da empresa contratante e
              não deve ser compartilhada com quem não tenha autorização.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">
              5. Open Finance
            </h2>
            <p>
              A conexão é autorizada por você, na instituição, por meio da Pluggy.
              Ela é somente leitura. O Saldo Direto não pede a senha do banco para
              guardar no painel e não movimenta dinheiro. A instituição, o Banco
              Central e a Pluggy podem atrasar, limitar ou interromper os dados.
              Isso não é falha exclusiva do Saldo Direto.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">6. Uso aceitável</h2>
            <p>É proibido:</p>
            <p>usar o serviço para fraude, lavagem de dinheiro ou outro ilícito;</p>
            <p>acessar conta ou dado de terceiro sem autorização;</p>
            <p>tentar quebrar, copiar ou sobrecarregar o sistema;</p>
            <p>inserir dado pessoal sem base legal para isso.</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">
              7. Propriedade
            </h2>
            <p>
              O software, a marca, o texto e o visual do Saldo Direto pertencem ao
              seu operador. Você recebe apenas a licença de uso do serviço. Os
              dados da empresa continuam da empresa. Você nos autoriza a tratá-los
              só para prestar o serviço.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">
              8. O que o serviço não é
            </h2>
            <p>
              O Saldo Direto é uma ferramenta de leitura. Não é banco, não é
              instituição de pagamento e não é consultoria financeira, contábil,
              fiscal ou jurídica. A projeção e a leitura do dia são cálculos sobre
              o histórico recebido. Podem falhar se o histórico vier incompleto ou
              atrasado. Confira antes de decidir.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">
              9. Disponibilidade
            </h2>
            <p>
              O serviço é oferecido no estado em que se encontra e conforme a
              disponibilidade dos fornecedores. Não há garantia de funcionamento
              ininterrupto. Uma meta interna de disponibilidade, se for publicada
              depois, não cria indenização automática.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">
              10. Limite de responsabilidade
            </h2>
            <p>
              Na medida permitida pela lei, a responsabilidade total do Saldo
              Direto fica limitada ao valor pago pela empresa nos 12 meses
              anteriores ao fato. Se nada tiver sido pago, o limite é zero, sem
              prejuízo de direito que a lei não permita afastar.
            </p>
            <p>
              Não respondemos por lucro cessante, perda de oportunidade ou decisão
              tomada só com base na projeção, nem por indisponibilidade do banco,
              do Open Finance ou de um fornecedor.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">11. Encerramento</h2>
            <p>
              Você pode parar de usar e pedir a exclusão da conta a qualquer
              momento, pelo e-mail de contato. Também podemos suspender a conta em
              caso de violação destes termos, risco de segurança ou ordem legal.
              Saldos pendentes de um plano já cobrado, quando a cobrança existir,
              seguem a regra mostrada na contratação.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">12. Alterações</h2>
            <p>
              Estes termos podem mudar. A data do topo será atualizada. Se a
              mudança for relevante, avisaremos pelo e-mail da conta. O uso depois
              da vigência indica aceitação. Se não concordar, encerre a conta antes
              disso.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">13. Lei e foro</h2>
            <p>
              Aplica-se a lei brasileira. Fica eleito o foro da comarca de
              Araguari, Minas Gerais, salvo foro que a lei imponha ao consumidor.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">14. Contato</h2>
            <p>
              contato@saldodireto.com.br. A razão social e o CNPJ entram neste
              texto quando a empresa operadora estiver registrada.
            </p>
          </section>
        </div>
      </article>
    </main>
  );
}