"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/hooks/use-toast"
import { Loader2, Edit, Trash2, Plus } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { AdminReclamacoesForm } from "@/components/admin/admin-reclamacoes-form"

interface Reclamacao {
  id: string
  numeroReclamacao: string
  orgao: string
  status: string
  valorEstimado: number
  valorAutorizado: number | null
  operador: {
    id: string
    companyName: string
    email: string
  } | null
  createdAt: string
  updatedAt: string
}

export default function AdminReclamacoesPage() {
  const [reclamacoes, setReclamacoes] = useState<Reclamacao[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const fetchReclamacoes = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/admin/reclamacoes")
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

  useEffect(() => {
    fetchReclamacoes()
  }, [])

  const handleDeleteReclamacao = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir esta reclamação?")) {
      return
    }

    try {
      const response = await fetch(`/api/admin/reclamacoes/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        toast({
          title: "Reclamação excluída",
          description: "A reclamação foi excluída com sucesso.",
        })
        fetchReclamacoes()
      } else {
        const data = await response.json()
        toast({
          title: "Erro ao excluir reclamação",
          description: data.message || "Ocorreu um erro ao excluir a reclamação.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Erro ao excluir reclamação:", error)
      toast({
        title: "Erro ao excluir reclamação",
        description: "Ocorreu um erro ao excluir a reclamação. Tente novamente.",
        variant: "destructive",
      })
    }
  }

  const formatCurrency = (value: number | null) => {
    if (value === null) return "Não definido"
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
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
        <h1 className="text-3xl font-bold">Gerenciamento de Reclamações</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nova Reclamação
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Adicionar Nova Reclamação</DialogTitle>
            </DialogHeader>
            <AdminReclamacoesForm
              onSuccess={() => {
                setIsDialogOpen(false)
                fetchReclamacoes()
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Reclamações</CardTitle>
          <CardDescription>Gerencie as reclamações vinculadas aos operadores</CardDescription>
        </CardHeader>
        <CardContent>
          {reclamacoes.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Nenhuma reclamação encontrada.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Número</TableHead>
                    <TableHead>Órgão</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Operador</TableHead>
                    <TableHead>Valor Estimado</TableHead>
                    <TableHead>Valor Autorizado</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reclamacoes.map((reclamacao) => (
                    <TableRow key={reclamacao.id}>
                      <TableCell>{reclamacao.numeroReclamacao}</TableCell>
                      <TableCell>{reclamacao.orgao}</TableCell>
                      <TableCell>{getStatusBadge(reclamacao.status)}</TableCell>
                      <TableCell>
                        {reclamacao.operador ? (
                          <span title={reclamacao.operador.email}>{reclamacao.operador.companyName}</span>
                        ) : (
                          "Não vinculado"
                        )}
                      </TableCell>
                      <TableCell>{formatCurrency(reclamacao.valorEstimado)}</TableCell>
                      <TableCell>{formatCurrency(reclamacao.valorAutorizado)}</TableCell>
                      <TableCell>{formatDate(reclamacao.createdAt)}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => handleDeleteReclamacao(reclamacao.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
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
