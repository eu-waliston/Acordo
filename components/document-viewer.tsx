"use client"

import { useState } from "react"
import { Download, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { getFileTypeName } from "@/lib/file-utils"

interface DocumentViewerProps {
  document: {
    id: string
    name: string
    fileUrl: string
    fileType: string
  }
  isOpen: boolean
  onClose: () => void
}

export function DocumentViewer({ document, isOpen, onClose }: DocumentViewerProps) {
  const [isLoading, setIsLoading] = useState(true)

  const handleDownload = () => {
    window.open(document.fileUrl, "_blank")
  }

  const renderContent = () => {
    if (document.fileType.startsWith("image/")) {
      return (
        <div className="flex items-center justify-center h-full">
          <img
            src={document.fileUrl || "/placeholder.svg"}
            alt={document.name}
            className="max-w-full max-h-[70vh] object-contain"
            onLoad={() => setIsLoading(false)}
          />
        </div>
      )
    }

    if (document.fileType === "application/pdf") {
      return (
        <iframe src={`${document.fileUrl}#toolbar=0`} className="w-full h-[70vh]" onLoad={() => setIsLoading(false)} />
      )
    }

    // Para outros tipos de arquivo, mostrar mensagem para download
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] space-y-4">
        <div className="text-6xl">📄</div>
        <p className="text-center">
          Este tipo de arquivo ({getFileTypeName(document.fileType)}) não pode ser visualizado diretamente. Clique no
          botão abaixo para baixar.
        </p>
        <Button onClick={handleDownload} className="bg-green-600 hover:bg-green-700">
          <Download className="mr-2 h-4 w-4" />
          Baixar Arquivo
        </Button>
      </div>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl w-[90vw]">
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle className="truncate max-w-[80%]">{document.name}</DialogTitle>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>
        <div className="relative">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/80">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-green-600 border-t-transparent" />
            </div>
          )}
          {renderContent()}
        </div>
      </DialogContent>
    </Dialog>
  )
}
