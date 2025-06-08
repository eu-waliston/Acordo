"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/dashboard-layout"
import { AdminStats } from "@/components/admin/admin-stats"
import { RecentDisputes } from "@/components/admin/recent-disputes"
import { RecentUsers } from "@/components/admin/recent-users"
import { SystemStatus } from "@/components/admin/system-status"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Skeleton } from "@/components/ui/skeleton"

export default function AdminDashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Verificar se o usuário é um administrador
    if (status === "authenticated") {
      if (session?.user?.role !== "ADMIN") {
        router.push("/dashboard")
      } else {
        setIsLoading(false)
      }
    } else if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [session, status, router])

  if (status === "loading" || isLoading) {
    return (
      <DashboardLayout userType="admin">
        <div className="space-y-6">
          <h1 className="text-2xl font-bold">Painel de Administração</h1>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}>
                <CardHeader className="pb-2">
                  <Skeleton className="h-4 w-24" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-16" />
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <Skeleton className="h-5 w-40" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-[200px] w-full" />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <Skeleton className="h-5 w-40" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-[200px] w-full" />
              </CardContent>
            </Card>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout userType="admin">
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Painel de Administração</h1>

        <AdminStats />

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="disputes">Disputas Recentes</TabsTrigger>
            <TabsTrigger value="users">Usuários Recentes</TabsTrigger>
            <TabsTrigger value="system">Status do Sistema</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Card className="col-span-2">
                <CardHeader>
                  <CardTitle>Disputas Recentes</CardTitle>
                  <CardDescription>Últimas 5 disputas registradas no sistema</CardDescription>
                </CardHeader>
                <CardContent>
                  <RecentDisputes limit={5} />
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Usuários Recentes</CardTitle>
                  <CardDescription>Últimos 5 usuários registrados</CardDescription>
                </CardHeader>
                <CardContent>
                  <RecentUsers limit={5} />
                </CardContent>
              </Card>
            </div>
            <Card>
              <CardHeader>
                <CardTitle>Status do Sistema</CardTitle>
                <CardDescription>Visão geral do status atual do sistema</CardDescription>
              </CardHeader>
              <CardContent>
                <SystemStatus />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="disputes" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Disputas Recentes</CardTitle>
                <CardDescription>Todas as disputas recentes registradas no sistema</CardDescription>
              </CardHeader>
              <CardContent>
                <RecentDisputes limit={10} />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="users" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Usuários Recentes</CardTitle>
                <CardDescription>Todos os usuários recentes registrados no sistema</CardDescription>
              </CardHeader>
              <CardContent>
                <RecentUsers limit={10} />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="system" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Status do Sistema</CardTitle>
                <CardDescription>Informações detalhadas sobre o status do sistema</CardDescription>
              </CardHeader>
              <CardContent>
                <SystemStatus detailed />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
