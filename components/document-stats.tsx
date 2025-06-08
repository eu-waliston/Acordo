"use client"

import { useEffect, useState } from "react"
import { FileText, FileUp, FileDown, Clock } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatFileSize } from "@/lib/file-utils"
import { BarChart as Chart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface DocumentStats {
  totalDocuments: number
  totalSize: number
  recentUploads: number
  averageSize: number
  byFileType: {
    type: string
    count: number
  }[]
  byMonth: {
    month: string
    count: number
  }[]
}

interface DocumentStatsProps {
  disputeId: string
}

export function DocumentStats({ disputeId }: DocumentStatsProps) {
  const [stats, setStats] = useState<DocumentStats>({
    totalDocuments: 0,
    totalSize: 0,
    recentUploads: 0,
    averageSize: 0,
    byFileType: [],
    byMonth: [],
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      setIsLoading(true)
      try {
        const response = await fetch(`/api/disputes/${disputeId}/documents`)
        if (!response.ok) {
          throw new Error("Erro ao buscar documentos")
        }
        const documents = await response.json()

        // Calcular estatísticas básicas
        const totalDocuments = documents.length
        const totalSize = documents.reduce((sum: number, doc: any) => sum + doc.fileSize, 0)

        // Documentos enviados nos últimos 7 dias
        const oneWeekAgo = new Date()
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
        const recentUploads = documents.filter((doc: any) => new Date(doc.uploadedAt) >= oneWeekAgo).length

        // Tamanho médio
        const averageSize = totalDocuments > 0 ? totalSize / totalDocuments : 0

        // Estatísticas por tipo de arquivo
        const fileTypeCounts: Record<string, number> = {}
        documents.forEach((doc: any) => {
          const fileType = doc.fileType.split("/")[1] || doc.fileType
          fileTypeCounts[fileType] = (fileTypeCounts[fileType] || 0) + 1
        })

        const byFileType = Object.entries(fileTypeCounts).map(([type, count]) => ({
          type,
          count,
        }))

        // Estatísticas por mês
        const monthCounts: Record<string, number> = {}
        documents.forEach((doc: any) => {
          const date = new Date(doc.uploadedAt)
          const monthYear = `${date.getMonth() + 1}/${date.getFullYear()}`
          monthCounts[monthYear] = (monthCounts[monthYear] || 0) + 1
        })

        const byMonth = Object.entries(monthCounts).map(([month, count]) => ({
          month,
          count,
        }))

        setStats({
          totalDocuments,
          totalSize,
          recentUploads,
          averageSize,
          byFileType,
          byMonth,
        })
      } catch (error) {
        console.error(error)
        // Definir valores padrão em caso de erro
        setStats({
          totalDocuments: 0,
          totalSize: 0,
          recentUploads: 0,
          averageSize: 0,
          byFileType: [],
          byMonth: [],
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchStats()
  }, [disputeId])

  const getMonthName = (monthStr: string) => {
    const [month, year] = monthStr.split("/")
    const monthNames = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"]
    return `${monthNames[Number.parseInt(month) - 1]}/${year}`
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Documentos</CardTitle>
            <FileText className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{isLoading ? "..." : stats.totalDocuments}</div>
            <p className="text-xs text-muted-foreground">{formatFileSize(stats.totalSize)} no total</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Uploads Recentes</CardTitle>
            <FileUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{isLoading ? "..." : stats.recentUploads}</div>
            <p className="text-xs text-muted-foreground">Nos últimos 7 dias</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tamanho Médio</CardTitle>
            <FileDown className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{isLoading ? "..." : formatFileSize(stats.averageSize)}</div>
            <p className="text-xs text-muted-foreground">Por documento</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Armazenamento</CardTitle>
            <Clock className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{isLoading ? "..." : formatFileSize(stats.totalSize)}</div>
            <p className="text-xs text-muted-foreground">Espaço utilizado</p>
          </CardContent>
        </Card>
      </div>

      {stats.totalDocuments > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Documentos por Tipo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <Chart
                    data={stats.byFileType}
                    margin={{
                      top: 5,
                      right: 30,
                      left: 20,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="type" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#8884d8" name="Quantidade" />
                  </Chart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Documentos por Mês</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <Chart
                    data={stats.byMonth.map((item) => ({
                      ...item,
                      month: getMonthName(item.month),
                    }))}
                    margin={{
                      top: 5,
                      right: 30,
                      left: 20,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#82ca9d" name="Quantidade" />
                  </Chart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
