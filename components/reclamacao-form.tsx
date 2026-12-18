"use client"

import type React from "react"

import { useState } from "react"
import { useSession } from "next-auth/react"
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
import { ArrowLeft } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

const reclamacaoFormSchema = z.object({
  nome: z.string().min(3, {
    message: "O nome deve ter pelo menos 3 caracteres.",
  }),
  email: z.string().email({
    message: "Email inválido.",
  }),
  cpf: z.string().optional(),
  titulo: z.string().min(5, {
    message: "O título deve ter pelo menos 5 caracteres.",
  }),
  caseNumber: z.string().optional(),
  cidade: z.string().min(2, {
    message: "A cidade é obrigatória.",
  }),
  estado: z.string().min(2, {
    message: "O estado é obrigatório.",
  }),
  descricao: z.string().min(20, { message: "Descreva o ocorrido com pelo menos 20 caracteres." }),
  bookmaker: z.string().min(2, {
    message: "Nome da casa de apostas é obrigatório.",
  }),
  tipo: z.string().min(1, {
    message: "Selecione o tipo de reclamação.",
  }),
})

type ReclamacaoFormValues = z.infer<typeof reclamacaoFormSchema>

interface ReclamacaoFormProps {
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

// Função para formatar CPF
const formatCPF = (value: string) => {
  if (!value) return value

  // Remove todos os caracteres não numéricos
  const cpf = value.replace(/\D/g, "")

  // Limita a 11 dígitos
  const cpfLimited = cpf.slice(0, 11)

  // Aplica a formatação: 000.000.000-00
  return cpfLimited
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2")
}

export function ReclamacaoForm({ userType }: ReclamacaoFormProps) {
  const router = useRouter()
  const { data: session, status: sessionStatus } = useSession()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [attachmentUploadSummary, setAttachmentUploadSummary] = useState("")
  const canUploadEvidence = sessionStatus === "authenticated" && session?.user.role === "BETTOR"

  const form = useForm<ReclamacaoFormValues>({
    resolver: zodResolver(reclamacaoFormSchema),
    defaultValues: {
      nome: "",
      email: "",
      cpf: "",
      titulo: "",
      caseNumber: "",
      cidade: "",
      estado: "",
      descricao: "",
      bookmaker: "",
      tipo: "",
    },
  })

  const onSubmit = async (data: ReclamacaoFormValues) => {
    setIsSubmitting(true)

    try {
      const response = await fetch("/api/reclamacoes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      const result = await response.json()
      if (!response.ok) {
        throw new Error(result.message || "Não foi possível registrar sua reclamação.")
      }

      const complaintId = result.reclamacao?.id as string | undefined
      let uploaded = 0
      let failed = 0
      if (selectedFiles.length > 0 && canUploadEvidence && complaintId) {
        for (const file of selectedFiles) {
          const uploadForm = new FormData()
          uploadForm.append("file", file)
          try {
            const uploadResponse = await fetch("/api/reclamacoes/" + complaintId + "/anexos", { method: "POST", body: uploadForm })
            if (uploadResponse.ok) uploaded += 1
            else failed += 1
          } catch {
            failed += 1
          }
        }
      }
      setAttachmentUploadSummary(
        selectedFiles.length === 0
          ? ""
          : failed === 0
            ? uploaded + " evidência(s) anexada(s) com sucesso."
            : uploaded + " evidência(s) enviada(s); " + failed + " falharam. A reclamação foi registrada, mas os anexos precisam ser reenviados.",
      )
      if (failed > 0) {
        toast({ title: "Alguns anexos não foram enviados", description: "A reclamação foi registrada. Verifique os arquivos e tente anexá-los novamente.", variant: "destructive" })
      }
      setShowConfirmation(true)
    } catch (error) {
      console.error("Erro ao processar formulário:", error)

      toast({
        title: "Erro ao registrar",
        description: error instanceof Error ? error.message : "Ocorreu um erro ao registrar sua reclamação.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCloseConfirmation = () => {
    setShowConfirmation(false)
    router.push("/")
  }

  const handleVoltar = () => {
    router.push("/")
  }

  const handleCPFChange = (e: React.ChangeEvent<HTMLInputElement>, onChange: (value: string) => void) => {
    const formattedValue = formatCPF(e.target.value)
    onChange(formattedValue)
  }

  const tiposReclamacao =
    userType === "apostador"
      ? [
          "Pagamento não recebido",
          "Aposta cancelada incorretamente",
          "Resultado incorreto",
          "Bônus não aplicado",
          "Outro",
        ]
      : ["Contestação de pagamento", "Violação de termos", "Múltiplas contas", "Uso de VPN", "Outro"]

  // Só renderiza o formulário para apostador se userType for "apostador"
  if (userType !== "apostador") {
    return null
  }

  return (
    <>
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Registrar Nova Reclamação</CardTitle>
          <CardDescription>Preencha os detalhes da sua reclamação com a casa de apostas</CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="nome"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome Completo</FormLabel>
                      <FormControl>
                        <Input placeholder="Seu nome completo" {...field} />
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
                        <Input placeholder="seu@email.com" type="email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="cpf"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>CPF (opcional)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="000.000.000-00"
                        {...field}
                        onChange={(e) => handleCPFChange(e, field.onChange)}
                        maxLength={14}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="titulo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Título da Reclamação</FormLabel>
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="cidade"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cidade</FormLabel>
                      <FormControl>
                        <Input placeholder="Sua cidade" {...field} />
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

              <FormField
                control={form.control}
                name="descricao"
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
                      <FormLabel>Casa de Apostas</FormLabel>
                      <FormControl>
                        <Input placeholder="Nome da casa de apostas" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="tipo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo de Reclamação</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione o tipo de reclamação" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {tiposReclamacao.map((tipo) => (
                            <SelectItem key={tipo} value={tipo}>
                              {tipo}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {canUploadEvidence ? (
                <div className="space-y-2 rounded-lg border p-4">
                  <label htmlFor="evidence-files" className="text-sm font-medium">Evidências (opcional)</label>
                  <p className="text-sm text-muted-foreground">Anexe até 5 arquivos PDF, JPEG, PNG, WebP ou TXT. Máximo de 4 MB por arquivo.</p>
                  <Input
                    id="evidence-files"
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png,.webp,.txt,application/pdf,image/jpeg,image/png,image/webp,text/plain"
                    onChange={(event) => {
                      const files = Array.from(event.target.files || [])
                      const allowedTypes = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp", "text/plain"])
                      const valid = files.filter((file) => file.size > 0 && file.size <= 4 * 1024 * 1024 && (!file.type || allowedTypes.has(file.type)))
                      if (valid.length !== files.length) {
                        toast({ title: "Alguns arquivos foram ignorados", description: "Use apenas PDF, JPEG, PNG, WebP ou TXT com até 4 MB cada.", variant: "destructive" })
                      }
                      if (valid.length > 5) {
                        toast({ title: "Limite de arquivos", description: "Você pode anexar até 5 arquivos por reclamação.", variant: "destructive" })
                      }
                      setSelectedFiles(valid.slice(0, 5))
                    }}
                  />
                  {selectedFiles.length > 0 && (
                    <ul className="space-y-1 text-xs text-muted-foreground">
                      {selectedFiles.map((file) => (
                        <li key={file.name + "-" + file.lastModified}>{file.name} · {(file.size / 1024 / 1024).toFixed(2)} MB</li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : sessionStatus === "authenticated" ? (
                <p className="text-sm text-muted-foreground">Somente o apostador titular pode anexar evidências. Entre com uma conta de apostador para enviar documentos.</p>
              ) : (
                <p className="text-sm text-muted-foreground">Para anexar evidências privadas, entre na sua conta de apostador antes de registrar a reclamação.</p>
              )}

            </CardContent>

            <CardFooter className="flex justify-between">
              <Button type="button" variant="outline" onClick={handleVoltar}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Enviando..." : "Enviar Reclamação"}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      <Dialog open={showConfirmation} onOpenChange={setShowConfirmation}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reclamação Enviada</DialogTitle>
            <DialogDescription>{attachmentUploadSummary || "Sua solicitação foi registrada e será encaminhada para análise."}</DialogDescription>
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
