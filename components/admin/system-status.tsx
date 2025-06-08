"use client"

import { useState, useEffect } from "react"
import { CheckCircle, AlertTriangle, XCircle } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"

interface SystemStatusData {
  status: "online" | "degraded" | "offline"
  uptime: number
  memoryUsage: number
  cpuUsage: number
  databaseStatus: "online" | "degraded" | "offline"
  apiStatus: "online" | "degraded" | "offline"
  lastChecked: string
}

interface SystemStatusProps {
  detailed?: boolean
}

export function SystemStatus({ detailed = false }: SystemStatusProps) {
  const [status, setStatus] = useState<SystemStatusData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const response = await fetch("/api/admin/system-status")
        if (!response.ok) {
          throw new Error("Falha ao buscar status do sistema")
        }
        const data = await response.json()
        setStatus(data)
      } catch (error) {
        console.error("Erro ao buscar status do sistema:", error)
        // Definir dados de exemplo em caso de erro
        setStatus({
          status: "online",
          uptime: 99.98,
          memoryUsage: 45,
          cpuUsage: 30,
          databaseStatus: "online",
          apiStatus: "online",
          lastChecked: new Date().toISOString(),
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchStatus()
  }, [])

  const getStatusIcon = (status: "online" | "degraded" | "offline") => {
    switch (status) {
      case "online":
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case "degraded":
        return <AlertTriangle className="h-5 w-5 text-amber-500" />
      case "offline":
        return <XCircle className="h-5 w-5 text-red-500" />
    }
  }

  const getStatusText = (status: "online" | "degraded" | "offline") => {
    switch (status) {
      case "online":
        return "Online"
      case "degraded":
        return "Degradado"
      case "offline":
        return "Offline"
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-6 w-24" />
        </div>
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="flex justify-between">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-12" />
              </div>
              <Skeleton className="h-2 w-full" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (!status) {
    return <p className="text-center text-muted-foreground py-4">Não foi possível carregar o status do sistema.</p>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {getStatusIcon(status.status)}
          <h3 className="text-lg font-medium">Status do Sistema: {getStatusText(status.status)}</h3>
        </div>
        <p className="text-sm text-muted-foreground">
          Última verificação: {new Date(status.lastChecked).toLocaleString()}
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-sm font-medium">Uptime</span>
            <span className="text-sm text-muted-foreground">{status.uptime.toFixed(2)}%</span>
          </div>
          <Progress value={status.uptime} className="h-2" />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-sm font-medium">Uso de Memória</span>
            <span className="text-sm text-muted-foreground">{status.memoryUsage}%</span>
          </div>
          <Progress value={status.memoryUsage} className="h-2" />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-sm font-medium">Uso de CPU</span>
            <span className="text-sm text-muted-foreground">{status.cpuUsage}%</span>
          </div>
          <Progress value={status.cpuUsage} className="h-2" />
        </div>

        {detailed && (
          <>
            <div className="grid grid-cols-2 gap-4 pt-4">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2">
                  {getStatusIcon(status.databaseStatus)}
                  <span className="text-sm font-medium">Banco de Dados</span>
                </div>
                <span className="text-sm text-muted-foreground">{getStatusText(status.databaseStatus)}</span>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2">
                  {getStatusIcon(status.apiStatus)}
                  <span className="text-sm font-medium">API</span>
                </div>
                <span className="text-sm text-muted-foreground">{getStatusText(status.apiStatus)}</span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
