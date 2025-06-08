import { NextResponse } from "next/server"
import { db } from "@/lib/prisma"

export async function GET() {
  try {
    // Verificar conexão com o banco de dados
    await db.$queryRaw`SELECT 1`

    return NextResponse.json(
      {
        status: "ok",
        timestamp: new Date().toISOString(),
        database: "connected",
        environment: process.env.NODE_ENV,
      },
      { status: 200 },
    )
  } catch (error) {
    console.error("Erro na verificação de saúde:", error)

    return NextResponse.json(
      {
        status: "error",
        timestamp: new Date().toISOString(),
        database: "disconnected",
        environment: process.env.NODE_ENV,
        error: process.env.NODE_ENV === "development" ? String(error) : "Internal server error",
      },
      { status: 500 },
    )
  }
}
