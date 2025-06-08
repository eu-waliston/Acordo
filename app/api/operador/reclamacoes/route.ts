import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { db } from "@/lib/db"

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ message: "Não autorizado" }, { status: 401 })
    }

    // Verificar se o usuário é um operador
    const user = await db.user.findUnique({
      where: { email: session.user.email as string },
      include: { operator: true },
    })

    if (!user || !user.operator || user.role !== "OPERATOR") {
      return NextResponse.json({ message: "Acesso negado" }, { status: 403 })
    }

    // Buscar reclamações do operador
    const reclamacoes = await db.reclamacao.findMany({
      where: { operadorId: user.operator.id },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json({ reclamacoes })
  } catch (error) {
    console.error("Erro ao buscar reclamações:", error)
    return NextResponse.json({ message: "Erro interno do servidor" }, { status: 500 })
  }
}
