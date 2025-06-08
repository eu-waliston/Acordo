"use client"

import { useState, useEffect } from "react"
import { formatDistanceToNow, format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Eye } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

interface LogEntry {
  id: string
  type: "AUTH" | "DISPUTE" | "USER" | "ERROR"
  message: string
  details: string
  timestamp: string
  userId?: string
  userName?: string
  ipAddress?: string
}

interface SystemLogsProps {
  searchQuery?: string
  typeFilter?: string | null
  dateRange?: [Date | null, Date | null]
}

export function SystemLogs({ searchQuery = "", typeFilter = null, dateRange = [null, null] }: SystemLogsProps) {
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [filteredLogs, setFilteredLogs] = useState<LogEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null)

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        // Em um ambiente real, você buscaria logs de uma API
        // Aqui estamos apenas simulando dados para demonstração
        await new Promise((resolve) => setTimeout(resolve, 1000))

        const mockLogs: LogEntry[] = [
          {
            id: "1",
            type: "AUTH",
            message: "Login bem-sucedido",
            details: "Usuário fez login com sucesso",
            timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
            userId: "user1",
            userName: "João Silva",
            ipAddress: "192.168.1.1",
          },
          {
            id: "2",
            type: "AUTH",
            message: "Tentativa de login falhou",
            details: "Senha incorreta para o usuário",
            timestamp: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
            userId: "user2",
            userName: "Maria Souza",
            ipAddress: "192.168.1.2",
          },
          {
            id: "3",
            type: "DISPUTE",
            message: "Disputa criada",
            details: "Nova disputa criada pelo apostador",
            timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
            userId: "user3",
            userName: "Carlos Oliveira",
            ipAddress: "192.168.1.3",
          },
          {
            id: "4",
            type: "DISPUTE",
            message: "Disputa resolvida",
            details: "Disputa resolvida a favor do apostador",
            timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
            userId: "user4",
            userName: "Ana Santos",
            ipAddress: "192.168.1.4",
          },
          {
            id: "5",
            type: "USER",
            message: "Usuário criado",
            details: "Novo usuário registrado no sistema",
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
            userId: "user5",
            userName: "Pedro Costa",
            ipAddress: "192.168.1.5",
          },
          {
            id: "6",
            type: "USER",
            message: "Usuário atualizado",
            details: "Usuário atualizou suas informações de perfil",
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
            userId: "user6",
            userName: "Lucia Ferreira",
            ipAddress: "192.168.1.6",
          },
          {
            id: "7",
            type: "ERROR",
            message: "Erro de servidor",
            details: "Erro 500 ao processar solicitação",
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
            ipAddress: "192.168.1.7",
          },
          {
            id: "8",
            type: "ERROR",
            message: "Erro de banco de dados",
            details: "Falha ao conectar ao banco de dados",
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
            ipAddress: "192.168.1.8",
          },
        ]

        setLogs(mockLogs)
      } catch (error) {
        console.error("Erro ao buscar logs:", error)
        setLogs([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchLogs()
  }, [])

  useEffect(() => {
    // Aplicar filtros aos logs
    let result = [...logs]

    // Filtrar por pesquisa
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter(
        (log) =>
          log.message.toLowerCase().includes(query) ||
          log.details.toLowerCase().includes(query) ||
          (log.userName && log.userName.toLowerCase().includes(query)),
      )
    }

    // Filtrar por tipo
    if (typeFilter) {
      result = result.filter((log) => log.type === typeFilter)
    }

    // Filtrar por data
    if (dateRange[0] || dateRange[1]) {
      result = result.filter((log) => {
        const logDate = new Date(log.timestamp)
        if (dateRange[0] && dateRange[1]) {
          return logDate >= dateRange[0] && logDate <= dateRange[1]
        } else if (dateRange[0]) {
          return logDate >= dateRange[0]
        } else if (dateRange[1]) {
          return logDate <= dateRange[1]
        }
        return true
      })
    }

    setFilteredLogs(result)
  }, [logs, searchQuery, typeFilter, dateRange])

  const getTypeBadge = (type: string) => {
    switch (type) {
      case "AUTH":
        return <Badge variant="outline">Autenticação</Badge>
      case "DISPUTE":
        return <Badge variant="secondary">Disputa</Badge>
      case "USER":
        return <Badge>Usuário</Badge>
      case "ERROR":
        return <Badge variant="destructive">Erro</Badge>
      default:
        return <Badge variant="outline">{type}</Badge>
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

  if (filteredLogs.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Nenhum log encontrado.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tipo</TableHead>
              <TableHead>Mensagem</TableHead>
              <TableHead>Usuário</TableHead>
              <TableHead>Data/Hora</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredLogs.map((log) => (
              <TableRow key={log.id}>
                <TableCell>{getTypeBadge(log.type)}</TableCell>
                <TableCell className="font-medium">{log.message}</TableCell>
                <TableCell>{log.userName || "-"}</TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(log.timestamp), "dd/MM/yyyy HH:mm:ss")}
                    </span>
                    <span className="text-xs">
                      {formatDistanceToNow(new Date(log.timestamp), { locale: ptBR, addSuffix: true })}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="ghost" size="icon" onClick={() => setSelectedLog(log)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    {selectedLog && (
                      <DialogContent className="sm:max-w-[500px]">
                        <DialogHeader>
                          <DialogTitle>Detalhes do Log</DialogTitle>
                          <DialogDescription>Informações detalhadas sobre o evento registrado.</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                          <div className="grid grid-cols-4 gap-4">
                            <div className="col-span-1 font-medium">ID:</div>
                            <div className="col-span-3">{selectedLog.id}</div>
                          </div>
                          <div className="grid grid-cols-4 gap-4">
                            <div className="col-span-1 font-medium">Tipo:</div>
                            <div className="col-span-3">{getTypeBadge(selectedLog.type)}</div>
                          </div>
                          <div className="grid grid-cols-4 gap-4">
                            <div className="col-span-1 font-medium">Mensagem:</div>
                            <div className="col-span-3">{selectedLog.message}</div>
                          </div>
                          <div className="grid grid-cols-4 gap-4">
                            <div className="col-span-1 font-medium">Detalhes:</div>
                            <div className="col-span-3">{selectedLog.details}</div>
                          </div>
                          <div className="grid grid-cols-4 gap-4">
                            <div className="col-span-1 font-medium">Data/Hora:</div>
                            <div className="col-span-3">
                              {format(new Date(selectedLog.timestamp), "dd/MM/yyyy HH:mm:ss")}
                            </div>
                          </div>
                          {selectedLog.userId && (
                            <div className="grid grid-cols-4 gap-4">
                              <div className="col-span-1 font-medium">Usuário:</div>
                              <div className="col-span-3">
                                {selectedLog.userName} (ID: {selectedLog.userId})
                              </div>
                            </div>
                          )}
                          {selectedLog.ipAddress && (
                            <div className="grid grid-cols-4 gap-4">
                              <div className="col-span-1 font-medium">IP:</div>
                              <div className="col-span-3">{selectedLog.ipAddress}</div>
                            </div>
                          )}
                        </div>
                      </DialogContent>
                    )}
                  </Dialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
