// "use client"

// import { useEffect, useState } from "react"
// import { useRouter } from "next/navigation"
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
// import { Button } from "@/components/ui/button"
// import { AdminReclamacoesList } from "@/components/admin/admin-reclamacoes-list"
// import { LogOut, User, Users } from "lucide-react"
// import Image from "next/image"
// import Link from "next/link"

// export default function AdminDashboardPage() {
//   const router = useRouter()
//   const [isLoading, setIsLoading] = useState(true)
//   const [adminUsername, setAdminUsername] = useState<string>("Administrador")
//   const [loginTime, setLoginTime] = useState<string>("")

//   useEffect(() => {
//     // Verificar se o admin está logado
//     const adminLoggedIn = localStorage.getItem("adminLoggedIn")
//     const username = localStorage.getItem("adminUsername")
//     const time = localStorage.getItem("adminLoginTime")

//     if (!adminLoggedIn || adminLoggedIn !== "true") {
//       router.push("/admin/login")
//     } else {
//       if (username) {
//         setAdminUsername(username)
//       }
//       if (time) {
//         setLoginTime(time)
//       }
//       setIsLoading(false)
//     }
//   }, [router])

//   const handleLogout = () => {
//     localStorage.removeItem("adminLoggedIn")
//     localStorage.removeItem("adminUsername")
//     localStorage.removeItem("adminLoginTime")
//     router.push("/admin/login")
//   }

//   const formatDate = (dateString: string) => {
//     try {
//       const date = new Date(dateString)
//       return date.toLocaleDateString("pt-BR", {
//         day: "2-digit",
//         month: "2-digit",
//         year: "numeric",
//         hour: "2-digit",
//         minute: "2-digit",
//       })
//     } catch (error) {
//       return "Data desconhecida"
//     }
//   }

//   if (isLoading) {
//     return (
//       <div className="flex min-h-screen items-center justify-center">
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
//           <p className="mt-4 text-muted-foreground">Carregando...</p>
//         </div>
//       </div>
//     )
//   }

//   return (
//     <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
//       {/* Header */}
//       <header className="bg-white dark:bg-gray-800 shadow-sm">
//         <div className="container mx-auto px-4 py-3 flex justify-between items-center">
//           <div className="flex items-center">
//             <Link href="/">
//               <Image
//                 src="/images/conciliabets-logo.png"
//                 alt="ConciliaBets Logo"
//                 width={120}
//                 height={40}
//                 className="h-auto"
//               />
//             </Link>
//             <div className="ml-4 pl-4 border-l">
//               <h1 className="text-lg font-semibold">Painel Administrativo</h1>
//             </div>
//           </div>
//           <div className="flex items-center">
//             <div className="mr-4 text-right flex items-center">
//               <User className="h-4 w-4 mr-2 text-muted-foreground" />
//               <div>
//                 <p className="text-sm font-medium">{adminUsername}</p>
//                 {loginTime && <p className="text-xs text-muted-foreground">Logado desde {formatDate(loginTime)}</p>}
//               </div>
//             </div>
//             <Button variant="outline" size="sm" onClick={handleLogout}>
//               <LogOut className="h-4 w-4 mr-2" />
//               Sair
//             </Button>
//           </div>
//         </div>
//       </header>

//       {/* Main Content */}
//       <div className="container mx-auto px-4 py-6">
//         <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
//           <Card>
//             <CardHeader className="pb-2">
//               <CardTitle>Reclamações</CardTitle>
//               <CardDescription>Gerenciar reclamações</CardDescription>
//             </CardHeader>
//             <CardContent>
//               <Link href="/admin/dashboard">
//                 <Button className="w-full">Acessar Reclamações</Button>
//               </Link>
//             </CardContent>
//           </Card>

//           <Card>
//             <CardHeader className="pb-2">
//               <CardTitle>Operadores</CardTitle>
//               <CardDescription>Gerenciar operadores e suas reclamações</CardDescription>
//             </CardHeader>
//             <CardContent>
//               <Link href="/admin/operadores">
//                 <Button className="w-full">
//                   <Users className="h-4 w-4 mr-2" />
//                   Acessar Operadores
//                 </Button>
//               </Link>
//             </CardContent>
//           </Card>

//           <Card>
//             <CardHeader className="pb-2">
//               <CardTitle>Estatísticas</CardTitle>
//               <CardDescription>Visualizar estatísticas do sistema</CardDescription>
//             </CardHeader>
//             <CardContent>
//               <Button className="w-full" disabled>
//                 Em breve
//               </Button>
//             </CardContent>
//           </Card>
//         </div>

//         <Tabs defaultValue="reclamacoes" className="space-y-6">
//           <TabsList>
//             <TabsTrigger value="reclamacoes">Reclamações</TabsTrigger>
//             <TabsTrigger value="estatisticas">Estatísticas</TabsTrigger>
//           </TabsList>

//           <TabsContent value="reclamacoes">
//             <Card>
//               <CardHeader>
//                 <CardTitle>Reclamações Registradas</CardTitle>
//                 <CardDescription>Lista de todas as reclamações enviadas pelos usuários</CardDescription>
//               </CardHeader>
//               <CardContent>
//                 <AdminReclamacoesList />
//               </CardContent>
//             </Card>
//           </TabsContent>

//           <TabsContent value="estatisticas">
//             <Card>
//               <CardHeader>
//                 <CardTitle>Estatísticas</CardTitle>
//                 <CardDescription>Visão geral das reclamações e atividades</CardDescription>
//               </CardHeader>
//               <CardContent>
//                 <p className="text-muted-foreground">Estatísticas serão implementadas em breve.</p>
//               </CardContent>
//             </Card>
//           </TabsContent>
//         </Tabs>
//       </div>
//     </div>
//   )
// }

"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { LogOut, User, Users, FileDown, Plus } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { AdminReclamacoesList } from "@/components/admin/admin-reclamacoes-list"

export default function AdminDashboardPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [adminUsername, setAdminUsername] = useState<string>("Administrador")
  const [loginTime, setLoginTime] = useState<string>("")

  useEffect(() => {
    const adminLoggedIn = localStorage.getItem("adminLoggedIn")
    const username = localStorage.getItem("adminUsername")
    const time = localStorage.getItem("adminLoginTime")

    if (!adminLoggedIn || adminLoggedIn !== "true") {
      router.push("/admin/login")
    } else {
      if (username) setAdminUsername(username)
      if (time) setLoginTime(time)
      setIsLoading(false)
    }
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("adminLoggedIn")
    localStorage.removeItem("adminUsername")
    localStorage.removeItem("adminLoginTime")
    router.push("/admin/login")
  }

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    } catch {
      return "Data desconhecida"
    }
  }

  const handleExportCSV = () => {
    // Aqui você pode substituir por sua lógica de exportação real
    alert("Exportação CSV iniciada!")
  }

  const handleNovaMediacao = () => {
    // Lógica para criar nova mediação e disparar e-mail
    alert("Nova mediação registrada e e-mail enviado.")
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Carregando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center">
            <Link href="/">
              <Image
                src="/images/conciliabets-logo.png"
                alt="ConciliaBets Logo"
                width={120}
                height={40}
                className="h-auto"
              />
            </Link>
            <div className="ml-4 pl-4 border-l">
              <h1 className="text-lg font-semibold">Painel Administrativo</h1>
            </div>
          </div>
          <div className="flex items-center">
            <div className="mr-4 text-right flex items-center">
              <User className="h-4 w-4 mr-2 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">{adminUsername}</p>
                {loginTime && <p className="text-xs text-muted-foreground">Logado desde {formatDate(loginTime)}</p>}
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Reclamações</CardTitle>
              <CardDescription>Gerenciar reclamações</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/admin/dashboard">
                <Button className="w-full">Acessar Reclamações</Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Operadores</CardTitle>
              <CardDescription>Gerenciar operadores e suas reclamações</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/admin/operadores">
                <Button className="w-full">
                  <Users className="h-4 w-4 mr-2" />
                  Acessar Operadores
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Relatórios</CardTitle>
              <CardDescription>Geração e exportação de dados</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button onClick={handleExportCSV} className="w-full">
                <FileDown className="h-4 w-4 mr-2" />
                Exportar CSV
              </Button>
              <Button onClick={handleNovaMediacao} className="w-full" variant="secondary">
                <Plus className="h-4 w-4 mr-2" />
                Nova Mediação
              </Button>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="reclamacoes" className="space-y-6">
          <TabsList>
            <TabsTrigger value="reclamacoes">Reclamações</TabsTrigger>
            <TabsTrigger value="estatisticas">Estatísticas</TabsTrigger>
          </TabsList>

          <TabsContent value="reclamacoes">
            <Card>
              <CardHeader>
                <CardTitle>Reclamações Registradas</CardTitle>
                <CardDescription>Lista de todas as reclamações enviadas pelos operadores</CardDescription>
              </CardHeader>
              <CardContent>
                {/* Este componente deve permitir edição inline e bloquear campo de "valor autorizado" */}
                <AdminReclamacoesList editable />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="estatisticas">
            <Card>
              <CardHeader>
                <CardTitle>Estatísticas</CardTitle>
                <CardDescription>Visão geral das reclamações e atividades</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Estatísticas serão implementadas em breve.</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

