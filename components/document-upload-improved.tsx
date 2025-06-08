"use client"

import { useState, useCallback } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { FileUp, Loader2, Upload, X } from "lucide-react"
import { useForm } from "react-hook-form"
import { useDropzone } from "react-dropzone"
import * as z from "zod"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { Progress } from "@/components/ui/progress"
import { formatFileSize, getFileIcon, isAllowedFileType } from "@/lib/file-utils"

// Tamanho máximo de arquivo: 10MB
const MAX_FILE_SIZE = 10 * 1024 * 1024

// Tipos de arquivo permitidos
const ALLOWED_FILE_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/plain",
]

const formSchema = z.object({
  file: z
    .instanceof(File)
    .refine((file) => file.size <= MAX_FILE_SIZE, {
      message: `Tamanho máximo de arquivo excedido. Limite: ${MAX_FILE_SIZE / (1024 * 1024)}MB`,
    })
    .refine((file) => ALLOWED_FILE_TYPES.includes(file.type), {
      message: "Tipo de arquivo não permitido",
    }),
  description: z.string().optional(),
})

interface DocumentUploadImprovedProps {
  disputeId: string
  onSuccess?: () => void
}

export function DocumentUploadImproved({ disputeId, onSuccess }: DocumentUploadImprovedProps) {
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: "",
    },
  })

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0]

        // Verificar tamanho do arquivo
        if (file.size > MAX_FILE_SIZE) {
          toast({
            title: "Arquivo muito grande",
            description: `O tamanho máximo permitido é ${MAX_FILE_SIZE / (1024 * 1024)}MB`,
            variant: "destructive",
          })
          return
        }

        // Verificar tipo do arquivo
        if (!isAllowedFileType(file.type)) {
          toast({
            title: "Tipo de arquivo não permitido",
            description: "Por favor, selecione um arquivo em um formato suportado",
            variant: "destructive",
          })
          return
        }

        setSelectedFile(file)
        form.setValue("file", file)
      }
    },
    [form, toast],
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "application/vnd.ms-excel": [".xls"],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
      "text/plain": [".txt"],
    },
    maxFiles: 1,
  })

  const removeFile = () => {
    setSelectedFile(null)
    form.setValue("file", undefined as any)
  }

  const simulateProgress = () => {
    let progress = 0
    const interval = setInterval(() => {
      progress += Math.random() * 10
      if (progress > 95) {
        clearInterval(interval)
        progress = 95
      }
      setUploadProgress(progress)
    }, 200)

    return () => clearInterval(interval)
  }

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true)
    setUploadProgress(0)

    // Iniciar simulação de progresso
    const clearProgressSimulation = simulateProgress()

    try {
      const formData = new FormData()
      formData.append("file", values.file)
      if (values.description) {
        formData.append("description", values.description)
      }

      const response = await fetch(`/api/disputes/${disputeId}/documents`, {
        method: "POST",
        body: formData,
      })

      // Finalizar progresso
      setUploadProgress(100)
      clearProgressSimulation()

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Erro ao fazer upload do documento")
      }

      toast({
        title: "Documento enviado",
        description: "O documento foi enviado com sucesso",
      })

      form.reset()
      setSelectedFile(null)
      setOpen(false)

      if (onSuccess) {
        onSuccess()
      }
    } catch (error) {
      console.error(error)
      toast({
        title: "Erro ao enviar documento",
        description: error instanceof Error ? error.message : "Ocorreu um erro ao enviar o documento",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
      setUploadProgress(0)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-green-600 hover:bg-green-700">
          <FileUp className="mr-2 h-4 w-4" />
          Enviar Documento
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Enviar Documento</DialogTitle>
          <DialogDescription>
            Faça upload de documentos relacionados à disputa. Arraste e solte ou clique para selecionar.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="file"
              render={() => (
                <FormItem>
                  <FormLabel>Arquivo</FormLabel>
                  <FormControl>
                    <div className="flex flex-col items-center">
                      {!selectedFile ? (
                        <div
                          {...getRootProps()}
                          className={`border-2 border-dashed rounded-lg p-8 w-full text-center cursor-pointer transition-colors ${
                            isDragActive
                              ? "border-green-500 bg-green-50 dark:bg-green-950/20"
                              : "border-gray-300 hover:border-green-500"
                          }`}
                        >
                          <input {...getInputProps()} />
                          <Upload className="h-10 w-10 text-gray-400 mx-auto mb-4" />
                          {isDragActive ? (
                            <p>Solte o arquivo aqui...</p>
                          ) : (
                            <div>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                Arraste e solte um arquivo aqui, ou clique para selecionar
                              </p>
                              <p className="text-xs text-gray-500 mt-2">
                                Formatos aceitos: PDF, JPEG, PNG, WEBP, DOC, DOCX, XLS, XLSX, TXT
                              </p>
                              <p className="text-xs text-gray-500">Tamanho máximo: {MAX_FILE_SIZE / (1024 * 1024)}MB</p>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="w-full border rounded-lg p-4 relative">
                          <div className="flex items-center">
                            <div className="text-2xl mr-3">{getFileIcon(selectedFile.type)}</div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium truncate">{selectedFile.name}</p>
                              <p className="text-xs text-gray-500">{formatFileSize(selectedFile.size)}</p>
                            </div>
                            <Button type="button" variant="ghost" size="sm" onClick={removeFile} className="ml-2">
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição (opcional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Descreva o conteúdo do documento" className="resize-none" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {isLoading && (
              <div className="space-y-2">
                <Progress value={uploadProgress} className="h-2" />
                <p className="text-xs text-center text-gray-500">
                  {uploadProgress < 100 ? "Enviando..." : "Processando..."}
                </p>
              </div>
            )}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isLoading}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isLoading || !selectedFile} className="bg-green-600 hover:bg-green-700">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  "Enviar"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
