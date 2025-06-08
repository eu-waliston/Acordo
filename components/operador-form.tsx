"use client"

import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { toast } from "@/hooks/use-toast"
import { useState } from "react"
import { v4 as uuidv4 } from "uuid"
import { ArrowLeft, PlusCircle, X } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

const operadorFormSchema = z.object({
  nome: z.string().min(3, {
    message: "O nome deve ter pelo menos 3 caracteres.",
  }),
  email: z.string().email({
    message: "Email inválido.",
  }),
  tipoSolicitacao: z.enum(["conciliacao", "planos"], {
    required_error: "Por favor selecione uma opção.",
  }),
  numeroAutos: z.string().optional(),
  cidade: z.string().optional(),
  estado: z.string().optional(),
})

type OperadorFormValues = z.infer<typeof operadorFormSchema>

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

export function OperadorForm() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [urls, setUrls] = useState<string[]>([""])
  const [showConfirmation, setShowConfirmation] = useState(false)

  const form = useForm<OperadorFormValues>({
    resolver: zodResolver(operadorFormSchema),
    defaultValues: {
      nome: "",
      email: "",
      tipoSolicitacao: undefined,
    },
    mode: "onChange",
  })

  const tipoSolicitacao = form.watch("tipoSolicitacao")

  const addUrlField = () => {
    setUrls([...urls, ""])
  }

  const removeUrlField = (index: number) => {
    if (urls.length > 1) {
      const newUrls = [...urls]
      newUrls.splice(index, 1)
      setUrls(newUrls)
    }
  }

  const handleUrlChange = (index: number, value: string) => {
    const newUrls = [...urls]
    newUrls[index] = value
    setUrls(newUrls)
  }

  const handleCloseConfirmation = () => {
    setShowConfirmation(false)
    router.push("/")
  }

  const handleVoltar = () => {
    router.push("/")
  }

  const onSubmit = async (data: OperadorFormValues) => {
    setIsSubmitting(true)

    try {
      // Validar URLs
      const validUrls = urls.filter((url) => url.trim() !== "")

      // Criar objeto de solicitação
      const solicitacao = {
        id: uuidv4(),
        nome: data.nome,
        email: data.email,
        tipoSolicitacao: data.tipoSolicitacao,
        urls: validUrls,
        data: new Date().toISOString(),
        userType: "operador",
        lido: false,
      }

      // Adicionar campos condicionais
      if (data.tipoSolicitacao === "conciliacao") {
        Object.assign(solicitacao, {
          numeroAutos: data.numeroAutos,
          jurisdicao: {
            cidade: data.cidade,
            estado: data.estado,
          },
        })
      }

      // Salvar no localStorage
      const existingReclamacoes = localStorage.getItem("reclamacoes")
      const reclamacoes = existingReclamacoes ? JSON.parse(existingReclamacoes) : []
      reclamacoes.push(solicitacao)
      localStorage.setItem("reclamacoes", JSON.stringify(reclamacoes))

      // Mostrar diálogo de confirmação
      setShowConfirmation(true)
    } catch (error) {
      console.error("Erro ao processar formulário:", error)

      toast({
        title: "Erro ao processar",
        description: "Ocorreu um erro ao processar sua solicitação. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Solicitação de Operador</CardTitle>
          <CardDescription>Preencha o formulário abaixo com seus dados e necessidades</CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="nome"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome do Operador</FormLabel>
                      <FormControl>
                        <Input placeholder="Nome da empresa ou responsável" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input placeholder="contato@seusite.com" type="email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="tipoSolicitacao"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel>Você deseja:</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex flex-col space-y-1"
                      >
                        <FormItem className="flex items-center space-x-3 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="conciliacao" />
                          </FormControl>
                          <FormLabel className="font-normal">
                            Que a ConciliaBets busque uma conciliação em uma demanda já em andamento
                          </FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-3 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="planos" />
                          </FormControl>
                          <FormLabel className="font-normal">Obter informações sobre planos mensais</FormLabel>
                        </FormItem>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {tipoSolicitacao === "conciliacao" && (
                <div className="space-y-4 border rounded-md p-4 bg-muted/20">
                  <FormField
                    control={form.control}
                    name="numeroAutos"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Número dos autos/reclamação</FormLabel>
                        <FormControl>
                          <Input placeholder="Ex: Processo nº 12345-67.2023.8.26.0100" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="cidade"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Cidade</FormLabel>
                          <FormControl>
                            <Input placeholder="Cidade da jurisdição" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="estado"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Estado</FormLabel>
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
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <FormLabel>Seu URL (sites da operadora)</FormLabel>
                  <Button type="button" variant="outline" size="sm" onClick={addUrlField} className="h-8">
                    <PlusCircle className="h-4 w-4 mr-1" /> Adicionar URL
                  </Button>
                </div>

                {urls.map((url, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input
                      placeholder="https://www.seusite.com"
                      value={url}
                      onChange={(e) => handleUrlChange(index, e.target.value)}
                      className="flex-1"
                    />
                    {urls.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeUrlField(index)}
                        className="h-8 w-8"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>

            <CardFooter className="flex justify-between">
              <Button type="button" variant="outline" onClick={handleVoltar}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Enviando..." : "Enviar Solicitação"}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      <Dialog open={showConfirmation} onOpenChange={setShowConfirmation}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Solicitação Enviada</DialogTitle>
            <DialogDescription>Recebemos sua solicitação e iremos responder via email em breve.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={handleCloseConfirmation} className="w-full">
              Fechar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
