"use client"

import { useEffect, useState } from "react"
import { DocumentUploadImproved } from "@/components/document-upload-improved"
import { DocumentGridView } from "@/components/document-grid-view"
import { DocumentSearchFilter, type DocumentFilters } from "@/components/document-search-filter"
import { DocumentStats } from "@/components/document-stats"
import { useToast } from "@/hooks/use-toast"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent } from "@/components/ui/card"
import { FileText } from "lucide-react"

interface Document {
  id: string
  name: string
  description: string
  fileUrl: string
  fileType: string
  fileSize: number
  uploadedAt: string
  uploader: {
    id: string
    name: string
    role: string
  }
}

interface DocumentManagerProps {
  disputeId: string
}

export function DocumentManager({ disputeId }: DocumentManagerProps) {
  const { toast } = useToast()
  const [documents, setDocuments] = useState<Document[]>([])
  const [filteredDocuments, setFilteredDocuments] = useState<Document[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [filters, setFilters] = useState<DocumentFilters>({
    fileTypes: [],
    dateRange: "all",
    uploaders: [],
  })
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  const fetchDocuments = async () => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/disputes/${disputeId}/documents`)
      if (!response.ok) {
        throw new Error("Erro ao buscar documentos")
      }
      const data = await response.json()
      setDocuments(data)
      setFilteredDocuments(data)
    } catch (error) {
      console.error(error)
      toast({
        title: "Erro ao buscar documentos",
        description: "Não foi possível carregar os documentos. Tente novamente mais tarde.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchDocuments()
  }, [disputeId, refreshTrigger])

  useEffect(() => {
    // Aplicar filtros e pesquisa aos documentos
    let result = [...documents]

    // Aplicar pesquisa
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter(
        (doc) =>
          doc.name.toLowerCase().includes(query) || (doc.description && doc.description.toLowerCase().includes(query)),
      )
    }

    // Aplicar filtros de tipo de arquivo
    if (filters.fileTypes.length > 0) {
      result = result.filter((doc) => filters.fileTypes.includes(doc.fileType))
    }

    // Aplicar filtros de data
    if (filters.dateRange !== "all") {
      const now = new Date()
      const cutoffDate = new Date()

      if (filters.dateRange === "today") {
        cutoffDate.setHours(0, 0, 0, 0)
      } else if (filters.dateRange === "week") {
        cutoffDate.setDate(now.getDate() - 7)
      } else if (filters.dateRange === "month") {
        cutoffDate.setMonth(now.getMonth() - 1)
      }

      result = result.filter((doc) => new Date(doc.uploadedAt) >= cutoffDate)
    }

    // Aplicar filtros de uploader
    if (filters.uploaders.length > 0) {
      result = result.filter((doc) => filters.uploaders.includes(doc.uploader.id))
    }

    setFilteredDocuments(result)
  }, [documents, searchQuery, filters])

  const handleSearch = (query: string) => {
    setSearchQuery(query)
  }

  const handleFilter = (newFilters: DocumentFilters) => {
    setFilters(newFilters)
  }

  const handleDelete = async (documentId: string) => {
    try {
      const response = await fetch(`/api/disputes/${disputeId}/documents/${documentId}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Erro ao excluir documento")
      }

      setDocuments((prev) => prev.filter((doc) => doc.id !== documentId))
      toast({
        title: "Documento excluído",
        description: "O documento foi excluído com sucesso",
      })
    } catch (error) {
      console.error(error)
      toast({
        title: "Erro ao excluir documento",
        description: "Não foi possível excluir o documento. Tente novamente mais tarde.",
        variant: "destructive",
      })
    }
  }

  const handleEditSuccess = (updatedDocument: Document) => {
    setDocuments((prev) => prev.map((doc) => (doc.id === updatedDocument.id ? updatedDocument : doc)))
  }

  const handleUploadSuccess = () => {
    setRefreshTrigger((prev) => prev + 1)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Documentos</h2>
        <DocumentUploadImproved disputeId={disputeId} onSuccess={handleUploadSuccess} />
      </div>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">Todos os Documentos</TabsTrigger>
          <TabsTrigger value="stats">Estatísticas</TabsTrigger>
        </TabsList>
        <TabsContent value="all" className="space-y-4">
          <DocumentSearchFilter onSearch={handleSearch} onFilter={handleFilter} />

          {filteredDocuments.length === 0 && !isLoading ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center p-6">
                <FileText className="h-12 w-12 text-muted-foreground" />
                <p className="mt-2 text-center text-muted-foreground">
                  {documents.length === 0
                    ? "Nenhum documento encontrado para esta disputa."
                    : "Nenhum documento corresponde aos filtros aplicados."}
                </p>
              </CardContent>
            </Card>
          ) : (
            <DocumentGridView
              documents={filteredDocuments}
              disputeId={disputeId}
              isLoading={isLoading}
              onDelete={handleDelete}
              onEditSuccess={handleEditSuccess}
            />
          )}
        </TabsContent>
        <TabsContent value="stats">
          <DocumentStats disputeId={disputeId} key={`stats-${refreshTrigger}`} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
