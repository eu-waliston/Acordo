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
import { useToast } from "@/hooks/use-toast"

const systemSettingsSchema = z.object({
  siteName: z.string().min(2, {
    message: "O nome do site deve ter pelo menos 2 caracteres.",
  }),
  maintenanceMode: z.boolean(),
  maxUploadSize: z.coerce.number().min(1, {
    message: "O tamanho máximo de upload deve ser pelo menos 1MB.",
  }),
  maxDisputesPerUser: z.coerce.number().min(1, {
    message: "O número máximo de disputas por usuário deve ser pelo menos 1.",
  }),
})

type SystemSettingsValues = z.infer<typeof systemSettingsSchema>

export function SystemSettings() {
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)

  const form = useForm<SystemSettingsValues>({
    resolver: zodResolver(systemSettingsSchema),
    defaultValues: {
      siteName: "ConciliaBets",
      maintenanceMode: false,
      maxUploadSize: 10,
      maxDisputesPerUser: 5,
    },
  })

  async function onSubmit(data: SystemSettingsValues) {
    setIsLoading(true)

    try {
      // Em um ambiente real, você enviaria esses dados para uma API
      // Aqui estamos apenas simulando um atraso e exibindo um toast de sucesso
      await new Promise((resolve) => setTimeout(resolve, 1000))

      toast({
        title: "Configurações atualizadas",
        description: "As configurações do sistema foram atualizadas com sucesso.",
      })
    } catch (error) {
      console.error(error)
      toast({
        title: "Erro",
        description: "Ocorreu um erro ao atualizar as configurações do sistema.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="siteName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome do Site</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormDescription>Este é o nome que será exibido no título do site e emails.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="maintenanceMode"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <FormLabel className="text-base">Modo de Manutenção</FormLabel>
                <FormDescription>
                  Quando ativado, o site ficará indisponível para usuários não administradores.
                </FormDescription>
              </div>
              <FormControl>
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              </FormControl>
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="maxUploadSize"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tamanho Máximo de Upload (MB)</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormDescription>Tamanho máximo de arquivos para upload.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="maxDisputesPerUser"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Máximo de Disputas por Usuário</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormDescription>Número máximo de disputas ativas por usuário.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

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
