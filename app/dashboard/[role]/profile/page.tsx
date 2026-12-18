"use client"

import { useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/dashboard-layout"
import { ProfileForm } from "@/components/profile-form"
import { PasswordChangeForm } from "@/components/password-change-form"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export default function ProfilePage() {
  const { data: session, status, update } = useSession()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const userRole = session?.user?.role?.toLowerCase() || "bettor"

  // Redirecionar se não estiver autenticado
  if (status === "unauthenticated") {
    router.replace("/login")
    return null
  }

  if (status === "loading" || !session) {
    return (
      <DashboardLayout userType={userRole as "bettor" | "operator" | "admin"}>
        <div className="space-y-6">
          <h1 className="text-2xl font-bold">Meu Perfil</h1>
          <Card>
            <CardHeader>
              <CardTitle>
                <Skeleton className="h-8 w-1/3" />
              </CardTitle>
              <CardDescription>
                <Skeleton className="h-4 w-1/2" />
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-2/3 mx-auto" />
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout userType={userRole as "bettor" | "operator" | "admin"}>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Meu Perfil</h1>

        <Tabs defaultValue="info" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="info">Informações Pessoais</TabsTrigger>
            <TabsTrigger value="security">Segurança</TabsTrigger>
          </TabsList>

          <TabsContent value="info">
            <Card>
              <CardHeader>
                <CardTitle>Informações Pessoais</CardTitle>
                <CardDescription>Visualize e atualize suas informações pessoais</CardDescription>
              </CardHeader>
              <CardContent>
                <ProfileForm
                  user={session.user}
                  onSuccess={() => {
                    // Atualizar a sessão após alterações
                    update()
                  }}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="security">
            <Card>
              <CardHeader>
                <CardTitle>Alterar Senha</CardTitle>
                <CardDescription>Atualize sua senha para manter sua conta segura</CardDescription>
              </CardHeader>
              <CardContent>
                <PasswordChangeForm userId={session.user.id} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
