"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { toast } from "@/hooks/use-toast"
import { Loader2, Shield } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

const loginSchema = z.object({
  username: z.string().min(1, "Nome de usuário é obrigatório"),
  password: z.string().min(1, "Senha é obrigatória"),
})

// Lista de usuários administrativos
const adminUsers = [
  { username: "Mmunhoz", password: "Criminal14@2025" },
  { username: "Bernabrilho", password: "Athletico2025" },
]

export default function AdminLoginPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  })

  const onSubmit = async (values: z.infer<typeof loginSchema>) => {
    setIsLoading(true)

    try {
      // Verificar se as credenciais correspondem a algum usuário administrativo
      const user = adminUsers.find((user) => user.username === values.username && user.password === values.password)

      if (user) {
        // Armazenar informação de login no localStorage
        localStorage.setItem("adminLoggedIn", "true")
        localStorage.setItem("adminUsername", user.username)
        localStorage.setItem("adminLoginTime", new Date().toISOString())

        toast({
          title: "Login bem-sucedido",
          description: `Bem-vindo ao painel de administração, ${user.username}.`,
        })

        // Usar window.location para forçar um redirecionamento completo
        window.location.href = "/admin/dashboard"
      } else {
        toast({
          title: "Credenciais inválidas",
          description: "Nome de usuário ou senha incorretos.",
          variant: "destructive",
        })
        setIsLoading(false)
      }
    } catch (error) {
      console.error("Erro ao fazer login:", error)
      toast({
        title: "Erro ao fazer login",
        description: "Ocorreu um erro ao tentar fazer login. Tente novamente.",
        variant: "destructive",
      })
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex justify-center mb-4">
            <Link href="/">
              <Image
                src="/images/conciliabets-logo.png"
                alt="ConciliaBets Logo"
                width={150}
                height={50}
                className="h-auto"
              />
            </Link>
          </div>
          <CardTitle className="text-2xl text-center flex items-center justify-center">
            <Shield className="mr-2 h-6 w-6 text-primary" />
            Área Administrativa
          </CardTitle>
          <CardDescription className="text-center">
            Entre com suas credenciais para acessar o painel de administração
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome de Usuário</FormLabel>
                    <FormControl>
                      <Input placeholder="Seu nome de usuário" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Senha</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="Sua senha" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Entrando...
                  </>
                ) : (
                  "Entrar"
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
        <CardFooter className="flex justify-center">
          <p className="text-sm text-muted-foreground">Painel exclusivo para administradores do ConciliaBets</p>
        </CardFooter>
      </Card>
    </div>
  )
}
