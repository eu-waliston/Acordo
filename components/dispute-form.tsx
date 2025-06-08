"use client"

import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { toast } from "@/hooks/use-toast"
import { useState } from "react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"

const disputeFormSchema = z.object({
  title: z.string().min(5, {
    message: "O título deve ter pelo menos 5 caracteres.",
  }),
  caseNumber: z.string().optional(),
  jurisdiction: z.string().min(2, {
    message: "A jurisdição (estado) é obrigatória.",
  }),
  description: z.string().min(20, {
    message: "A descrição deve ter pelo menos 20 caracteres.",
  }),
  bookmaker: z.string().min(2, {
    message: "Nome da casa de apostas é obrigatório.",
  }),
  disputeType: z.string().min(1, {
    message: "Selecione o tipo de disputa.",
  }),
})

type DisputeFormValues = z.infer<typeof disputeFormSchema>

interface DisputeFormProps {
  userType: "apostador" | "operador"
}

// Lista de estados brasileiros
const brazilianStates = [
  { value: "AC", label: "Acre" },
  { value: "AL", label: "Alagoas" },
  { value: "AP", label: "Amapá" },
  { value: "AM", label: "Amazonas" },
  { value: "BA", label: "Bahia" },
  { value: "CE", label: "Ceará" },
  { value: "DF", label: "Distrito Federal" },
  { value: "ES", label: "Espírito Santo" },
  { value: "GO", label: "Goiás" },
  { value: "MA", label: "Maranhão" },
  { value: "MT", label: "Mato Grosso" },
  { value: "MS", label: "Mato Grosso do Sul" },
  { value: "MG", label: "Minas Gerais" },
  { value: "PA", label: "Pará" },
  { value: "PB", label: "Paraíba" },
  { value: "PR", label: "Paraná" },
  { value: "PE", label: "Pernambuco" },
  { value: "PI", label: "Piauí" },
  { value: "RJ", label: "Rio de Janeiro" },
  { value: "RN", label: "Rio Grande do Norte" },
  { value: "RS", label: "Rio Grande do Sul" },
  { value: "RO", label: "Rondônia" },
  { value: "RR", label: "Roraima" },
  { value: "SC", label: "Santa Catarina" },
  { value: "SP", label: "São Paulo" },
  { value: "SE", label: "Sergipe" },
  { value: "TO", label: "Tocantins" },
]

export function DisputeForm({ userType }: DisputeFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [emailProvider, setEmailProvider] = useState<"gmail" | "resend">("resend") // Usar Resend por padrão

  const form = useForm<DisputeFormValues>({
    resolver: zodResolver(disputeFormSchema),
    defaultValues: {
      title: "",
      caseNumber: "",
      jurisdiction: "",
      description: "",
      bookmaker: "",
      disputeType: "",
    },
  })

  // Função para formatar os dados do formulário em HTML para o email
  const formatEmailHtml = (data: DisputeFormValues, userType: string) => {
    // Encontrar o nome do estado baseado no valor
    const stateName = brazilianStates.find((state) => state.value === data.jurisdiction)?.label || data.jurisdiction

    return `
      <h1>Nova Disputa Registrada - ${userType === "apostador" ? "Apostador" : "Operador"}</h1>
      <p><strong>Data de Registro:</strong> ${new Date().toLocaleString("pt-BR")}</p>
      <hr />
      <h2>Detalhes da Disputa</h2>
      <p><strong>Título:</strong> ${data.title}</p>
      <p><strong>Número dos autos/reclamação:</strong> ${data.caseNumber || "Não informado"}</p>
      <p><strong>Jurisdição (estado):</strong> ${stateName}</p>
      <p><strong>Tipo de Disputa:</strong> ${data.disputeType}</p>
      <p><strong>${userType === "apostador" ? "Casa de Apostas" : "Operadora"}:</strong> ${data.bookmaker}</p>
      <h3>Descrição Detalhada</h3>
      <p>${data.description.replace(/\n/g, "<br>")}</p>
      <hr />
      <p>Este email foi enviado automaticamente pelo sistema ConciliaBets.</p>
    `
  }

  const onSubmit = async (data: DisputeFormValues) => {
    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      // Armazenar os dados da disputa no localStorage primeiro
      localStorage.setItem(
        "disputeData",
        JSON.stringify({
          ...data,
          userType,
        }),
      )

      // Preparar os dados do email
      const emailSubject = `Nova Disputa: ${data.title} - ${userType === "apostador" ? "Apostador" : "Operador"}`
      const emailHtml = formatEmailHtml(data, userType)

      // Tentar enviar o email
      try {
        // Escolher o endpoint com base no provedor selecionado
        const endpoint = emailProvider === "gmail" ? "/api/send-email" : "/api/send-email-resend"

        const emailResponse = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            subject: emailSubject,
            html: emailHtml,
          }),
        })

        // Verificar se a resposta é ok e tentar obter o JSON
        let responseData
        try {
          responseData = await emailResponse.json()
          console.log("Resposta da API:", responseData)
        } catch (jsonError) {
          console.error("Erro ao processar resposta JSON:", jsonError)
          throw new Error("Falha ao processar resposta do servidor")
        }

        // Verificar se a resposta indica sucesso
        if (!emailResponse.ok || !responseData.success) {
          throw new Error(responseData.message || "Falha ao enviar email")
        }

        // Email enviado com sucesso
        toast({
          title: "Disputa registrada",
          description: `Suas informações foram enviadas por email (via ${emailProvider === "gmail" ? "Gmail" : "Resend"}) e salvas. Vamos criar sua conta agora.`,
        })
      } catch (emailError) {
        console.error("Erro ao enviar email:", emailError)

        // Definir mensagem de erro, mas continuar com o fluxo
        setErrorMessage(emailError instanceof Error ? emailError.message : "Erro desconhecido ao enviar email")

        toast({
          title: "Aviso",
          description: "Não foi possível enviar o email, mas seus dados foram salvos. Você pode continuar.",
          variant: "warning",
        })
      }

      // Esperar um pouco para que o usuário possa ver as mensagens
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // Continuar com o fluxo mesmo se o email falhar
      router.push("/register")
    } catch (error) {
      console.error("Erro ao processar formulário:", error)

      setErrorMessage(error instanceof Error ? error.message : "Erro desconhecido ao processar o formulário")

      toast({
        title: "Erro ao processar",
        description:
          error instanceof Error ? error.message : "Ocorreu um erro ao processar sua disputa. Tente novamente.",
        variant: "destructive",
      })

      setIsSubmitting(false)
    }
  }

  const disputeTypes =
    userType === "apostador"
      ? [
          "Pagamento não recebido",
          "Aposta cancelada incorretamente",
          "Resultado incorreto",
          "Bônus não aplicado",
          "Outro",
        ]
      : ["Contestação de pagamento", "Violação de termos", "Múltiplas contas", "Uso de VPN", "Outro"]

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>Registrar Nova Disputa</CardTitle>
        <CardDescription>
          {userType === "apostador"
            ? "Preencha os detalhes da sua disputa com a casa de apostas"
            : "Preencha os detalhes da disputa com o apostador"}
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            {errorMessage && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Erro</AlertTitle>
                <AlertDescription>{errorMessage}</AlertDescription>
              </Alert>
            )}

            <div className="flex items-center space-x-2 mb-4">
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  id="resendProvider"
                  name="emailProvider"
                  checked={emailProvider === "resend"}
                  onChange={() => setEmailProvider("resend")}
                  className="rounded border-gray-300 text-primary focus:ring-primary"
                />
                <label htmlFor="resendProvider" className="text-sm text-muted-foreground">
                  Usar Resend (recomendado)
                </label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  id="gmailProvider"
                  name="emailProvider"
                  checked={emailProvider === "gmail"}
                  onChange={() => setEmailProvider("gmail")}
                  className="rounded border-gray-300 text-primary focus:ring-primary"
                />
                <label htmlFor="gmailProvider" className="text-sm text-muted-foreground">
                  Usar Gmail
                </label>
              </div>
            </div>

            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Título da Disputa</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Pagamento não recebido da aposta #12345" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="caseNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Número dos autos/reclamação (se existente)</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Processo nº 12345-67.2023.8.26.0100" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="jurisdiction"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Jurisdição (estado)</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o estado" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {brazilianStates.map((state) => (
                        <SelectItem key={state.value} value={state.value}>
                          {state.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição Detalhada</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Descreva detalhadamente o que aconteceu, incluindo datas, valores e qualquer comunicação prévia..."
                      className="min-h-32"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="bookmaker"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{userType === "apostador" ? "Casa de Apostas" : "Nome da Sua Operadora"}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={userType === "apostador" ? "Nome da casa de apostas" : "Nome da sua empresa"}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="disputeType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de Disputa</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o tipo de disputa" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {disputeTypes.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>

          <CardFooter className="flex justify-end">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Enviando..." : "Finalizar e Criar Conta"}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  )
}
