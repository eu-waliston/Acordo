"use client"

import { useState, useEffect, useRef } from "react"
import { Download, X, ZoomIn, ZoomOut, RotateCw, Maximize, Minimize } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { getFileTypeName } from "@/lib/file-utils"
import { Skeleton } from "@/components/ui/skeleton"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Slider } from "@/components/ui/slider"

interface DocumentViewerImprovedProps {
  document: {
    id: string
    name: string
    fileUrl: string
    fileType: string
  }
  isOpen: boolean
  onClose: () => void
}

export function DocumentViewerImproved({ document, isOpen, onClose }: DocumentViewerImprovedProps) {
  const [isLoading, setIsLoading] = useState(true)
  const [zoom, setZoom] = useState(100)
  const [rotation, setRotation] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true)
      setZoom(100)
      setRotation(0)
    }
  }, [isOpen, document.id])

  const handleDownload = () => {
    window.open(document.fileUrl, "_blank")
  }

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + 25, 300))
  }

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(prev - 25, 25))
  }

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360)
  }

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current
        ?.requestFullscreen()
        .then(() => {
          setIsFullscreen(true)
        })
        .catch((err) => {
          console.error(`Erro ao entrar em tela cheia: ${err.message}`)
        })
    } else {
      document
        .exitFullscreen()
        .then(() => {
          setIsFullscreen(false)
        })
        .catch((err) => {
          console.error(`Erro ao sair da tela cheia: ${err.message}`)
        })
    }
  }

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }

    document.addEventListener("fullscreenchange", handleFullscreenChange)
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange)
    }
  }, [])

  const renderContent = () => {
    if (document.fileType.startsWith("image/")) {
      return (
        <div className="flex items-center justify-center h-full overflow-auto">
          <img
            src={document.fileUrl || "/placeholder.svg"}
            alt={document.name}
            className="max-w-full max-h-[70vh] object-contain transition-transform"
            style={{
              transform: `scale(${zoom / 100}) rotate(${rotation}deg)`,
              transformOrigin: "center center",
            }}
            onLoad={() => setIsLoading(false)}
          />
        </div>
      )
    }

    if (document.fileType === "application/pdf") {
      return (
        <iframe
          src={`${document.fileUrl}#toolbar=0&zoom=${zoom / 100}`}
          className="w-full h-[70vh]"
          onLoad={() => setIsLoading(false)}
        />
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
      <DialogContent className="max-w-5xl w-[95vw]" ref={containerRef}>
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle className="truncate max-w-[80%]">{document.name}</DialogTitle>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>

        {(document.fileType.startsWith("image/") || document.fileType === "application/pdf") && (
          <div className="flex items-center justify-between mb-4 px-2">
            <div className="flex items-center space-x-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="outline" size="icon" onClick={handleZoomOut}>
                      <ZoomOut className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Diminuir</TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <div className="w-32">
                <Slider value={[zoom]} min={25} max={300} step={25} onValueChange={(value) => setZoom(value[0])} />
              </div>

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="outline" size="icon" onClick={handleZoomIn}>
                      <ZoomIn className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Aumentar</TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <span className="text-sm text-muted-foreground w-12">{zoom}%</span>
            </div>

            <div className="flex items-center space-x-2">
              {document.fileType.startsWith("image/") && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="outline" size="icon" onClick={handleRotate}>
                        <RotateCw className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Girar</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="outline" size="icon" onClick={toggleFullscreen}>
                      {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>{isFullscreen ? "Sair da tela cheia" : "Tela cheia"}</TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="outline" size="icon" onClick={handleDownload}>
                      <Download className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Baixar</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        )}

        <div className="relative">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-10">
              <div className="flex flex-col items-center">
                <Skeleton className="h-40 w-40 rounded-md mb-4" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>
          )}
          {renderContent()}
        </div>
      </DialogContent>
    </Dialog>
  )
}
