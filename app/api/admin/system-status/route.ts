import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    // Em um ambiente real, você buscaria essas informações de um serviço de monitoramento
    // Aqui estamos apenas simulando dados para demonstração
    const systemStatus = {
      status: "online" as const,
      uptime: 99.98,
      memoryUsage: 45,
      cpuUsage: 30,
      databaseStatus: "online" as const,
      apiStatus: "online" as const,
      lastChecked: new Date().toISOString(),
    }

    return NextResponse.json(systemStatus)
  } catch (error) {
    console.error("Erro ao buscar status do sistema:", error)
    return NextResponse.json({ error: "Erro ao buscar status do sistema" }, { status: 500 })
  }
}
