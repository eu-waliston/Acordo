"use client"

import { useEffect, useState } from "react"
import { useSession, signOut } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { LogOut, FilePlus2, UserRound, Loader2 } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { EvidencePanel } from "@/components/evidence-panel"

type Complaint = {
  id: string
  numeroReclamacao: string | null
  status: string
  createdAt: string
  detalhes: {
    titulo?: string
    bookmaker?: string
    tipo?: string
  } | null
}

export default function BettorDashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [loadingComplaints, setLoadingComplaints] = useState(true)

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login?role=bettor")
    if (status === "authenticated" && session?.user.role !== "BETTOR") router.replace("/dashboard")
  }, [status, session, router])

  useEffect(() => {
    if (status !== "authenticated" || !session || session.user.role !== "BETTOR") return
    let active = true

    fetch("/api/user/reclamacoes", { cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json()
        if (!response.ok) throw new Error(payload.message || "Falha ao carregar reclamações.")
        return payload.reclamacoes as Complaint[]
      })
      .then((items) => { if (active) setComplaints(items) })
      .catch((error) => {
        if (active) toast({ title: "Erro ao carregar reclamações", description: error instanceof Error ? error.message : "Tente novamente.", variant: "destructive" })
      })
      .finally(() => { if (active) setLoadingComplaints(false) })

    return () => { active = false }
  }, [status, session])

  if (status !== "authenticated" || session.user.role !== "BETTOR") {
    return <div className="flex min-h-screen items-center justify-center">Carregando painel...</div>
  }

  return (
    <main className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="container mx-auto flex items-center justify-between gap-4 px-4 py-4">
          <div><h1 className="text-xl font-bold">Área do apostador</h1><p className="text-sm text-muted-foreground">{session.user.name || session.user.email}</p></div>
          <Button variant="outline" onClick={() => signOut({ callbackUrl: "/login?role=bettor" })}><LogOut className="mr-2 h-4 w-4" /> Sair</Button>
        </div>
      </header>
      <div className="container mx-auto space-y-6 px-4 py-8">
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader><FilePlus2 className="mb-2 h-8 w-8 text-primary" /><CardTitle>Registrar reclamação</CardTitle><CardDescription>Descreva o problema e envie sua solicitação para análise.</CardDescription></CardHeader>
            <CardContent><Button asChild className="w-full"><Link href="/registrar-disputa/apostador">Nova reclamação</Link></Button></CardContent>
          </Card>
          <Card>
            <CardHeader><UserRound className="mb-2 h-8 w-8 text-primary" /><CardTitle>Meu perfil</CardTitle><CardDescription>Consulte e atualize suas informações de cadastro.</CardDescription></CardHeader>
            <CardContent><Button asChild variant="outline" className="w-full"><Link href="/dashboard/bettor/profile">Acessar perfil</Link></Button></CardContent>
          </Card>
        </div>

        <section className="space-y-4">
          <div><h2 className="text-2xl font-semibold">Minhas reclamações</h2><p className="text-sm text-muted-foreground">Acompanhe as solicitações enviadas enquanto estava conectado à sua conta.</p></div>
          {loadingComplaints ? <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" /></div> :
            complaints.length === 0 ? <Card><CardContent className="py-10 text-center text-muted-foreground">Você ainda não possui reclamações vinculadas à sua conta.</CardContent></Card> :
            <div className="grid gap-4 md:grid-cols-2">
              {complaints.map((complaint) => (
                <Card key={complaint.id}>
                  <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-2"><CardTitle className="text-base">{complaint.detalhes?.titulo || "Reclamação"}</CardTitle><Badge variant={complaint.status === "Resolvida" ? "default" : "secondary"}>{complaint.status}</Badge></div>
                    <CardDescription>{complaint.numeroReclamacao || complaint.id} · {new Date(complaint.createdAt).toLocaleString("pt-BR")}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-1 text-sm">
                    <p><strong>Casa de apostas:</strong> {complaint.detalhes?.bookmaker || "Não informada"}</p>
                    <p><strong>Tipo:</strong> {complaint.detalhes?.tipo || "Não informado"}</p>
                    <EvidencePanel complaintId={complaint.id} currentUserId={session.user.id} />
                  </CardContent>
                </Card>
              ))}
            </div>}
        </section>
      </div>
    </main>
  )
}
