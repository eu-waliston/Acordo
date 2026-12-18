"use client"

import { useEffect, useState } from "react"
import { CheckCircle, AlertTriangle, XCircle } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"

type HealthState = "online" | "degraded" | "offline"

interface SystemStatusData {
  status: HealthState
  uptimeSeconds: number
  memoryUsage: number
  memoryUsedMb: number
  memoryTotalMb: number
  databaseStatus: HealthState
  apiStatus: HealthState
  lastChecked: string
}

interface SystemStatusProps {
  detailed?: boolean
}

function formatUptime(seconds: number) {
  const days = Math.floor(seconds / 86400)
  const hours = Math.floor((seconds % 86400) / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  return [days ? `${days}d` : "", hours ? `${hours}h` : "", `${minutes}min`].filter(Boolean).join(" ")
}

export function SystemStatus({ detailed = false }: SystemStatusProps) {
  const [health, setHealth] = useState<SystemStatusData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetch("/api/admin/system-status", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Falha ao buscar status do sistema.")
        return response.json()
      })
      .then(setHealth)
      .catch((error) => {
        console.error("Erro ao buscar status do sistema:", error)
        setHealth(null)
      })
      .finally(() => setIsLoading(false))
  }, [])

  const getStatusIcon = (value: HealthState) => {
    if (value === "online") return <CheckCircle className="h-5 w-5 text-green-500" />
    if (value === "degraded") return <AlertTriangle className="h-5 w-5 text-amber-500" />
    return <XCircle className="h-5 w-5 text-red-500" />
  }

  const getStatusText = (value: HealthState) => ({
    online: "Online",
    degraded: "Degradado",
    offline: "Offline",
  })[value]

  if (isLoading) {
    return <div className="space-y-3"><Skeleton className="h-6 w-40" /><Skeleton className="h-3 w-full" /><Skeleton className="h-3 w-2/3" /></div>
  }

  if (!health) {
    return <p className="py-4 text-center text-muted-foreground">Não foi possível consultar o status do sistema.</p>
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">{getStatusIcon(health.status)}<h3 className="font-medium">Sistema: {getStatusText(health.status)}</h3></div>
        <p className="text-sm text-muted-foreground">Verificado em {new Date(health.lastChecked).toLocaleString("pt-BR")}</p>
      </div>
      <div className="space-y-2">
        <div className="flex justify-between text-sm"><span>Tempo deste processo</span><span className="text-muted-foreground">{formatUptime(health.uptimeSeconds)}</span></div>
        <div className="flex justify-between text-sm"><span>Memória heap utilizada</span><span className="text-muted-foreground">{health.memoryUsedMb} / {health.memoryTotalMb} MB ({health.memoryUsage}%)</span></div>
        <Progress value={health.memoryUsage} className="h-2" />
      </div>
      {detailed && <div className="grid gap-3 border-t pt-4 sm:grid-cols-2">
        <div className="flex items-center gap-2">{getStatusIcon(health.databaseStatus)}<span className="text-sm">Banco de dados: {getStatusText(health.databaseStatus)}</span></div>
        <div className="flex items-center gap-2">{getStatusIcon(health.apiStatus)}<span className="text-sm">API: {getStatusText(health.apiStatus)}</span></div>
      </div>}
    </div>
  )
}
