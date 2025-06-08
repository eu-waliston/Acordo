import { PrismaClient } from "@prisma/client"

// Declaração para o objeto global
declare global {
  var prisma: PrismaClient | undefined
}

// Função para criar uma nova instância do PrismaClient
function createPrismaClient() {
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  })
}

// Exporta o cliente Prisma, usando o global em desenvolvimento para evitar múltiplas instâncias
export const db: PrismaClient = globalThis.prisma || createPrismaClient()

// Atribui o cliente Prisma ao objeto global em desenvolvimento
if (process.env.NODE_ENV !== "production") {
  globalThis.prisma = db
}
