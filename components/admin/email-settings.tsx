"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"

const emailSettingsSchema = z.object({
  smtpServer: z.string().min(1, {
    message: "O servidor SMTP é obrigatório.",
  }),
  smtpPort: z.coerce.number().min(1, {
    message: "A porta SMTP deve ser pelo menos 1.",
  }),
  smtpUsername: z.string().min(1, {
    message: "O usuário SMTP é obrigatório.",
  }),
  smtpPassword: z.string().min(1, {
    message: "A senha SMTP é obrigatória.",
  }),
  senderEmail: z.string().email({
    message: "Por favor, insira um email válido.",
  }),
  senderName: z.string().min(1, {
    message: "O nome do remetente é obrigatório.",
  }),
  enableEmailNotifications: z.boolean(),
  emailFooter: z.string(),
})

type EmailSettingsValues = z.infer<typeof emailSettingsSchema>

export function EmailSettings() {
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)

  const form = useForm<EmailSettingsValues>({
    resolver: zodResolver(emailSettingsSchema),
    defaultValues: {
      smtpServer: "smtp.example.com",
      smtpPort: 587,
      smtpUsername: "user@example.com",
      smtpPassword: "password",
      senderEmail: "noreply@conciliabets.com",
      senderName: "ConciliaBets",
      enableEmailNotifications: true,
      emailFooter: "© 2023 ConciliaBets. Todos os direitos reservados.",
    },
  })

  async function onSubmit(data: EmailSettingsValues) {
    setIsLoading(true)

    try {
      // Em um ambiente real, você enviaria esses dados para uma API
      // Aqui estamos apenas simulando um atraso e exibindo um toast de sucesso
      await new Promise((resolve) => setTimeout(resolve, 1000))

      toast({
        title: "Configurações de email atualizadas",
        description: "As configurações de email foram atualizadas com sucesso.",
      })
    } catch (error) {
      console.error(error)
      toast({
        title: "Erro",
        description: "Ocorreu um erro ao atualizar as configurações de email.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="smtpServer"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Servidor SMTP</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="smtpPort"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Porta SMTP</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="smtpUsername"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Usuário SMTP</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="smtpPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Senha SMTP</FormLabel>
                <FormControl>
                  <Input type="password" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="senderEmail"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email do Remetente</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormDescription>Email que será usado como remetente.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="senderName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nome do Remetente</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormDescription>Nome que será exibido como remetente.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="enableEmailNotifications"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <FormLabel className="text-base">Notificações por Email</FormLabel>
                <FormDescription>Ativar ou desativar o envio de notificações por email.</FormDescription>
              </div>
              <FormControl>
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="emailFooter"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Rodapé do Email</FormLabel>
              <FormControl>
                <Textarea {...field} />
              </FormControl>
              <FormDescription>Texto que será exibido no rodapé de todos os emails.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Salvando...
            </>
          ) : (
            "Salvar Configurações"
          )}
        </Button>
      </form>
    </Form>
  )
}
