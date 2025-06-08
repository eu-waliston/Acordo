import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Sobre Nós | ConciliaBets - Conciliação e mediação entre Bets e Apostadores",
  description:
    "Acesse e concilie agora mesmo! Conheça a ConciliaBets, uma plataforma inovadora para conciliação e mediação de conflitos entre apostadores e operadores de apostas no Brasil.",
}

export default function SobreNosPage() {
  return (
    <main className="container mx-auto px-4 py-12 max-w-4xl">
      <h1 className="text-4xl font-bold text-center mb-8">Sobre Nós</h1>

      <section className="mb-12">
        <h2 className="text-3xl font-semibold mb-4">Bem-vindo ao ConciliaBets</h2>
        <p className="text-lg mb-6">
          O ConciliaBets é uma plataforma inovadora criada para facilitar a conciliação e a mediação de conflitos entre
          apostadores e operadores de apostas no Brasil. Nosso objetivo é promover soluções ágeis, justas e acessíveis,
          reduzindo o desgaste de longos processos judiciais e contribuindo para um ambiente de apostas mais
          transparente e responsável.
        </p>
      </section>

      <section className="mb-12 bg-slate-50 p-8 rounded-lg">
        <h2 className="text-3xl font-semibold mb-4">Nossa Missão</h2>
        <p className="text-lg">
          Ajudar apostadores e operadores a resolverem seus impasses de forma simples, segura e eficiente, por meio de
          um canal digital dedicado à resolução extrajudicial de conflitos, respeitando os direitos das partes e
          incentivando o diálogo.
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-3xl font-semibold mb-6">O Que Fazemos</h2>
        <p className="text-lg mb-4">No ConciliaBets, oferecemos:</p>

        <ul className="list-disc pl-8 space-y-2 text-lg mb-8">
          <li>Cadastro gratuito para apostadores e operadores</li>
          <li>Indicação do número de processo judicial ou reclamação no PROCON, quando existentes</li>
          <li>Escolha da jurisdição de origem do conflito</li>
          <li>Ambiente online para envio de propostas de conciliação</li>
          <li>Acompanhamento e histórico das tratativas entre as partes</li>
          <li>Apoio jurídico e técnico especializado quando necessário</li>
        </ul>

        <p className="text-lg">
          Para os operadores, também oferecemos planos mensais de adesão, com acesso a funcionalidades exclusivas e
          integração ao sistema da plataforma, permitindo o gerenciamento centralizado de todas as tentativas de
          conciliação.
        </p>
      </section>

      <section className="mb-12 bg-slate-50 p-8 rounded-lg">
        <h2 className="text-3xl font-semibold mb-6">Por que usar o ConciliaBets?</h2>
        <ul className="list-disc pl-8 space-y-2 text-lg">
          <li>Evita judicialização e reduz custos com ações legais</li>
          <li>Agiliza a resolução de conflitos</li>
          <li>Cumpre com boas práticas de compliance e regulação</li>
          <li>Constrói um ambiente de confiança entre operador e apostador</li>
          <li>Fortalece a cultura do jogo responsável</li>
        </ul>
      </section>

      <section className="mb-12">
        <h2 className="text-3xl font-semibold mb-4">Compromisso com a Ética e a Transparência</h2>
        <p className="text-lg">
          Acreditamos que o setor de apostas precisa evoluir com responsabilidade e equilíbrio. Por isso, criamos um
          ambiente digital que valoriza o respeito mútuo, a ética nas relações e a busca por soluções amigáveis. Todos
          os usuários da plataforma concordam em tentar uma solução conciliatória antes de ingressar com ação judicial,
          conforme previsto em nossos Termos de Uso.
        </p>
      </section>
    </main>
  )
}
