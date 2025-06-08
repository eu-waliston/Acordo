"use client"

import { useState, useEffect } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DocumentViewer } from "@/components/document-viewer"
import { getFileIcon } from "@/lib/file-utils"

interface Document {
  id: string
  name: string
  fileUrl: string
  fileType: string
}

interface DocumentThumbnailsProps {
  disputeId: string
  limit?: number
}

export function DocumentThumbnails({ disputeId, limit = 5 }: DocumentThumbnailsProps) {
  const [documents, setDocuments] = useState<Document[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [viewingDocument, setViewingDocument] = useState<Document | null>(null)
  const [startIndex, setStartIndex] = useState(0)

  useEffect(() => {
    const fetchDocuments = async () => {
      setIsLoading(true)
      try {
        const response = await fetch(`/api/disputes/${disputeId}/documents`)
        if (!response.ok) {
          throw new Error("Erro ao buscar documentos")
        }
        const data = await response.json()
        setDocuments(data)
      } catch (error) {
        console.error(error)
        setDocuments([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchDocuments()
  }, [disputeId])

  const visibleDocuments = documents.slice(startIndex, startIndex + limit)
  const canScrollLeft = startIndex > 0
  const canScrollRight = startIndex + limit < documents.length

  const scrollLeft = () => {
    if (canScrollLeft) {
      setStartIndex(Math.max(0, startIndex - limit))
    }
  }

  const scrollRight = () => {
    if (canScrollRight) {
      setStartIndex(Math.min(documents.length - limit, startIndex + limit))
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-green-600 border-t-transparent" />
      </div>
    )
  }

  if (documents.length === 0) {
    return <div className="text-center text-muted-foreground p-4">Nenhum documento disponível para esta disputa.</div>
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">Documentos Recentes</h3>
        <div className="flex space-x-2">
          <Button variant="outline" size="sm" onClick={scrollLeft} disabled={!canScrollLeft} className="h-8 w-8 p-0">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={scrollRight} disabled={!canScrollRight} className="h-8 w-8 p-0">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-4">
        {visibleDocuments.map((document) => (
          <div
            key={document.id}
            className="aspect-square border rounded-md overflow-hidden cursor-pointer hover:border-green-500 transition-colors"
            onClick={() => setViewingDocument(document)}
          >
            {document.fileType.startsWith("image/") ? (
              <img
                src={document.fileUrl || "/placeholder.svg"}
                alt={document.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = "/placeholder.svg"
                }}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-muted">
                <div className="text-4xl mb-2">{getFileIcon(document.fileType)}</div>
                <p className="text-xs text-center px-2 truncate w-full">{document.name}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {viewingDocument && (
        <DocumentViewer
          document={viewingDocument}
          isOpen={!!viewingDocument}
          onClose={() => setViewingDocument(null)}
        />
      )}
    </div>
  )
}
