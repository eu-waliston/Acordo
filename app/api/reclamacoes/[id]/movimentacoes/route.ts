import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ message: "Não autorizado" }, { status: 401 })

  const { id } = await params
  const complaint = await db.reclamacao.findUnique({
    where: { id },
    select: {
      id: true,
      bettor: { select: { userId: true } },
      operador: { select: { userId: true } },
    },
  })
  if (!complaint) return NextResponse.json({ message: "Reclamação não encontrada" }, { status: 404 })

  const isAdmin = session.user.role === "ADMIN"
  const isBettor = complaint.bettor?.userId === session.user.id
  const isOperator = complaint.operador?.userId === session.user.id
  if (!isAdmin && !isBettor && !isOperator) {
    return NextResponse.json({ message: "Acesso negado" }, { status: 403 })
  }

  const movimentacoes = await db.reclamacaoMovimentacao.findMany({
    where: { reclamacaoId: id },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      tipo: true,
      statusAnterior: true,
      statusNovo: true,
      descricao: true,
      createdAt: true,
      autor: { select: { name: true, role: true } },
    },
  })

  return NextResponse.json({ movimentacoes })
}
