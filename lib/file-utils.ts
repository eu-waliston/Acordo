/**
 * Formata o tamanho do arquivo para exibição
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/**
 * Retorna um emoji baseado no tipo de arquivo
 */
export function getFileIcon(fileType: string): string {
  if (fileType.startsWith("image/")) return "🖼️"
  if (fileType === "application/pdf") return "📄"
  if (fileType.includes("word")) return "📝"
  if (fileType.includes("excel")) return "📊"
  if (fileType === "text/plain") return "📃"
  return "📎"
}

/**
 * Verifica se o tipo de arquivo é permitido
 */
export function isAllowedFileType(fileType: string): boolean {
  const allowedTypes = [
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
  return allowedTypes.includes(fileType)
}

/**
 * Retorna a extensão do arquivo a partir do tipo MIME
 */
export function getFileExtension(fileType: string): string {
  const mimeToExt: Record<string, string> = {
    "application/pdf": "pdf",
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "application/msword": "doc",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
    "application/vnd.ms-excel": "xls",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
    "text/plain": "txt",
  }
  return mimeToExt[fileType] || "bin"
}

/**
 * Retorna um nome amigável para o tipo de arquivo
 */
export function getFileTypeName(fileType: string): string {
  const mimeToName: Record<string, string> = {
    "application/pdf": "PDF",
    "image/jpeg": "Imagem JPEG",
    "image/png": "Imagem PNG",
    "image/webp": "Imagem WebP",
    "application/msword": "Documento Word",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "Documento Word",
    "application/vnd.ms-excel": "Planilha Excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "Planilha Excel",
    "text/plain": "Texto",
  }
  return mimeToName[fileType] || "Arquivo"
}
