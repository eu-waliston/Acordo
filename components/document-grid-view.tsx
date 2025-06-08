"use client"

import { useState } from "react"
import { Download, Eye, FileText, Grid, List, Trash2 } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { DocumentEdit } from "@/components/document-edit"
import { DocumentViewer } from "@/components/document-viewer"
import { Skeleton } from "@/components/ui/skeleton"
import { useToast } from "@/hooks/use-toast"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useSession } from "next-auth/react"
import { formatFileSize, getFileIcon, getFileTypeName } from "@/lib/file-utils"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Badge } from "@/components/ui/badge"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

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

interface DocumentGridViewProps {
  documents: Document[]
  disputeId: string
  isLoading: boolean
  onDelete: (documentId: string) => Promise<void>
  onEditSuccess: (updatedDocument: Document) => void
}

export function DocumentGridView({ documents, disputeId, isLoading, onDelete, onEditSuccess }: DocumentGridViewProps) {
  const { toast } = useToast()
  const { data: session } = useSession()
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [documentToDelete, setDocumentToDelete] = useState<string | null>(null)
  const [viewingDocument, setViewingDocument] = useState<Document | null>(null)

  const canViewDocument = (fileType: string) => {
    return fileType.startsWith("image/") || fileType === "application/pdf"
  }

  const canDeleteDocument = (document: Document) => {
    if (!session?.user) return false
    return session.user.id === document.uploader.id || session.user.role === "ADMIN"
  }

  const handleDownload = (document: Document) => {
    try {
      window.open(document.fileUrl, "_blank")
      toast({
        title: "Download iniciado",
        description: `O download de ${document.name} foi iniciado`,
      })
    } catch (error) {
      toast({
        title: "Erro ao baixar documento",
        description: "Não foi possível baixar o documento",
        variant: "destructive",
      })
    }
  }

  if (isLoading) {
    return viewMode === "grid" ? (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <Card key={index} className="overflow-hidden">
            <div className="aspect-square bg-muted flex items-center justify-center">
              <Skeleton className="h-16 w-16 rounded" />
            </div>
            <CardContent className="p-4">
              <Skeleton className="h-4 w-3/4 mb-2" />
              <Skeleton className="h-3 w-1/2" />
            </CardContent>
            <CardFooter className="p-4 pt-0 flex justify-between">
              <Skeleton className="h-8 w-8 rounded-full" />
              <Skeleton className="h-8 w-8 rounded-full" />
            </CardFooter>
          </Card>
        ))}
      </div>
    ) : (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <Card key={index}>
            <div className="p-4 flex items-center">
              <Skeleton className="h-10 w-10 rounded mr-4" />
              <div className="flex-1">
                <Skeleton className="h-5 w-1/3 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </div>
              <div className="flex space-x-2">
                <Skeleton className="h-8 w-8 rounded" />
                <Skeleton className="h-8 w-8 rounded" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    )
  }

  if (documents.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center p-6">
          <FileText className="h-12 w-12 text-muted-foreground" />
          <p className="mt-2 text-center text-muted-foreground">Nenhum documento encontrado para esta disputa.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <TooltipProvider>
      <>
        <div className="flex justify-end mb-4">
          <ToggleGroup
            type="single"
            value={viewMode}
            onValueChange={(value) => value && setViewMode(value as "grid" | "list")}
          >
            <ToggleGroupItem value="grid" aria-label="Visualização em grade">
              <Grid className="h-4 w-4" />
            </ToggleGroupItem>
            <ToggleGroupItem value="list" aria-label="Visualização em lista">
              <List className="h-4 w-4" />
            </ToggleGroupItem>
          </ToggleGroup>
        </div>

        {viewMode === "grid" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {documents.map((document) => (
              <Card key={document.id} className="overflow-hidden hover:shadow-md transition-shadow">
                <div
                  className="aspect-square bg-muted flex items-center justify-center cursor-pointer"
                  onClick={() => canViewDocument(document.fileType) && setViewingDocument(document)}
                >
                  {document.fileType.startsWith("image/") ? (
                    <img
                      src={document.fileUrl || "/placeholder.svg"}
                      alt={document.name}
                      className="object-cover w-full h-full"
                      onError={(e) => {
                        e.currentTarget.src = "/placeholder.svg"
                      }}
                    />
                  ) : (
                    <div className="text-6xl">{getFileIcon(document.fileType)}</div>
                  )}
                </div>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium truncate" title={document.name}>
                      {document.name}
                    </h3>
                    <Badge variant="outline" className="ml-2 shrink-0">
                      {getFileTypeName(document.fileType).split(" ")[0]}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(document.uploadedAt), {
                      locale: ptBR,
                      addSuffix: true,
                    })}
                    {" • "}
                    {formatFileSize(document.fileSize)}
                  </p>
                  {document.description && (
                    <p className="text-sm mt-2 line-clamp-2" title={document.description}>
                      {document.description}
                    </p>
                  )}
                </CardContent>
                <CardFooter className="p-4 pt-0 flex justify-between">
                  <div className="flex space-x-2">
                    {canViewDocument(document.fileType) && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="sm" onClick={() => setViewingDocument(document)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Visualizar</TooltipContent>
                      </Tooltip>
                    )}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="sm" onClick={() => handleDownload(document)}>
                          <Download className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Baixar</TooltipContent>
                    </Tooltip>
                  </div>
                  {canDeleteDocument(document) && (
                    <div className="flex space-x-2">
                      <DocumentEdit document={document} disputeId={disputeId} onSuccess={onEditSuccess} />
                      <AlertDialog
                        open={documentToDelete === document.id}
                        onOpenChange={(open) => {
                          if (!open) setDocumentToDelete(null)
                        }}
                      >
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="sm" onClick={() => setDocumentToDelete(document.id)}>
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Excluir documento</AlertDialogTitle>
                            <AlertDialogDescription>
                              Tem certeza que deseja excluir este documento? Esta ação não pode ser desfeita.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => onDelete(document.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Excluir
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  )}
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {documents.map((document) => (
              <Card key={document.id} className="hover:bg-muted/50 transition-colors">
                <div className="p-4 flex items-center">
                  <div
                    className="h-12 w-12 flex items-center justify-center mr-4 bg-muted rounded cursor-pointer"
                    onClick={() => canViewDocument(document.fileType) && setViewingDocument(document)}
                  >
                    {document.fileType.startsWith("image/") ? (
                      <img
                        src={document.fileUrl || "/placeholder.svg"}
                        alt={document.name}
                        className="object-cover w-full h-full rounded"
                        onError={(e) => {
                          e.currentTarget.src = "/placeholder.svg"
                        }}
                      />
                    ) : (
                      <div className="text-2xl">{getFileIcon(document.fileType)}</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0 mr-4">
                    <div className="flex items-center">
                      <h3 className="font-medium truncate" title={document.name}>
                        {document.name}
                      </h3>
                      <Badge variant="outline" className="ml-2 shrink-0">
                        {getFileTypeName(document.fileType).split(" ")[0]}
                      </Badge>
                    </div>
                    <div className="flex text-xs text-muted-foreground">
                      <span>
                        {formatDistanceToNow(new Date(document.uploadedAt), {
                          locale: ptBR,
                          addSuffix: true,
                        })}
                      </span>
                      <span className="mx-1">•</span>
                      <span>{formatFileSize(document.fileSize)}</span>
                      <span className="mx-1">•</span>
                      <span>Por {document.uploader.name}</span>
                    </div>
                    {document.description && (
                      <p className="text-sm mt-1 line-clamp-1" title={document.description}>
                        {document.description}
                      </p>
                    )}
                  </div>
                  <div className="flex space-x-2">
                    {canViewDocument(document.fileType) && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="sm" onClick={() => setViewingDocument(document)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Visualizar</TooltipContent>
                      </Tooltip>
                    )}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="sm" onClick={() => handleDownload(document)}>
                          <Download className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Baixar</TooltipContent>
                    </Tooltip>
                    {canDeleteDocument(document) && (
                      <>
                        <DocumentEdit document={document} disputeId={disputeId} onSuccess={onEditSuccess} />
                        <AlertDialog
                          open={documentToDelete === document.id}
                          onOpenChange={(open) => {
                            if (!open) setDocumentToDelete(null)
                          }}
                        >
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="sm" onClick={() => setDocumentToDelete(document.id)}>
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Excluir documento</AlertDialogTitle>
                              <AlertDialogDescription>
                                Tem certeza que deseja excluir este documento? Esta ação não pode ser desfeita.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => onDelete(document.id)}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                Excluir
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {viewingDocument && (
          <DocumentViewer
            document={viewingDocument}
            isOpen={!!viewingDocument}
            onClose={() => setViewingDocument(null)}
          />
        )}
      </>
    </TooltipProvider>
  )
}
