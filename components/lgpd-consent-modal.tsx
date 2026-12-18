"use client"

import { useState } from "react"
import { Shield, Info } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"

interface LgpdConsentModalProps {
  isOpen: boolean
  onClose: () => void
  onAccept: () => void
  onDecline: () => void
}

export function LgpdConsentModal({ isOpen, onClose, onAccept, onDecline }: LgpdConsentModalProps) {
  const [consentChecked, setConsentChecked] = useState(false)

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-green-600" />
            <DialogTitle>Política de Privacidade e Proteção de Dados</DialogTitle>
          </div>
          <DialogDescription>
            Antes de prosseguir, precisamos do seu consentimento para coletar e processar seus dados pessoais de acordo
            com a Lei Geral de Proteção de Dados (LGPD).
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="summary" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="summary">Resumo</TabsTrigger>
            <TabsTrigger value="details">Detalhes</TabsTrigger>
            <TabsTrigger value="rights">Seus Direitos</TabsTrigger>
          </TabsList>
          <TabsContent value="summary">
            <ScrollArea className="h-[300px] rounded-md border p-4">
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Resumo da Política de Privacidade</h3>
                <p>
                  A ConciliaBets está comprometida com a proteção dos seus dados pessoais. Esta política explica como
                  coletamos, usamos e protegemos suas informações quando você utiliza nossa plataforma.
                </p>

                <div className="rounded-md bg-muted p-3">
                  <h4 className="font-medium">Dados que coletamos:</h4>
                  <ul className="list-disc pl-5 text-sm">
                    <li>Informações de identificação (nome, CPF, data de nascimento)</li>
                    <li>Informações de contato (e-mail, telefone, endereço)</li>
                    <li>Informações financeiras (para processamento de apostas e pagamentos)</li>
                    <li>Dados de uso da plataforma e preferências</li>
                  </ul>
                </div>

                <div className="rounded-md bg-muted p-3">
                  <h4 className="font-medium">Como usamos seus dados:</h4>
                  <ul className="list-disc pl-5 text-sm">
                    <li>Para criar e gerenciar sua conta</li>
                    <li>Para processar apostas e pagamentos</li>
                    <li>Para resolver disputas e fornecer suporte</li>
                    <li>Para cumprir obrigações legais e regulatórias</li>
                    <li>Para melhorar nossos serviços e sua experiência</li>
                  </ul>
                </div>

                <div className="flex items-start gap-2 rounded-md bg-amber-50 p-3 dark:bg-amber-950/50">
                  <Info className="mt-0.5 h-4 w-4 text-amber-600 dark:text-amber-400" />
                  <p className="text-sm">
                    Ao aceitar esta política, você concorda com a coleta e processamento dos seus dados conforme
                    descrito. Você pode retirar seu consentimento a qualquer momento.
                  </p>
                </div>
              </div>
            </ScrollArea>
          </TabsContent>
          <TabsContent value="details">
            <ScrollArea className="h-[300px] rounded-md border p-4">
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Política de Privacidade Detalhada</h3>
                <p>
                  Esta Política de Privacidade descreve como a ConciliaBets coleta, usa, armazena, compartilha e protege
                  suas informações pessoais em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).
                </p>

                <h4 className="font-medium">1. Dados Pessoais Coletados</h4>
                <p>Podemos coletar os seguintes tipos de informações pessoais:</p>
                <ul className="list-disc pl-5 text-sm">
                  <li>
                    <strong>Dados cadastrais:</strong> nome completo, CPF, RG, data de nascimento, nacionalidade,
                    endereço residencial, e-mail, número de telefone.
                  </li>
                  <li>
                    <strong>Dados financeiros:</strong> informações bancárias, histórico de transações, métodos de
                    pagamento.
                  </li>
                  <li>
                    <strong>Dados de uso:</strong> informações sobre como você utiliza nossa plataforma, incluindo
                    histórico de apostas, preferências e padrões de uso.
                  </li>
                  <li>
                    <strong>Dados técnicos:</strong> endereço IP, tipo de dispositivo, navegador, sistema operacional,
                    identificadores de dispositivos.
                  </li>
                </ul>

                <h4 className="font-medium">2. Finalidades do Tratamento</h4>
                <p>Utilizamos seus dados pessoais para as seguintes finalidades:</p>
                <ul className="list-disc pl-5 text-sm">
                  <li>Criar e gerenciar sua conta na plataforma</li>
                  <li>Processar apostas, pagamentos e saques</li>
                  <li>Verificar sua identidade e prevenir fraudes</li>
                  <li>Resolver disputas e fornecer suporte ao cliente</li>
                  <li>Cumprir obrigações legais e regulatórias</li>
                  <li>Enviar comunicações sobre serviços, promoções e atualizações</li>
                  <li>Melhorar nossos serviços e desenvolver novos recursos</li>
                  <li>Realizar análises estatísticas e de mercado</li>
                </ul>

                <h4 className="font-medium">3. Compartilhamento de Dados</h4>
                <p>Podemos compartilhar seus dados pessoais com:</p>
                <ul className="list-disc pl-5 text-sm">
                  <li>Prestadores de serviços que nos auxiliam na operação da plataforma</li>
                  <li>Instituições financeiras para processamento de pagamentos</li>
                  <li>Autoridades regulatórias e órgãos governamentais, quando exigido por lei</li>
                  <li>Parceiros comerciais, com seu consentimento prévio</li>
                </ul>

                <h4 className="font-medium">4. Armazenamento e Segurança</h4>
                <p>
                  Implementamos medidas técnicas e organizacionais apropriadas para proteger seus dados pessoais contra
                  acesso não autorizado, perda acidental ou alteração. Seus dados são armazenados em servidores seguros
                  e são mantidos apenas pelo tempo necessário para cumprir as finalidades para as quais foram coletados
                  ou para cumprir obrigações legais.
                </p>

                <h4 className="font-medium">5. Transferência Internacional</h4>
                <p>
                  Seus dados pessoais podem ser transferidos para servidores localizados fora do Brasil. Nestes casos,
                  garantimos que a transferência seja realizada de acordo com as exigências da LGPD e que sejam
                  implementadas medidas adequadas de proteção.
                </p>

                <h4 className="font-medium">6. Cookies e Tecnologias Semelhantes</h4>
                <p>
                  Utilizamos cookies e tecnologias semelhantes para melhorar sua experiência em nossa plataforma,
                  lembrar suas preferências e coletar informações sobre como você utiliza nossos serviços.
                </p>

                <h4 className="font-medium">7. Alterações na Política de Privacidade</h4>
                <p>
                  Podemos atualizar esta Política de Privacidade periodicamente. Notificaremos você sobre alterações
                  significativas por meio de um aviso em nossa plataforma ou por e-mail.
                </p>
              </div>
            </ScrollArea>
          </TabsContent>
          <TabsContent value="rights">
            <ScrollArea className="h-[300px] rounded-md border p-4">
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Seus Direitos como Titular de Dados</h3>
                <p>
                  De acordo com a Lei Geral de Proteção de Dados (LGPD), você possui os seguintes direitos em relação
                  aos seus dados pessoais:
                </p>

                <div className="space-y-3">
                  <div className="rounded-md bg-muted p-3">
                    <h4 className="font-medium">Direito de acesso</h4>
                    <p className="text-sm">
                      Você tem o direito de obter confirmação de que seus dados pessoais estão sendo processados e, se
                      for o caso, o direito de acessar seus dados pessoais.
                    </p>
                  </div>

                  <div className="rounded-md bg-muted p-3">
                    <h4 className="font-medium">Direito de retificação</h4>
                    <p className="text-sm">
                      Você tem o direito de solicitar a correção de dados pessoais imprecisos ou incompletos que lhe
                      digam respeito.
                    </p>
                  </div>

                  <div className="rounded-md bg-muted p-3">
                    <h4 className="font-medium">Direito de exclusão</h4>
                    <p className="text-sm">
                      Você tem o direito de solicitar a exclusão de seus dados pessoais em determinadas circunstâncias,
                      como quando os dados não são mais necessários para os fins para os quais foram coletados.
                    </p>
                  </div>

                  <div className="rounded-md bg-muted p-3">
                    <h4 className="font-medium">Direito de restrição de processamento</h4>
                    <p className="text-sm">
                      Você tem o direito de solicitar a restrição do processamento de seus dados pessoais em
                      determinadas circunstâncias.
                    </p>
                  </div>

                  <div className="rounded-md bg-muted p-3">
                    <h4 className="font-medium">Direito à portabilidade de dados</h4>
                    <p className="text-sm">
                      Você tem o direito de receber seus dados pessoais em um formato estruturado, comumente usado e
                      legível por máquina, e tem o direito de transmitir esses dados a outro controlador.
                    </p>
                  </div>

                  <div className="rounded-md bg-muted p-3">
                    <h4 className="font-medium">Direito de oposição</h4>
                    <p className="text-sm">
                      Você tem o direito de se opor, a qualquer momento, ao processamento de seus dados pessoais para
                      marketing direto ou com base em interesses legítimos.
                    </p>
                  </div>

                  <div className="rounded-md bg-muted p-3">
                    <h4 className="font-medium">Direito de não estar sujeito a decisões automatizadas</h4>
                    <p className="text-sm">
                      Você tem o direito de não estar sujeito a uma decisão baseada exclusivamente em processamento
                      automatizado, incluindo criação de perfil, que produza efeitos legais ou o afete
                      significativamente.
                    </p>
                  </div>

                  <div className="rounded-md bg-muted p-3">
                    <h4 className="font-medium">Direito de retirar o consentimento</h4>
                    <p className="text-sm">
                      Você tem o direito de retirar seu consentimento a qualquer momento, quando o processamento for
                      baseado no consentimento.
                    </p>
                  </div>
                </div>

                <p>
                  Para exercer qualquer um desses direitos, entre em contato conosco através do e-mail{" "}
                  <span className="font-medium">privacidade@conciliabets.com</span> ou através da seção &quot;Privacidade&quot; em
                  sua conta.
                </p>
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>

        <div className="flex items-start space-x-2 pt-4">
          <Checkbox
            id="consent"
            checked={consentChecked}
            onCheckedChange={(checked) => setConsentChecked(checked === true)}
          />
          <div className="grid gap-1.5 leading-none">
            <label
              htmlFor="consent"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              Li e concordo com a Política de Privacidade e Proteção de Dados
            </label>
            <p className="text-sm text-muted-foreground">
              Ao marcar esta caixa, você concorda com a coleta, uso e processamento dos seus dados pessoais conforme
              descrito acima.
            </p>
          </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row sm:justify-between sm:space-x-0">
          <Button variant="outline" onClick={onDecline}>
            Recusar e Sair
          </Button>
          <Button onClick={onAccept} disabled={!consentChecked} className="bg-green-600 hover:bg-green-700">
            Aceitar e Continuar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
