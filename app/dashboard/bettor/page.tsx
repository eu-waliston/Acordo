"use client"

import { useEffect } from "react"
import { useSession, signOut } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LogOut, FilePlus2, UserRound } from "lucide-react"

export default function BettorDashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login?role=bettor")
    if (status === "authenticated" && session.user.role !== "BETTOR") router.replace("/dashboard")
  }, [status, session, router])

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
      <div className="container mx-auto grid gap-4 px-4 py-8 md:grid-cols-2">
        <Card>
          <CardHeader><FilePlus2 className="mb-2 h-8 w-8 text-primary" /><CardTitle>Registrar reclamação</CardTitle><CardDescription>Descreva o problema e envie sua solicitação para análise.</CardDescription></CardHeader>
          <CardContent><Button asChild className="w-full"><Link href="/registrar-disputa/apostador">Nova reclamação</Link></Button></CardContent>
        </Card>
        <Card>
          <CardHeader><UserRound className="mb-2 h-8 w-8 text-primary" /><CardTitle>Meu perfil</CardTitle><CardDescription>Consulte e atualize suas informações de cadastro.</CardDescription></CardHeader>
          <CardContent><Button asChild variant="outline" className="w-full"><Link href="/dashboard/bettor/profile">Acessar perfil</Link></Button></CardContent>
        </Card>
      </div>
    </main>
  )
}
