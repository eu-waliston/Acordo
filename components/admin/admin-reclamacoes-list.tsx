"use client"

import { useCallback, useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { toast } from "@/hooks/use-toast"
import { Loader2, RefreshCw, CheckCircle2, Archive, Trash2 } from "lucide-react"

type ComplaintDetails = {
  nome?: string
  email?: string
  cpf?: string | null
  titulo?: string
  caseNumber?: string | null
  cidade?: string
  estado?: string
  descricao?: string
  bookmaker?: string
  tipo?: string
  notas?: string
}

type Complaint = {
  id: string
  numeroReclamacao: string | null
  status: string
  createdAt: string
  detalhes: ComplaintDetails | null
}

type Props = { editable?: boolean }

export function AdminReclamacoesList({ editable = true }: Props) {
  const [items, setItems] = useState<Complaint[]>([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/admin/reclamacoes", { cache: "no-store" })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.message || "Falha ao carregar reclamações.")
      setItems(payload.reclamacoes ?? [])
    } catch (error) {
      toast({
        title: "Erro ao carregar reclamações",
        description: error instanceof Error ? error.message : "Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void load() }, [load])

  const updateStatus = async (id: string, status: string) => {
    setBusyId(id)
    try {
      const response = await fetch(`/api/admin/reclamacoes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.message || "Falha ao atualizar reclamação.")
      setItems((current) => current.map((item) => item.id === id ? { ...item, status } : item))
      toast({ title: "Status atualizado", description: `A reclamação agora está: ${status}.` })
    } catch (error) {
      toast({
        title: "Não foi possível atualizar",
        description: error instanceof Error ? error.message : "Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setBusyId(null)
    }
  }

  const remove = async (id: string) => {
    if (!window.confirm("Excluir permanentemente esta reclamação?")) return
    setBusyId(id)
    try {
      const response = await fetch(`/api/admin/reclamacoes/${id}`, { method: "DELETE" })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.message || "Falha ao excluir reclamação.")
      setItems((current) => current.filter((item) => item.id !== id))
      toast({ title: "Reclamação excluída" })
    } catch (error) {
      toast({
        title: "Não foi possível excluir",
        description: error instanceof Error ? error.message : "Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setBusyId(null)
    }
  }

  const pending = items.filter((item) => item.status.toLowerCase() === "em andamento").length
  const resolved = items.filter((item) => item.status.toLowerCase() === "resolvida").length

  if (loading) {
    return <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin" /></div>
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-3 text-sm">
          <span className="rounded-md bg-muted px-3 py-2">Total: <strong>{items.length}</strong></span>
          <span className="rounded-md bg-muted px-3 py-2">Em andamento: <strong>{pending}</strong></span>
          <span className="rounded-md bg-muted px-3 py-2">Resolvidas: <strong>{resolved}</strong></span>
        </div>
        <Button variant="outline" size="sm" onClick={() => void load()}>
          <RefreshCw className="mr-2 h-4 w-4" /> Atualizar
        </Button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed py-12 text-center text-muted-foreground">
          Nenhuma reclamação registrada até o momento.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => {
            const details = item.detalhes ?? {}
            const busy = busyId === item.id
            return (
              <Card key={item.id}>
                <CardContent className="space-y-3 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-mono text-muted-foreground">{item.numeroReclamacao ?? item.id}</span>
                    <Badge variant={item.status.toLowerCase() === "resolvida" ? "default" : "secondary"}>{item.status}</Badge>
                  </div>
                  <div>
                    <h3 className="font-semibold">{details.titulo || "Reclamação sem título"}</h3>
                    <p className="text-sm text-muted-foreground">{details.nome || "Nome não informado"} · {details.email || "E-mail não informado"}</p>
                  </div>
                  <dl className="grid grid-cols-2 gap-2 text-sm">
                    <div><dt className="text-muted-foreground">Casa de apostas</dt><dd>{details.bookmaker || "Não informada"}</dd></div>
                    <div><dt className="text-muted-foreground">Tipo</dt><dd>{details.tipo || "Não informado"}</dd></div>
                    <div><dt className="text-muted-foreground">Localidade</dt><dd>{[details.cidade, details.estado].filter(Boolean).join(" / ") || "Não informada"}</dd></div>
                    <div><dt className="text-muted-foreground">Registro</dt><dd>{new Date(item.createdAt).toLocaleString("pt-BR")}</dd></div>
                  </dl>
                  {details.descricao && <p className="whitespace-pre-wrap rounded-md bg-muted p-3 text-sm">{details.descricao}</p>}
                  {editable && (
                    <div className="flex flex-wrap gap-2 border-t pt-3">
                      <Button size="sm" disabled={busy || item.status === "Resolvida"} onClick={() => void updateStatus(item.id, "Resolvida")}>
                        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-1 h-4 w-4" />} Resolver
                      </Button>
                      <Button size="sm" variant="outline" disabled={busy || item.status === "Arquivada"} onClick={() => void updateStatus(item.id, "Arquivada")}>
                        <Archive className="mr-1 h-4 w-4" /> Arquivar
                      </Button>
                      <Button size="sm" variant="destructive" disabled={busy} onClick={() => void remove(item.id)}>
                        <Trash2 className="mr-1 h-4 w-4" /> Excluir
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
