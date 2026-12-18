"use client"

import { useCallback, useEffect, useState } from "react"
import { signOut, useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { LogOut, Loader2, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { toast } from "@/hooks/use-toast"
import { EvidencePanel } from "@/components/evidence-panel"

type Complaint = {
  id: string
  numeroReclamacao: string | null
  status: string
  valorAutorizado: number | null
  createdAt: string
  detalhes: {
    nome?: string
    titulo?: string
    descricao?: string
    bookmaker?: string
    tipo?: string
    cidade?: string
    estado?: string
  } | null
}

export default function OperadorDashboardPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [items, setItems] = useState<Complaint[]>([])
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [values, setValues] = useState<Record<string, string>>({})

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/operador/login")
    if (status === "authenticated" && session?.user.role !== "OPERATOR") router.replace("/")
  }, [status, session, router])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/operador/reclamacoes", { cache: "no-store" })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.message || "Não foi possível carregar as reclamações.")
      const complaints: Complaint[] = payload.reclamacoes ?? []
      setItems(complaints)
      setValues(Object.fromEntries(complaints.map((item) => [item.id, item.valorAutorizado == null ? "" : String(item.valorAutorizado)])))
    } catch (error) {
      toast({ title: "Erro ao carregar dados", description: error instanceof Error ? error.message : "Tente novamente.", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (status === "authenticated" && session.user.role === "OPERATOR") void load()
  }, [status, session, load])

  const saveValue = async (item: Complaint) => {
    const value = Number(values[item.id])
    if (!Number.isFinite(value) || value < 0) {
      toast({ title: "Valor inválido", description: "Informe um valor igual ou maior que zero.", variant: "destructive" })
      return
    }

    setSavingId(item.id)
    try {
      const response = await fetch(`/api/operador/reclamacoes/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ valorAutorizado: value }),
      })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.message || "Não foi possível salvar o valor.")
      setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, valorAutorizado: value } : entry))
      toast({ title: "Valor atualizado" })
    } catch (error) {
      toast({ title: "Falha ao salvar", description: error instanceof Error ? error.message : "Tente novamente.", variant: "destructive" })
    } finally {
      setSavingId(null)
    }
  }

  if (status === "loading" || status === "unauthenticated" || session?.user.role !== "OPERATOR") {
    return <div className="flex min-h-screen items-center justify-center">Carregando painel...</div>
  }

  return (
    <main className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="container mx-auto flex flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div><h1 className="text-xl font-bold">Painel do operador</h1><p className="text-sm text-muted-foreground">{session.user.name || session.user.email}</p></div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => void load()} disabled={loading}><RefreshCw className="mr-2 h-4 w-4" /> Atualizar</Button>
            <Button size="sm" variant="outline" onClick={() => signOut({ callbackUrl: "/operador/login" })}><LogOut className="mr-2 h-4 w-4" /> Sair</Button>
          </div>
        </div>
      </header>
      <div className="container mx-auto space-y-5 px-4 py-8">
        <div><h2 className="text-2xl font-semibold">Reclamações vinculadas</h2><p className="text-sm text-muted-foreground">Acompanhe os casos associados à sua empresa e atualize os valores de acordo.</p></div>
        {loading ? <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin" /></div> :
          items.length === 0 ? <Card><CardContent className="py-12 text-center text-muted-foreground">Nenhuma reclamação vinculada à sua empresa.</CardContent></Card> :
          <div className="grid gap-4 md:grid-cols-2">
            {items.map((item) => (
              <Card key={item.id}>
                <CardHeader><div className="flex items-center justify-between gap-2"><CardTitle className="text-base">{item.detalhes?.titulo || item.numeroReclamacao || "Reclamação"}</CardTitle><span className="rounded-full bg-muted px-3 py-1 text-xs">{item.status}</span></div><CardDescription>{item.numeroReclamacao || item.id} · {new Date(item.createdAt).toLocaleDateString("pt-BR")}</CardDescription></CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm"><strong>Reclamante:</strong> {item.detalhes?.nome || "Não informado"}</p>
                  <p className="text-sm"><strong>Tipo:</strong> {item.detalhes?.tipo || "Não informado"}</p>
                  <p className="text-sm"><strong>Descrição:</strong> {item.detalhes?.descricao || "Sem descrição."}</p>
                  <EvidencePanel complaintId={item.id} currentUserId={session.user.id} />
                  <div className="flex items-end gap-2"><label className="flex-1 space-y-1 text-sm"><span>Valor autorizado (R$)</span><Input type="number" min="0" step="0.01" value={values[item.id] ?? ""} onChange={(event) => setValues((current) => ({ ...current, [item.id]: event.target.value }))} /></label><Button onClick={() => void saveValue(item)} disabled={savingId === item.id}>{savingId === item.id ? <Loader2 className="h-4 w-4 animate-spin" /> : "Salvar"}</Button></div>
                </CardContent>
              </Card>
            ))}
          </div>}
      </div>
    </main>
  )
}
