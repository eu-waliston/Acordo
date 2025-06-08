import { Badge } from "@/components/ui/badge"

interface DisputeStatusProps {
  status: string
}

export function DisputeStatus({ status }: DisputeStatusProps) {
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
