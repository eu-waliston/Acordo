import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

export const metadata = {
  title: "Política de Cookies | ConciliaBets",
  description: "Política de cookies da plataforma ConciliaBets",
}

export default function CookiesPage() {
  return (
    <div className="container max-w-4xl py-10">
      <Link href="/">
        <Button variant="ghost" className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar para a página inicial
        </Button>
      </Link>

      <h1 className="text-3xl font-bold mb-6">Política de Cookies</h1>
      <p className="text-sm text-muted-foreground mb-8">Última atualização: {new Date().toLocaleDateString("pt-BR")}</p>

      <div className="space-y-6">
        <section>
          <h2 className="text-xl font-semibold mb-3">1. O que são Cookies?</h2>
          <p className="text-muted-foreground">
            Cookies são pequenos arquivos de texto que são armazenados no seu dispositivo (computador, tablet ou
            celular) quando você visita um site. Eles são amplamente utilizados para fazer os sites funcionarem de
            maneira mais eficiente, bem como fornecer informações aos proprietários do site.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">2. Como Usamos os Cookies</h2>
          <p className="text-muted-foreground mb-3">A ConciliaBets utiliza cookies para os seguintes propósitos:</p>
          <ul className="list-disc pl-6 text-muted-foreground space-y-2">
            <li>
              <strong>Cookies Essenciais:</strong> Necessários para o funcionamento básico do site, como autenticação e
              segurança.
            </li>
            <li>
              <strong>Cookies de Preferências:</strong> Permitem que o site lembre informações que mudam a forma como o
              site se comporta ou aparece, como seu idioma preferido.
            </li>
            <li>
              <strong>Cookies Estatísticos:</strong> Ajudam-nos a entender como os visitantes interagem com o site,
              coletando e relatando informações anonimamente.
            </li>
            <li>
              <strong>Cookies de Marketing:</strong> Utilizados para rastrear visitantes em sites. A intenção é exibir
              anúncios relevantes e envolventes para o usuário individual.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">3. Tipos de Cookies que Utilizamos</h2>
          <div className="space-y-3">
            <div>
              <h3 className="font-medium">Cookies de Sessão</h3>
              <p className="text-muted-foreground">
                Estes cookies são temporários e são excluídos quando você fecha o navegador.
              </p>
            </div>
            <div>
              <h3 className="font-medium">Cookies Persistentes</h3>
              <p className="text-muted-foreground">
                Estes cookies permanecem no seu dispositivo até expirarem ou serem excluídos manualmente.
              </p>
            </div>
            <div>
              <h3 className="font-medium">Cookies Próprios</h3>
              <p className="text-muted-foreground">Colocados pelo site que você está visitando.</p>
            </div>
            <div>
              <h3 className="font-medium">Cookies de Terceiros</h3>
              <p className="text-muted-foreground">
                Colocados por outros domínios que não o do site que você está visitando.
              </p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">4. Controle de Cookies</h2>
          <p className="text-muted-foreground mb-3">
            Você pode controlar e/ou excluir cookies conforme desejar. Você pode excluir todos os cookies que já estão
            no seu dispositivo e pode configurar a maioria dos navegadores para impedir que sejam colocados. No entanto,
            se você fizer isso, talvez tenha que ajustar manualmente algumas preferências sempre que visitar um site, e
            alguns serviços e funcionalidades podem não funcionar.
          </p>
          <p className="text-muted-foreground">
            Para saber mais sobre como gerenciar cookies em diferentes navegadores, visite os links abaixo:
          </p>
          <ul className="list-disc pl-6 text-muted-foreground space-y-2 mt-3">
            <li>
              <a
                href="https://support.google.com/chrome/answer/95647"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Google Chrome
              </a>
            </li>
            <li>
              <a
                href="https://support.mozilla.org/pt-BR/kb/cookies-informacoes-armazenadas-por-sites-em-seu-computador"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Mozilla Firefox
              </a>
            </li>
            <li>
              <a
                href="https://support.microsoft.com/pt-br/microsoft-edge/excluir-cookies-no-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Microsoft Edge
              </a>
            </li>
            <li>
              <a
                href="https://support.apple.com/pt-br/guide/safari/sfri11471/mac"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Safari
              </a>
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">5. Cookies de Terceiros</h2>
          <p className="text-muted-foreground">
            Alguns de nossos parceiros podem colocar cookies em seu dispositivo quando você visita nosso site. Esses
            parceiros incluem serviços de análise, redes sociais e provedores de publicidade. Não temos controle sobre
            esses cookies. Recomendamos que você verifique as políticas de privacidade desses terceiros para entender
            como eles usam cookies.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">6. Alterações na Política de Cookies</h2>
          <p className="text-muted-foreground">
            Podemos atualizar esta Política de Cookies periodicamente. Quando fizermos alterações, atualizaremos a data
            de &quot;Última atualização&quot; no topo desta política. Recomendamos que você revise esta política regularmente para
            estar ciente de quaisquer alterações.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">7. Contato</h2>
          <p className="text-muted-foreground">
            Se você tiver dúvidas ou preocupações sobre nossa Política de Cookies, entre em contato conosco pelo e-mail:
            conciliabets@gmail.com
          </p>
        </section>
      </div>
    </div>
  )
}
