"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Eye } from "lucide-react"

interface Dispute {
  id: string
  judicialProcessNumber: string
  status: string
  createdAt: string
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
}

interface RecentDisputesProps {
  limit?: number
}

export function RecentDisputes({ limit = 5 }: RecentDisputesProps) {
  const [disputes, setDisputes] = useState<Dispute[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchDisputes = async () => {
      try {
        const response = await fetch(`/api/admin/disputes?limit=${limit}`)
        if (!response.ok) {
          throw new Error("Falha ao buscar disputas")
        }
        const data = await response.json()
        setDisputes(data)
      } catch (error) {
        console.error("Erro ao buscar disputas:", error)
        setDisputes([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchDisputes()
  }, [limit])

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING":
        return <Badge variant="outline">Pendente</Badge>
      case "IN_PROGRESS":
        return <Badge variant="secondary">Em Andamento</Badge>
      case "RESOLVED":
        return <Badge variant="default">Resolvido</Badge>
      case "CANCELLED":
        return <Badge variant="destructive">Cancelado</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: limit }).map((_, i) => (
          <div key={i} className="flex items-center justify-between p-4 border rounded-md">
            <div className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-48" />
            </div>
            <Skeleton className="h-8 w-8 rounded-full" />
          </div>
        ))}
      </div>
    )
  }

  if (disputes.length === 0) {
    return <p className="text-center text-muted-foreground py-4">Nenhuma disputa encontrada.</p>
  }

  return (
    <div className="space-y-4">
      {disputes.map((dispute) => (
        <div key={dispute.id} className="flex items-center justify-between p-4 border rounded-md">
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-medium">{dispute.judicialProcessNumber}</h4>
              {getStatusBadge(dispute.status)}
            </div>
            <p className="text-sm text-muted-foreground">
              {dispute.bettor.user.name} vs {dispute.operator.user.name} •{" "}
              {formatDistanceToNow(new Date(dispute.createdAt), { locale: ptBR, addSuffix: true })}
            </p>
          </div>
          <Link href={`/dashboard/admin/disputes/${dispute.id}`}>
            <Button variant="ghost" size="icon">
              <Eye className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      ))}
    </div>
  )
}
