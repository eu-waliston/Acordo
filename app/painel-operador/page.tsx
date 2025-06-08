"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/hooks/use-toast"
import { Loader2, Save, LogOut } from "lucide-react"
import { signOut } from "next-auth/react"

interface Reclamacao {
  id: string
  numeroReclamacao: string
  orgao: string
  status: string
  valorEstimado: number
  valorAutorizado: number | null
}

export default function PainelOperadorPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [reclamacoes, setReclamacoes] = useState<Reclamacao[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState<Record<string, boolean>>({})

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login-operador")
    } else if (status === "authenticated" && session?.user?.role !== "OPERATOR") {
      toast({
        title: "Acesso negado",
        description: "Você não tem permissão para acessar esta página.",
        variant: "destructive",
      })
      router.push("/")
    } else if (status === "authenticated" && session?.user?.role === "OPERATOR") {
      fetchReclamacoes()
    }
  }, [status, session, router])

  const fetchReclamacoes = async () => {
    try {
      const response = await fetch("/api/operador/reclamacoes")
      const data = await response.json()

      if (response.ok) {
        setReclamacoes(data.reclamacoes)
      } else {
        toast({
          title: "Erro ao carregar reclamações",
          description: data.message || "Ocorreu um erro ao carregar as reclamações.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Erro ao carregar reclamações:", error)
      toast({
        title: "Erro ao carregar reclamações",
        description: "Ocorreu um erro ao carregar as reclamações. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleValorAutorizadoChange = (id: string, value: string) => {
    const numericValue = value === "" ? null : Number.parseFloat(value)

    setReclamacoes(reclamacoes.map((rec) => (rec.id === id ? { ...rec, valorAutorizado: numericValue } : rec)))
  }

  const saveValorAutorizado = async (id: string) => {
    setIsSaving({ ...isSaving, [id]: true })

    try {
      const reclamacao = reclamacoes.find((rec) => rec.id === id)

      if (!reclamacao) return

      const response = await fetch(`/api/operador/reclamacoes/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          valorAutorizado: reclamacao.valorAutorizado,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: "Valor salvo com sucesso",
          description: "O valor autorizado foi atualizado com sucesso.",
        })
      } else {
        toast({
          title: "Erro ao salvar valor",
          description: data.message || "Ocorreu um erro ao salvar o valor autorizado.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Erro ao salvar valor autorizado:", error)
      toast({
        title: "Erro ao salvar valor",
        description: "Ocorreu um erro ao salvar o valor autorizado. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsSaving({ ...isSaving, [id]: false })
    }
  }

  const handleLogout = async () => {
    await signOut({ redirect: false })
    router.push("/login-operador")
  }

  const formatCurrency = (value: number | null) => {
    if (value === null) return ""
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "em andamento":
        return <Badge variant="outline">Em andamento</Badge>
      case "encerrado":
        return <Badge variant="secondary">Encerrado</Badge>
      case "acordo proposto":
        return <Badge variant="default">Acordo Proposto</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Painel do Operador</h1>
          <p className="text-muted-foreground">Bem-vindo, {session?.user?.name || "Operador"}</p>
        </div>
        <Button variant="outline" onClick={handleLogout}>
          <LogOut className="h-4 w-4 mr-2" />
          Sair
        </Button>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Suas Reclamações</CardTitle>
          <CardDescription>Gerencie as reclamações vinculadas à sua empresa</CardDescription>
        </CardHeader>
        <CardContent>
          {reclamacoes.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Nenhuma reclamação encontrada para sua empresa.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Número da Reclamação</TableHead>
                    <TableHead>Órgão</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Valor Estimado</TableHead>
                    <TableHead>Valor Autorizado</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reclamacoes.map((reclamacao) => (
                    <TableRow key={reclamacao.id}>
                      <TableCell>{reclamacao.numeroReclamacao}</TableCell>
                      <TableCell>{reclamacao.orgao}</TableCell>
                      <TableCell>{getStatusBadge(reclamacao.status)}</TableCell>
                      <TableCell>{formatCurrency(reclamacao.valorEstimado)}</TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          value={reclamacao.valorAutorizado === null ? "" : reclamacao.valorAutorizado}
                          onChange={(e) => handleValorAutorizadoChange(reclamacao.id, e.target.value)}
                          placeholder="Valor autorizado"
                          className="max-w-[150px]"
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          onClick={() => saveValorAutorizado(reclamacao.id)}
                          disabled={isSaving[reclamacao.id]}
                        >
                          {isSaving[reclamacao.id] ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Save className="h-4 w-4 mr-1" />
                          )}
                          Salvar
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
