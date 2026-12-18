"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter, useSearchParams } from "next/navigation"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { toast } from "@/hooks/use-toast"
import { Loader2, Shield } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

const loginSchema = z.object({
  email: z.string().email("Informe um e-mail válido."),
  password: z.string().min(1, "A senha é obrigatória."),
})

type LoginValues = z.infer<typeof loginSchema>

export default function AdminLoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isLoading, setIsLoading] = useState(false)

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  })

  const onSubmit = async (values: LoginValues) => {
    setIsLoading(true)
    const result = await signIn("credentials", {
      email: values.email,
      password: values.password,
      role: "ADMIN",
      redirect: false,
    })

    setIsLoading(false)

    if (!result || result.error) {
      toast({
        title: "Não foi possível entrar",
        description: "Verifique suas credenciais ou entre em contato com o administrador do sistema.",
        variant: "destructive",
      })
      return
    }

    const callbackUrl = searchParams.get("callbackUrl")
    router.replace(callbackUrl?.startsWith("/") && !callbackUrl.startsWith("//") ? callbackUrl : "/admin/dashboard")
    router.refresh()
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-3">
          <div className="flex justify-center">
            <Link href="/">
              <Image src="/images/conciliabets-logo.png" alt="ConciliaBets" width={150} height={50} className="h-auto" />
            </Link>
          </div>
          <CardTitle className="flex items-center justify-center text-2xl">
            <Shield className="mr-2 h-6 w-6 text-primary" />
            Área administrativa
          </CardTitle>
          <CardDescription className="text-center">
            Entre com seu e-mail institucional e sua senha.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="email" render={({ field }) => (
                <FormItem>
                  <FormLabel>E-mail</FormLabel>
                  <FormControl><Input type="email" autoComplete="username" placeholder="admin@empresa.com" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="password" render={({ field }) => (
                <FormItem>
                  <FormLabel>Senha</FormLabel>
                  <FormControl><Input type="password" autoComplete="current-password" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Entrando...</> : "Entrar"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
