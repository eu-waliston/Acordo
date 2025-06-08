"use client"

import { useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/dashboard-layout"
import { UsersList } from "@/components/admin/users-list"
import { UserSearch } from "@/components/admin/user-search"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function AdminUsersPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [userRole, setUserRole] = useState<string | null>(null)
  const [userStatus, setUserStatus] = useState<string | null>(null)

  if (status === "loading") {
    return (
      <DashboardLayout userType="admin">
        <div className="space-y-6">
          <h1 className="text-2xl font-bold">Gerenciamento de Usuários</h1>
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

  const handleFilterChange = (role: string | null, status: string | null) => {
    setUserRole(role)
    setUserStatus(status)
  }

  return (
    <DashboardLayout userType="admin">
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Gerenciamento de Usuários</h1>

        <UserSearch onSearch={handleSearch} onFilterChange={handleFilterChange} />

        <Tabs defaultValue="all" className="space-y-4">
          <TabsList>
            <TabsTrigger value="all">Todos os Usuários</TabsTrigger>
            <TabsTrigger value="bettors">Apostadores</TabsTrigger>
            <TabsTrigger value="operators">Operadores</TabsTrigger>
            <TabsTrigger value="admins">Administradores</TabsTrigger>
          </TabsList>
          <TabsContent value="all">
            <Card>
              <CardHeader>
                <CardTitle>Todos os Usuários</CardTitle>
                <CardDescription>Lista completa de todos os usuários registrados no sistema</CardDescription>
              </CardHeader>
              <CardContent>
                <UsersList searchQuery={searchQuery} roleFilter={userRole} statusFilter={userStatus} />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="bettors">
            <Card>
              <CardHeader>
                <CardTitle>Apostadores</CardTitle>
                <CardDescription>Lista de todos os apostadores registrados no sistema</CardDescription>
              </CardHeader>
              <CardContent>
                <UsersList searchQuery={searchQuery} roleFilter="BETTOR" statusFilter={userStatus} />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="operators">
            <Card>
              <CardHeader>
                <CardTitle>Operadores</CardTitle>
                <CardDescription>Lista de todos os operadores registrados no sistema</CardDescription>
              </CardHeader>
              <CardContent>
                <UsersList searchQuery={searchQuery} roleFilter="OPERATOR" statusFilter={userStatus} />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="admins">
            <Card>
              <CardHeader>
                <CardTitle>Administradores</CardTitle>
                <CardDescription>Lista de todos os administradores registrados no sistema</CardDescription>
              </CardHeader>
              <CardContent>
                <UsersList searchQuery={searchQuery} roleFilter="ADMIN" statusFilter={userStatus} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
