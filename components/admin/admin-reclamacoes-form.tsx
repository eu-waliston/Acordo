"use client"

import { useState, useEffect } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { toast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"

interface Operador {
  id: string
  companyName: string
  email: string
}

const reclamacaoSchema = z.object({
  numeroReclamacao: z.string().min(1, "Número da reclamação é obrigatório"),
  orgao: z.string().min(1, "Órgão é obrigatório"),
  status: z.string().min(1, "Status é obrigatório"),
  valorEstimado: z.coerce.number().min(0, "Valor estimado deve ser maior ou igual a zero"),
  operadorId: z.string().min(1, "Operador é obrigatório"),
})

export function AdminReclamacoesForm({ onSuccess }: { onSuccess?: () => void }) {
  const [isLoading, setIsLoading] = useState(false)
  const [operadores, setOperadores] = useState<Operador[]>([])

  const form = useForm<z.infer<typeof reclamacaoSchema>>({
    resolver: zodResolver(reclamacaoSchema),
    defaultValues: {
      numeroReclamacao: "",
      orgao: "",
      status: "Em andamento",
      valorEstimado: 0,
      operadorId: "",
    },
  })

  useEffect(() => {
    const fetchOperadores = async () => {
      try {
        const response = await fetch("/api/admin/operadores")
        const data = await response.json()

        if (response.ok) {
          setOperadores(data.operadores)
        } else {
          toast({
            title: "Erro ao carregar operadores",
            description: data.message || "Ocorreu um erro ao carregar os operadores.",
            variant: "destructive",
          })
        }
      } catch (error) {
        console.error("Erro ao carregar operadores:", error)
        toast({
          title: "Erro ao carregar operadores",
          description: "Ocorreu um erro ao carregar os operadores. Tente novamente.",
          variant: "destructive",
        })
      }
    }

    fetchOperadores()
  }, [])

  const onSubmit = async (values: z.infer<typeof reclamacaoSchema>) => {
    setIsLoading(true)

    try {
      const response = await fetch("/api/admin/reclamacoes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: "Reclamação criada com sucesso",
          description: "A reclamação foi vinculada ao operador com sucesso.",
        })
        form.reset()
        if (onSuccess) onSuccess()
      } else {
        toast({
          title: "Erro ao criar reclamação",
          description: data.message || "Ocorreu um erro ao criar a reclamação.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Erro ao criar reclamação:", error)
      toast({
        title: "Erro ao criar reclamação",
        description: "Ocorreu um erro ao criar a reclamação. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Nova Reclamação</CardTitle>
        <CardDescription>Vincule uma nova reclamação a um operador</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="numeroReclamacao"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Número da Reclamação/Autos</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: 12345-67.2023.8.26.0100" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="orgao"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Órgão</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: PROCON-SP, TJ-SP" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Em andamento">Em andamento</SelectItem>
                      <SelectItem value="Acordo Proposto">Acordo Proposto</SelectItem>
                      <SelectItem value="Encerrado">Encerrado</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="valorEstimado"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Valor Estimado de Condenação (R$)</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" min="0" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="operadorId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Operador</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o operador" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {operadores.map((operador) => (
                        <SelectItem key={operador.id} value={operador.id}>
                          {operador.companyName} ({operador.email})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Criando...
                </>
              ) : (
                "Criar Reclamação"
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
