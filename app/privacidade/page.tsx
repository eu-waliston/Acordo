import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

export const metadata = {
  title: "Política de Privacidade | ConciliaBets",
  description: "Política de privacidade da plataforma ConciliaBets",
}

export default function PrivacidadePage() {
  return (
    <div className="container max-w-4xl py-10">
      <Link href="/">
        <Button variant="ghost" className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar para a página inicial
        </Button>
      </Link>

      <h1 className="text-3xl font-bold mb-6">Política de Privacidade</h1>
      <p className="text-sm text-muted-foreground mb-8">Última atualização: {new Date().toLocaleDateString("pt-BR")}</p>

      <div className="space-y-6">
        <section>
          <h2 className="text-xl font-semibold mb-3">1. Introdução</h2>
          <p className="text-muted-foreground">
            A ConciliaBets está comprometida em proteger sua privacidade. Esta Política de Privacidade explica como
            coletamos, usamos, divulgamos e protegemos suas informações pessoais quando você usa nossa plataforma.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">2. Informações que Coletamos</h2>
          <p className="text-muted-foreground mb-3">Podemos coletar os seguintes tipos de informações:</p>
          <ul className="list-disc pl-6 text-muted-foreground space-y-2">
            <li>Informações de identificação pessoal (nome, e-mail, telefone)</li>
            <li>Informações de registro de conta (nome de usuário, senha)</li>
            <li>Detalhes de disputas (descrições, valores, datas)</li>
            <li>Documentos comprobatórios relacionados às disputas</li>
            <li>Informações de uso e interação com a plataforma</li>
            <li>Dados técnicos (endereço IP, tipo de navegador, dispositivo)</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">3. Como Usamos Suas Informações</h2>
          <p className="text-muted-foreground mb-3">Utilizamos suas informações para:</p>
          <ul className="list-disc pl-6 text-muted-foreground space-y-2">
            <li>Fornecer e manter nossos serviços</li>
            <li>Processar e resolver disputas</li>
            <li>Comunicar-nos com você sobre sua conta e disputas</li>
            <li>Melhorar e personalizar nossa plataforma</li>
            <li>Cumprir obrigações legais e regulatórias</li>
            <li>Detectar e prevenir fraudes e abusos</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">4. Compartilhamento de Informações</h2>
          <p className="text-muted-foreground mb-3">Podemos compartilhar suas informações com:</p>
          <ul className="list-disc pl-6 text-muted-foreground space-y-2">
            <li>Partes envolvidas em disputas (apenas informações relevantes)</li>
            <li>Prestadores de serviços que nos auxiliam na operação da plataforma</li>
            <li>Autoridades legais quando exigido por lei</li>
          </ul>
          <p className="text-muted-foreground mt-3">Não vendemos ou alugamos suas informações pessoais a terceiros.</p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">5. Segurança de Dados</h2>
          <p className="text-muted-foreground">
            Implementamos medidas de segurança técnicas e organizacionais para proteger suas informações contra acesso
            não autorizado, alteração, divulgação ou destruição. No entanto, nenhum método de transmissão pela Internet
            ou armazenamento eletrônico é 100% seguro.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">6. Seus Direitos</h2>
          <p className="text-muted-foreground mb-3">
            De acordo com a Lei Geral de Proteção de Dados (LGPD), você tem os seguintes direitos:
          </p>
          <ul className="list-disc pl-6 text-muted-foreground space-y-2">
            <li>Acesso às suas informações pessoais</li>
            <li>Correção de dados incompletos, inexatos ou desatualizados</li>
            <li>Anonimização, bloqueio ou eliminação de dados desnecessários</li>
            <li>Portabilidade dos dados</li>
            <li>Informação sobre compartilhamento de dados</li>
            <li>Revogação do consentimento</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">7. Retenção de Dados</h2>
          <p className="text-muted-foreground">
            Mantemos suas informações pessoais pelo tempo necessário para cumprir os propósitos descritos nesta Política
            de Privacidade, a menos que um período de retenção mais longo seja exigido ou permitido por lei.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">8. Alterações nesta Política</h2>
          <p className="text-muted-foreground">
            Podemos atualizar esta Política de Privacidade periodicamente. A versão mais recente estará sempre
            disponível em nosso site. Recomendamos que você revise esta política regularmente.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">9. Contato</h2>
          <p className="text-muted-foreground">
            Se você tiver dúvidas ou preocupações sobre esta Política de Privacidade ou sobre o tratamento de seus dados
            pessoais, entre em contato conosco pelo e-mail: conciliabets@gmail.com
          </p>
        </section>
      </div>
    </div>
  )
}
