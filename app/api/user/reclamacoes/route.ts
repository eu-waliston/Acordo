import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { db } from "@/lib/db"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id || session.user.role !== "BETTOR") {
    return NextResponse.json({ message: "Não autorizado" }, { status: 401 })
  }

  try {
    const bettor = await db.bettor.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    })
    if (!bettor) return NextResponse.json({ reclamacoes: [] })

    const reclamacoes = await db.reclamacao.findMany({
      where: { bettorId: bettor.id },
      select: {
        id: true,
        numeroReclamacao: true,
        status: true,
        createdAt: true,
        detalhes: true,
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json({ reclamacoes })
  } catch (error) {
    console.error("Erro ao buscar reclamações do apostador:", error)
    return NextResponse.json({ message: "Não foi possível carregar suas reclamações." }, { status: 500 })
  }
}
