"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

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
}

interface DisputeDetailsProps {
  dispute: Dispute
}

export function DisputeDetails({ dispute }: DisputeDetailsProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(date)
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Informações da Disputa</CardTitle>
          <CardDescription>Detalhes sobre a disputa</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 gap-4 text-sm">
            <div className="grid grid-cols-2 gap-1">
              <dt className="font-medium">Número do Processo:</dt>
              <dd>{dispute.judicialProcessNumber}</dd>
            </div>
            <div className="grid grid-cols-2 gap-1">
              <dt className="font-medium">Valor da Aposta:</dt>
              <dd>{formatCurrency(dispute.amount)}</dd>
            </div>
            <div className="grid grid-cols-2 gap-1">
              <dt className="font-medium">Data da Aposta:</dt>
              <dd>{formatDate(dispute.betDate)}</dd>
            </div>
            <div className="grid grid-cols-2 gap-1">
              <dt className="font-medium">Status:</dt>
              <dd>
                <Badge
                  variant={
                    dispute.status === "PENDING"
                      ? "outline"
                      : dispute.status === "IN_PROGRESS"
                        ? "secondary"
                        : dispute.status === "RESOLVED"
                          ? "default"
                          : "destructive"
                  }
                >
                  {dispute.status === "PENDING"
                    ? "Pendente"
                    : dispute.status === "IN_PROGRESS"
                      ? "Em Andamento"
                      : dispute.status === "RESOLVED"
                        ? "Resolvido"
                        : "Cancelado"}
                </Badge>
              </dd>
            </div>
            <div className="grid grid-cols-2 gap-1">
              <dt className="font-medium">Criado em:</dt>
              <dd>{formatDate(dispute.createdAt)}</dd>
            </div>
            <div className="grid grid-cols-2 gap-1">
              <dt className="font-medium">Última atualização:</dt>
              <dd>{formatDate(dispute.updatedAt)}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Partes Envolvidas</CardTitle>
          <CardDescription>Informações sobre as partes envolvidas na disputa</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 gap-4 text-sm">
            <div className="grid grid-cols-2 gap-1">
              <dt className="font-medium">Apostador:</dt>
              <dd>{dispute.bettor.user.name}</dd>
            </div>
            <div className="grid grid-cols-2 gap-1">
              <dt className="font-medium">Operador:</dt>
              <dd>{dispute.operator.user.name}</dd>
            </div>
          </dl>

          <div className="mt-6">
            <h4 className="font-medium mb-2">Descrição da Disputa</h4>
            <p className="text-sm whitespace-pre-wrap">{dispute.description}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
