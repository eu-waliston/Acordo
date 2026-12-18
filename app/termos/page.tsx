import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

export const metadata = {
  title: "Termos de Uso | ConciliaBets",
  description: "Termos e condições de uso da plataforma ConciliaBets",
}

export default function TermosPage() {
  return (
    <div className="container max-w-4xl py-10">
      <Link href="/">
        <Button variant="ghost" className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar para a página inicial
        </Button>
      </Link>

      <h1 className="text-3xl font-bold mb-6">Termos de Uso</h1>
      <p className="text-sm text-muted-foreground mb-8">Última atualização: {new Date().toLocaleDateString("pt-BR")}</p>

      <div className="space-y-6">
        <section>
          <h2 className="text-xl font-semibold mb-3">1. Aceitação dos Termos</h2>
          <p className="text-muted-foreground">
            Ao acessar ou usar a plataforma ConciliaBets, você concorda em cumprir e estar vinculado a estes Termos de
            Uso. Se você não concordar com qualquer parte destes termos, não poderá acessar ou usar nossos serviços.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">2. Descrição do Serviço</h2>
          <p className="text-muted-foreground">
            A ConciliaBets é uma plataforma de resolução de disputas para apostas esportivas que conecta apostadores e
            operadores. Nosso serviço visa facilitar a resolução de conflitos de forma justa, transparente e eficiente.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">3. Elegibilidade</h2>
          <p className="text-muted-foreground">
            Para usar a ConciliaBets, você deve ter pelo menos 18 anos de idade e capacidade legal para celebrar
            contratos vinculativos. Ao usar nossa plataforma, você declara e garante que atende a esses requisitos.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">4. Cadastro e Conta</h2>
          <p className="text-muted-foreground">
            Para acessar determinados recursos da plataforma, você precisará criar uma conta. Você é responsável por
            manter a confidencialidade de suas credenciais de login e por todas as atividades que ocorrerem em sua
            conta.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">5. Uso da Plataforma</h2>
          <p className="text-muted-foreground">
            Você concorda em usar a ConciliaBets apenas para fins legais e de acordo com estes Termos. Você não deve
            usar a plataforma para qualquer atividade ilegal ou não autorizada.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">6. Resolução de Disputas</h2>
          <p className="text-muted-foreground">
            A ConciliaBets oferece um serviço de mediação para resolver disputas entre apostadores e operadores. As
            decisões tomadas através de nossa plataforma são baseadas nas informações fornecidas pelas partes envolvidas
            e nas regras estabelecidas.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">7. Responsabilidades do Usuário</h2>
          <p className="text-muted-foreground">
            Ao usar a ConciliaBets, você concorda em fornecer informações precisas e completas relacionadas às disputas.
            Informações falsas ou enganosas podem resultar na suspensão ou encerramento de sua conta.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">8. Limitação de Responsabilidade</h2>
          <p className="text-muted-foreground">
            A ConciliaBets não é responsável por quaisquer perdas ou danos resultantes do uso de nossa plataforma. Nosso
            serviço é fornecido &quot;como está&quot; e &quot;conforme disponível&quot;, sem garantias de qualquer tipo.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">9. Modificações dos Termos</h2>
          <p className="text-muted-foreground">
            Reservamo-nos o direito de modificar estes Termos a qualquer momento. As alterações entrarão em vigor
            imediatamente após a publicação dos Termos atualizados. O uso contínuo da plataforma após tais alterações
            constitui sua aceitação dos novos Termos.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">10. Lei Aplicável</h2>
          <p className="text-muted-foreground">
            Estes Termos são regidos pelas leis do Brasil. Qualquer disputa decorrente destes Termos será resolvida nos
            tribunais competentes do Brasil.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">11. Contato</h2>
          <p className="text-muted-foreground">
            Se você tiver alguma dúvida sobre estes Termos, entre em contato conosco pelo e-mail: conciliabets@gmail.com
          </p>
        </section>
      </div>
    </div>
  )
}
