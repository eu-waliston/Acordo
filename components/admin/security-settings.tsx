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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"

const securitySettingsSchema = z.object({
  passwordMinLength: z.coerce.number().min(6, {
    message: "O comprimento mínimo da senha deve ser pelo menos 6.",
  }),
  passwordRequireUppercase: z.boolean(),
  passwordRequireNumbers: z.boolean(),
  passwordRequireSpecialChars: z.boolean(),
  sessionTimeout: z.coerce.number().min(5, {
    message: "O tempo limite da sessão deve ser pelo menos 5 minutos.",
  }),
  maxLoginAttempts: z.coerce.number().min(3, {
    message: "O número máximo de tentativas de login deve ser pelo menos 3.",
  }),
  twoFactorAuth: z.enum(["disabled", "optional", "required"]),
})

type SecuritySettingsValues = z.infer<typeof securitySettingsSchema>

export function SecuritySettings() {
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)

  const form = useForm<SecuritySettingsValues>({
    resolver: zodResolver(securitySettingsSchema),
    defaultValues: {
      passwordMinLength: 8,
      passwordRequireUppercase: true,
      passwordRequireNumbers: true,
      passwordRequireSpecialChars: false,
      sessionTimeout: 60,
      maxLoginAttempts: 5,
      twoFactorAuth: "optional",
    },
  })

  async function onSubmit(data: SecuritySettingsValues) {
    setIsLoading(true)

    try {
      // Em um ambiente real, você enviaria esses dados para uma API
      // Aqui estamos apenas simulando um atraso e exibindo um toast de sucesso
      await new Promise((resolve) => setTimeout(resolve, 1000))

      toast({
        title: "Configurações de segurança atualizadas",
        description: "As configurações de segurança foram atualizadas com sucesso.",
      })
    } catch (error) {
      console.error(error)
      toast({
        title: "Erro",
        description: "Ocorreu um erro ao atualizar as configurações de segurança.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Política de Senhas</h3>

          <FormField
            control={form.control}
            name="passwordMinLength"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Comprimento Mínimo da Senha</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormDescription>Número mínimo de caracteres para senhas.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-3 gap-4">
            <FormField
              control={form.control}
              name="passwordRequireUppercase"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel>Letras Maiúsculas</FormLabel>
                    <FormDescription>Exigir pelo menos uma letra maiúscula.</FormDescription>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="passwordRequireNumbers"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel>Números</FormLabel>
                    <FormDescription>Exigir pelo menos um número.</FormDescription>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="passwordRequireSpecialChars"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel>Caracteres Especiais</FormLabel>
                    <FormDescription>Exigir pelo menos um caractere especial.</FormDescription>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-medium">Configurações de Sessão</h3>

          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="sessionTimeout"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tempo Limite da Sessão (minutos)</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormDescription>Tempo de inatividade antes de encerrar a sessão.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="maxLoginAttempts"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Máximo de Tentativas de Login</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormDescription>Número máximo de tentativas de login antes do bloqueio.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-medium">Autenticação de Dois Fatores</h3>

          <FormField
            control={form.control}
            name="twoFactorAuth"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Autenticação de Dois Fatores</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione uma opção" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="disabled">Desativada</SelectItem>
                    <SelectItem value="optional">Opcional</SelectItem>
                    <SelectItem value="required">Obrigatória</SelectItem>
                  </SelectContent>
                </Select>
                <FormDescription>Configuração da autenticação de dois fatores para usuários.</FormDescription>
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
