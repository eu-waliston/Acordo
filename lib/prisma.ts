// Compatibilidade com imports antigos. A aplicação mantém uma única instância Prisma.
export { db } from "@/lib/db"

import { db } from "@/lib/db"

export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    await db.$queryRaw`SELECT 1`
    return true
  } catch (error) {
    console.error("Falha ao verificar conexão com o banco de dados:", error)
    return false
  }
}
