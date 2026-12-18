import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { db } from "@/lib/db"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
  }

  let databaseStatus: "online" | "offline" = "offline"
  try {
    await db.$queryRaw`SELECT 1`
    databaseStatus = "online"
  } catch (error) {
    console.error("Verificação de banco de dados falhou:", error)
  }

  const memory = process.memoryUsage()
  const memoryUsage = Math.min(100, Math.round((memory.heapUsed / Math.max(memory.heapTotal, 1)) * 100))
  const status = databaseStatus === "online" ? "online" : "degraded"

  return NextResponse.json({
    status,
    uptimeSeconds: Math.floor(process.uptime()),
    memoryUsage,
    memoryUsedMb: Math.round(memory.heapUsed / 1024 / 1024),
    memoryTotalMb: Math.round(memory.heapTotal / 1024 / 1024),
    databaseStatus,
    apiStatus: "online",
    lastChecked: new Date().toISOString(),
  })
}
