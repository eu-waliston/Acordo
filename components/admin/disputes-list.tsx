"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Eye, Edit } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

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

interface DisputesListProps {
  searchQuery?: string
  statusFilter?: string | null
  dateFilter?: string | null
}

export function DisputesList({ searchQuery = "", statusFilter = null, dateFilter = null }: DisputesListProps) {
  const [disputes, setDisputes] = useState<Dispute[]>([])
  const [filteredDisputes, setFilteredDisputes] = useState<Dispute[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchDisputes = async () => {
      try {
        const response = await fetch("/api/admin/disputes")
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
  }, [])

  useEffect(() => {
    // Aplicar filtros às disputas
    let result = [...disputes]

    // Filtrar por pesquisa
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter(
        (dispute) =>
          dispute.judicialProcessNumber.toLowerCase().includes(query) ||
          dispute.bettor.user.name.toLowerCase().includes(query) ||
          dispute.operator.user.name.toLowerCase().includes(query),
      )
    }

    // Filtrar por status
    if (statusFilter) {
      result = result.filter((dispute) => dispute.status === statusFilter)
    }

    // Filtrar por data
    if (dateFilter) {
      const now = new Date()
      const cutoffDate = new Date()

      if (dateFilter === "today") {
        cutoffDate.setHours(0, 0, 0, 0)
      } else if (dateFilter === "week") {
        cutoffDate.setDate(now.getDate() - 7)
      } else if (dateFilter === "month") {
        cutoffDate.setMonth(now.getMonth() - 1)
      }

      result = result.filter((dispute) => new Date(dispute.createdAt) >= cutoffDate)
    }

    setFilteredDisputes(result)
  }, [disputes, searchQuery, statusFilter, dateFilter])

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
        <Skeleton className="h-10 w-full" />
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </div>
    )
  }

  if (filteredDisputes.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Nenhuma disputa encontrada.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Número do Processo</TableHead>
              <TableHead>Partes</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Criado em</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredDisputes.map((dispute) => (
              <TableRow key={dispute.id}>
                <TableCell className="font-medium">{dispute.judicialProcessNumber}</TableCell>
                <TableCell>
                  {dispute.bettor.user.name} vs {dispute.operator.user.name}
                </TableCell>
                <TableCell>{getStatusBadge(dispute.status)}</TableCell>
                <TableCell>
                  {formatDistanceToNow(new Date(dispute.createdAt), { locale: ptBR, addSuffix: true })}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Link href={`/dashboard/admin/disputes/${dispute.id}`}>
                      <Button variant="ghost" size="icon">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Link href={`/dashboard/admin/disputes/${dispute.id}/edit`}>
                      <Button variant="ghost" size="icon">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
