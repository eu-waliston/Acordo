"use client"

import { useEffect, useState } from "react"
import { signOut, useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { LogOut, Users, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AdminReclamacoesList } from "@/components/admin/admin-reclamacoes-list"

type Stats = {
  totalUsers: number
  totalComplaints: number
  pendingComplaints: number
  resolvedComplaints: number
}

export default function AdminDashboardPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [stats, setStats] = useState<Stats | null>(null)
  const [statsLoading, setStatsLoading] = useState(false)

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/admin/login")
    if (status === "authenticated" && session?.user.role !== "ADMIN") router.replace("/")
  }, [status, session, router])

  const loadStats = async () => {
    setStatsLoading(true)
    try {
      const response = await fetch("/api/admin/stats", { cache: "no-store" })
      if (response.ok) setStats(await response.json())
    } finally {
      setStatsLoading(false)
    }
  }

  useEffect(() => {
    if (status === "authenticated" && session?.user.role === "ADMIN") void loadStats()
  }, [status, session])

  if (status === "loading" || status === "unauthenticated" || session?.user.role !== "ADMIN") {
    return <div className="flex min-h-screen items-center justify-center">Carregando painel...</div>
  }

  return (
    <main className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="container mx-auto flex flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div>
            <h1 className="text-xl font-bold">Painel administrativo</h1>
            <p className="text-sm text-muted-foreground">{session.user.name || session.user.email}</p>
          </div>
          <Button variant="outline" onClick={() => signOut({ callbackUrl: "/admin/login" })}>
            <LogOut className="mr-2 h-4 w-4" /> Sair
          </Button>
        </div>
      </header>

      <div className="container mx-auto space-y-6 px-4 py-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card><CardHeader className="pb-2"><CardDescription>Usuários</CardDescription><CardTitle>{stats?.totalUsers ?? "—"}</CardTitle></CardHeader></Card>
          <Card><CardHeader className="pb-2"><CardDescription>Reclamações</CardDescription><CardTitle>{stats?.totalComplaints ?? "—"}</CardTitle></CardHeader></Card>
          <Card><CardHeader className="pb-2"><CardDescription>Pendentes</CardDescription><CardTitle>{stats?.pendingComplaints ?? "—"}</CardTitle></CardHeader></Card>
          <Card><CardHeader className="pb-2"><CardDescription>Resolvidas</CardDescription><CardTitle>{stats?.resolvedComplaints ?? "—"}</CardTitle></CardHeader></Card>
        </div>

        <Tabs defaultValue="reclamacoes" className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <TabsList><TabsTrigger value="reclamacoes">Reclamações</TabsTrigger><TabsTrigger value="visao-geral">Visão geral</TabsTrigger></TabsList>
            <Button size="sm" variant="outline" onClick={() => void loadStats()} disabled={statsLoading}>
              <RefreshCw className={`mr-2 h-4 w-4 ${statsLoading ? "animate-spin" : ""}`} /> Atualizar dados
            </Button>
          </div>
          <TabsContent value="reclamacoes">
            <Card>
              <CardHeader><CardTitle>Reclamações registradas</CardTitle><CardDescription>Solicitações armazenadas no banco de dados.</CardDescription></CardHeader>
              <CardContent><AdminReclamacoesList editable /></CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="visao-geral">
            <Card>
              <CardHeader><CardTitle>Gestão de operadores</CardTitle><CardDescription>Consulte os operadores cadastrados no sistema.</CardDescription></CardHeader>
              <CardContent><Button onClick={() => router.push("/admin/operadores")}><Users className="mr-2 h-4 w-4" /> Gerenciar operadores</Button></CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  )
}
