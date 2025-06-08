"use client"

import { useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/dashboard-layout"
import { DisputesList } from "@/components/admin/disputes-list"
import { DisputeSearch } from "@/components/admin/dispute-search"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function AdminDisputesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string | null>(null)
  const [dateFilter, setDateFilter] = useState<string | null>(null)

  if (status === "loading") {
    return (
      <DashboardLayout userType="admin">
        <div className="space-y-6">
          <h1 className="text-2xl font-bold">Gerenciamento de Disputas</h1>
          <Card>
            <CardContent className="p-6">
              <div className="h-[400px] flex items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-green-600 border-t-transparent" />
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    )
  }

  if (status === "unauthenticated" || session?.user?.role !== "ADMIN") {
    router.push("/login")
    return null
  }

  const handleSearch = (query: string) => {
    setSearchQuery(query)
  }

  const handleFilterChange = (status: string | null, date: string | null) => {
    setStatusFilter(status)
    setDateFilter(date)
  }

  return (
    <DashboardLayout userType="admin">
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Gerenciamento de Disputas</h1>

        <DisputeSearch onSearch={handleSearch} onFilterChange={handleFilterChange} />

        <Tabs defaultValue="all" className="space-y-4">
          <TabsList>
            <TabsTrigger value="all">Todas as Disputas</TabsTrigger>
            <TabsTrigger value="pending">Pendentes</TabsTrigger>
            <TabsTrigger value="in-progress">Em Andamento</TabsTrigger>
            <TabsTrigger value="resolved">Resolvidas</TabsTrigger>
            <TabsTrigger value="cancelled">Canceladas</TabsTrigger>
          </TabsList>
          <TabsContent value="all">
            <Card>
              <CardHeader>
                <CardTitle>Todas as Disputas</CardTitle>
                <CardDescription>Lista completa de todas as disputas registradas no sistema</CardDescription>
              </CardHeader>
              <CardContent>
                <DisputesList searchQuery={searchQuery} statusFilter={statusFilter} dateFilter={dateFilter} />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="pending">
            <Card>
              <CardHeader>
                <CardTitle>Disputas Pendentes</CardTitle>
                <CardDescription>Lista de disputas que ainda não foram iniciadas</CardDescription>
              </CardHeader>
              <CardContent>
                <DisputesList searchQuery={searchQuery} statusFilter="PENDING" dateFilter={dateFilter} />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="in-progress">
            <Card>
              <CardHeader>
                <CardTitle>Disputas em Andamento</CardTitle>
                <CardDescription>Lista de disputas que estão em processo de resolução</CardDescription>
              </CardHeader>
              <CardContent>
                <DisputesList searchQuery={searchQuery} statusFilter="IN_PROGRESS" dateFilter={dateFilter} />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="resolved">
            <Card>
              <CardHeader>
                <CardTitle>Disputas Resolvidas</CardTitle>
                <CardDescription>Lista de disputas que foram resolvidas</CardDescription>
              </CardHeader>
              <CardContent>
                <DisputesList searchQuery={searchQuery} statusFilter="RESOLVED" dateFilter={dateFilter} />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="cancelled">
            <Card>
              <CardHeader>
                <CardTitle>Disputas Canceladas</CardTitle>
                <CardDescription>Lista de disputas que foram canceladas</CardDescription>
              </CardHeader>
              <CardContent>
                <DisputesList searchQuery={searchQuery} statusFilter="CANCELLED" dateFilter={dateFilter} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
