"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DisputeChat } from "@/components/dispute-chat"
import { DisputeDetails } from "@/components/dispute-details"
import { DisputeStatus } from "@/components/dispute-status"
import { DocumentManager } from "@/components/document-manager"
import { DashboardLayout } from "@/components/dashboard-layout"
import { useToast } from "@/hooks/use-toast"

interface Message {
  id: string
  content: string
  createdAt: string
  sender: {
    id: string
    name: string
    role: string
  }
}

interface Dispute {
  id: string
  judicialProcessNumber: string
  description: string
  amount: number
  betDate: string
  status: string
  createdAt: string
  updatedAt: string
  bettor: {
    user: {
      name: string
    }
  }
  operator: {
    user: {
      name: string
    }
  }
  messages: Message[]
}

export default function DisputeDetailsPage() {
  const params = useParams()
  const { toast } = useToast()
  const [dispute, setDispute] = useState<Dispute | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const disputeId = params.id as string
  const userRole = params.role as string

  useEffect(() => {
    const fetchDispute = async () => {
      setIsLoading(true)
      try {
        const response = await fetch(`/api/disputes/${disputeId}`)
        if (!response.ok) {
          throw new Error("Erro ao buscar detalhes da disputa")
        }
        const data = await response.json()
        setDispute(data)
      } catch (error) {
        console.error(error)
        toast({
          title: "Erro ao carregar disputa",
          description: "Não foi possível carregar os detalhes da disputa. Tente novamente mais tarde.",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchDispute()
  }, [disputeId, toast])

  if (isLoading) {
    return (
      <DashboardLayout userType={userRole as "bettor" | "operator"}>
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Carregando...</h1>
          </div>
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Detalhes da Disputa</CardTitle>
                <CardDescription>Carregando detalhes...</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-40 animate-pulse bg-muted rounded-md" />
              </CardContent>
            </Card>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  if (!dispute) {
    return (
      <DashboardLayout userType={userRole as "bettor" | "operator"}>
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Disputa não encontrada</h1>
          </div>
          <Card>
            <CardContent className="p-6">
              <p>A disputa solicitada não foi encontrada ou você não tem permissão para acessá-la.</p>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout userType={userRole as "bettor" | "operator"}>
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Detalhes da Disputa</h1>
          <DisputeStatus status={dispute.status} />
        </div>

        <Tabs defaultValue="details" className="w-full">
          <TabsList>
            <TabsTrigger value="details">Detalhes</TabsTrigger>
            <TabsTrigger value="messages">Mensagens</TabsTrigger>
            <TabsTrigger value="documents">Documentos</TabsTrigger>
          </TabsList>
          <TabsContent value="details" className="mt-4">
            <DisputeDetails dispute={dispute} />
          </TabsContent>
          <TabsContent value="messages" className="mt-4">
            <DisputeChat disputeId={disputeId} initialMessages={dispute.messages} />
          </TabsContent>
          <TabsContent value="documents" className="mt-4">
            <DocumentManager disputeId={disputeId} />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
