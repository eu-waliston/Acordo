"use client"

import { useCallback, useEffect, useState } from "react"
import { Download, FileText, Loader2, Paperclip, RefreshCw, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "@/hooks/use-toast"

type Evidence = {
  id: string
  originalName: string
  mimeType: string
  sizeBytes: number
  createdAt: string
  retentionUntil: string | null
  uploadedById: string | null
}

type EvidencePanelProps = {
  complaintId: string
  currentUserId: string
  isAdmin?: boolean
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function EvidencePanel({ complaintId, currentUserId, isAdmin = false }: EvidencePanelProps) {
  const [items, setItems] = useState<Evidence[]>([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/reclamacoes/${complaintId}/anexos`, { cache: "no-store" })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.message || "Não foi possível carregar as evidências.")
      setItems(payload.anexos ?? [])
    } catch (error) {
      toast({
        title: "Erro ao carregar evidências",
        description: error instanceof Error ? error.message : "Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }, [complaintId])

  useEffect(() => {
    void load()
  }, [load])

  const download = async (item: Evidence) => {
    setBusyId(item.id)
    try {
      const response = await fetch(`/api/reclamacoes/${complaintId}/anexos/${item.id}`, { cache: "no-store" })
      const payload = await response.json()
      if (!response.ok || !payload.url) throw new Error(payload.message || "Não foi possível gerar o link de download.")
      window.location.assign(payload.url)
    } catch (error) {
      toast({
        title: "Falha no download",
        description: error instanceof Error ? error.message : "Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setBusyId(null)
    }
  }

  const remove = async (item: Evidence) => {
    if (!window.confirm(`Excluir permanentemente "${item.originalName}"? Essa ação não pode ser desfeita.`)) return
    setBusyId(item.id)
    try {
      const response = await fetch(`/api/reclamacoes/${complaintId}/anexos/${item.id}`, { method: "DELETE" })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.message || "Não foi possível excluir a evidência.")
      setItems((current) => current.filter((entry) => entry.id !== item.id))
      toast({ title: "Evidência excluída" })
    } catch (error) {
      toast({
        title: "Falha ao excluir evidência",
        description: error instanceof Error ? error.message : "Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <section className="mt-4 space-y-3 rounded-lg border bg-muted/20 p-3" aria-label="Evidências da reclamação">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Paperclip className="h-4 w-4" />
          Evidências ({items.length})
        </div>
        <Button type="button" size="sm" variant="ghost" onClick={() => void load()} disabled={loading}>
          <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Atualizar
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-3"><Loader2 className="h-5 w-5 animate-spin" /></div>
      ) : items.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhuma evidência anexada.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => {
            const canDelete = isAdmin || item.uploadedById === currentUserId
            const busy = busyId === item.id
            return (
              <li key={item.id} className="flex flex-col gap-2 rounded-md border bg-background p-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-start gap-2">
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0">
                    <p className="break-all text-sm font-medium">{item.originalName}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatBytes(item.sizeBytes)} · {new Date(item.createdAt).toLocaleString("pt-BR")}
                    </p>
                    {item.retentionUntil && (
                      <p className="text-xs text-muted-foreground">
                        Retenção prevista até {new Date(item.retentionUntil).toLocaleDateString("pt-BR")}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button type="button" size="sm" variant="outline" onClick={() => void download(item)} disabled={busy}>
                    {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
                    Baixar
                  </Button>
                  {canDelete && (
                    <Button type="button" size="sm" variant="destructive" onClick={() => void remove(item)} disabled={busy}>
                      <Trash2 className="mr-2 h-4 w-4" />
                      Excluir
                    </Button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
      <p className="text-xs text-muted-foreground">Os links de download são temporários e expiram após 60 segundos.</p>
    </section>
  )
}
