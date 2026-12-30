import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacidade | Saldo Direto",
  description:
    "Como o Saldo Direto trata dados pessoais e dados financeiros, em conformidade com a LGPD.",
};

export default function Privacidade() {
  return (
    <main className="min-h-screen bg-[#f6f5f1] px-6 py-16 text-[#14201a]">
      <article className="mx-auto max-w-2xl">
        <Link href="/" className="text-sm text-neutral-500">
          Voltar
        </Link>
        <p className="mt-6 text-sm font-medium text-emerald-700">LGPD</p>
        <h1 className="mt-2 text-4xl font-medium tracking-tight">
          Política de privacidade
        </h1>
        <p className="mt-4 text-sm text-neutral-500">
          Última atualização: 30 de dezembro de 2026.
        </p>

        <div className="mt-8 space-y-8 text-sm leading-relaxed text-neutral-700">
          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">1. Introdução</h2>
            <p>
              Esta política explica como o Saldo Direto trata dados pessoais e dados
              financeiros no site saldodireto.com.br e no painel. Ela foi escrita
              de acordo com a Lei Geral de Proteção de Dados (Lei 13.709/2018).
            </p>
            <p>
              O Saldo Direto é uma leitura de caixa para pequenas e médias empresas.
              Ele complementa o ERP. Não emite nota, não controla estoque e não
              movimenta dinheiro.
            </p>
            <p>
              Se você não concordar com esta política, não crie conta e não conecte
              um banco.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">2. Papéis</h2>
            <p>
              O Saldo Direto é controlador dos dados da conta: e-mail, senha,
              sessão e registros de segurança. Nesses dados, nós decidimos por que
              e como o tratamento acontece.
            </p>
            <p>
              O Saldo Direto é operador dos dados financeiros que a empresa
              autoriza a receber do banco, como saldo e movimentações. Nesses
              dados, a controladora é a empresa cliente. Nós os tratamos só para
              mostrar o caixa, conforme estes termos e o uso do painel.
            </p>
            <p>
              Se um cliente, fornecedor ou empregado da empresa quiser exercer
              direitos sobre um dado que apareceu numa movimentação, o caminho
              principal é a própria empresa. Também podemos ser acionados pelo
              e-mail desta política.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">3. Definições</h2>
            <p>
              Titular é a pessoa natural a quem o dado se refere. Dados pessoais
              identificam ou podem identificar uma pessoa, como nome e e-mail.
              Tratamento é qualquer operação com esses dados, inclusive coleta,
              armazenamento, uso e exclusão. Open Finance é o compartilhamento de
              dados autorizado pelo cliente na própria instituição, no sistema
              regulado pelo Banco Central do Brasil.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">
              4. Dados que tratamos
            </h2>
            <p>Dados da conta: e-mail, senha em forma protegida e sessão de acesso.</p>
            <p>
              Dados da conexão: identificador da conexão autorizada, instituição,
              tipo de conta, saldo e movimentações recebidas. A movimentação pode
              trazer data, descrição, valor e o nome de quem pagou ou recebeu.
            </p>
            <p>
              Dados técnicos: endereço IP, data e hora de acesso e registros de
              erro, usados para segurança e para manter o serviço no ar.
            </p>
            <p>
              Não pedimos a senha do banco. Não guardamos o número completo do
              cartão. Não coletamos, de propósito, dado pessoal sensível. Enquanto
              a conexão estiver em ambiente de teste, os números podem vir de uma
              instituição de demonstração, e não de um banco real.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">5. Para que usamos</h2>
            <p>Usamos os dados para:</p>
            <p>criar e manter a conta;</p>
            <p>mostrar saldo, movimentações, projeção e a leitura do caixa;</p>
            <p>proteger o acesso e investigar uso indevido;</p>
            <p>responder a um pedido seu;</p>
            <p>cumprir obrigação legal, quando houver.</p>
            <p>
              Não vendemos dados. Não usamos o extrato para anúncio de terceiros.
              Não treinamos um modelo de inteligência artificial com os dados da
              empresa.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">6. Bases legais</h2>
            <p>
              A conta e a leitura de caixa se apoiam na execução do serviço
              pedido pela empresa (art. 7º, V, da LGPD). Segurança e prevenção a
              fraude se apoiam no legítimo interesse (art. 7º, IX). O recebimento
              dos dados bancários depende do consentimento dado por você na
              instituição, no fluxo do Open Finance. Uma obrigação legal, quando
              existir, também é base (art. 7º, II).
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">
              7. Open Finance
            </h2>
            <p>
              A conexão com o banco é feita pela Pluggy, plataforma de Open
              Finance. É somente leitura. O Saldo Direto enxerga o que a
              instituição liberar e não faz pagamento, transferência ou saque. A
              autorização nasce no fluxo da instituição e pode ser cancelada por
              lá.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">
              8. Com quem compartilhamos
            </h2>
            <p>Compartilhamos dados só com quem precisa operar o serviço:</p>
            <p>
              Supabase, para autenticação e banco de dados da conta e da conexão;
            </p>
            <p>Pluggy, para obter saldo e movimentações autorizados;</p>
            <p>Vercel, para hospedar o site e o painel.</p>
            <p>
              Esses fornecedores podem tratar dados fora do Brasil, inclusive nos
              Estados Unidos, com medidas de proteção compatíveis com a LGPD. Também
              podemos divulgar um dado se uma autoridade exigir, na forma da lei.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">9. Por quanto tempo</h2>
            <p>
              A conta e a conexão ficam enquanto a conta existir. Depois do pedido
              de exclusão, apagamos ou anonimizamos os dados do painel, salvo o que
              a lei obrigar a guardar, como registro necessário para defesa de um
              direito. Registros de segurança podem permanecer pelo prazo necessário
              para investigar abuso.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">10. Segurança</h2>
            <p>
              O acesso ao painel exige conta. A senha não fica em texto aberto. A
              conexão bancária não usa a senha do banco dentro do Saldo Direto. O
              tráfego do site usa criptografia em trânsito. Nenhuma medida elimina
              todo risco. Avise o contato desta política se desconfiar de um acesso
              indevido.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">11. Cookies</h2>
            <p>
              Usamos cookies e armazenamento do navegador para manter a sessão
              autenticada e, no seu computador, lembrar a conexão já feita. Não
              usamos cookie de anúncio. Você pode apagar esses dados no navegador.
              Sem a sessão, será preciso entrar de novo.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">12. Seus direitos</h2>
            <p>
              Você pode pedir confirmação, acesso, correção, anonimização, portabilidade
              ou exclusão, e pode revogar o consentimento da conexão no banco. O
              pedido pode ser feito em contato@saldodireto.com.br. Podemos pedir uma
              confirmação de identidade antes de atender.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">13. Crianças</h2>
            <p>
              O serviço é para empresas e para maiores de 18 anos. Não coletamos
              dado de criança de propósito.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">14. Alterações</h2>
            <p>
              Se esta política mudar, a data do topo será atualizada. O uso do
              serviço depois da mudança indica ciência da nova versão. Uma mudança
              relevante pode ser avisada pelo e-mail da conta.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-[#14201a]">15. Contato</h2>
            <p>
              Pedidos sobre privacidade: contato@saldodireto.com.br. Este texto é a
              política pública do produto. A identificação societária completa, com
              CNPJ, será incluída quando a empresa operadora estiver registrada.
            </p>
          </section>
        </div>
      </article>
    </main>
  );
}