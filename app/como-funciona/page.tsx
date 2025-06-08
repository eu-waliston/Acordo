import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Como Funciona | ConciliaBets - Conciliação e mediação entre Bets e Apostadores",
  description:
    "Acesse e concilie agora mesmo! Entenda como funciona o processo de conciliação e mediação na plataforma ConciliaBets.",
}

export default function ComoFuncionaPage() {
  return (
    <main className="container mx-auto px-4 py-12 max-w-4xl">
      <h1 className="text-4xl font-bold text-center mb-8">Como Funciona</h1>

      <section className="mb-12">
        <h2 className="text-3xl font-semibold mb-4">Processo de Conciliação e Mediação</h2>
        <p className="text-lg mb-6">
          O ConciliaBets oferece um processo simples e eficiente para resolver disputas entre apostadores e operadores
          de apostas. Nosso objetivo é proporcionar uma alternativa rápida e justa aos processos judiciais tradicionais.
        </p>
      </section>

      <section className="mb-12 bg-slate-50 p-8 rounded-lg">
        <h2 className="text-3xl font-semibold mb-6">Passo a Passo</h2>

        <div className="space-y-8">
          <div className="flex gap-4">
            <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center flex-shrink-0">
              1
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">Registro da Disputa</h3>
              <p className="text-lg">
                O apostador ou operador registra a disputa na plataforma, fornecendo todos os detalhes relevantes sobre
                o caso.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center flex-shrink-0">
              2
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">Notificação</h3>
              <p className="text-lg">
                A outra parte é notificada sobre a disputa e convidada a participar do processo de conciliação.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center flex-shrink-0">
              3
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">Negociação</h3>
              <p className="text-lg">
                As partes trocam propostas e contrapropostas em um ambiente seguro e transparente.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center flex-shrink-0">
              4
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">Resolução</h3>
              <p className="text-lg">
                Quando um acordo é alcançado, ambas as partes formalizam a aceitação e a disputa é encerrada.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mb-12">
        <h2 className="text-3xl font-semibold mb-4">Benefícios do Processo</h2>
        <ul className="list-disc pl-8 space-y-2 text-lg">
          <li>Resolução rápida, geralmente em dias, não meses</li>
          <li>Economia significativa em custos legais</li>
          <li>Processo totalmente online, sem necessidade de deslocamentos</li>
          <li>Ambiente neutro e imparcial</li>
          <li>Confidencialidade garantida</li>
          <li>Histórico completo de todas as comunicações</li>
        </ul>
      </section>

      <section className="mb-12 bg-slate-50 p-8 rounded-lg">
        <h2 className="text-3xl font-semibold mb-4">Suporte Especializado</h2>
        <p className="text-lg">
          Em casos mais complexos, nossa equipe de especialistas em apostas esportivas e mediação pode intervir para
          facilitar o acordo. Contamos com profissionais experientes que entendem tanto os aspectos técnicos das apostas
          quanto os princípios legais envolvidos.
        </p>
      </section>
    </main>
  )
}
