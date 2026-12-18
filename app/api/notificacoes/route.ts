import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { z } from "zod"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

const readSchema = z.object({ notificationId: z.string().min(1) })

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Não autorizado" }, { status: 401 })
  }

  const notificacoes = await db.notificacao.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      titulo: true,
      mensagem: true,
      lida: true,
      createdAt: true,
      reclamacaoId: true,
    },
  })

  return NextResponse.json({
    notificacoes,
    unreadCount: notificacoes.filter((item) => !item.lida).length,
  })
}

export async function PATCH(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Não autorizado" }, { status: 401 })
  }

  const parsed = readSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ message: "Notificação inválida." }, { status: 400 })
  }

  const result = await db.notificacao.updateMany({
    where: { id: parsed.data.notificationId, userId: session.user.id },
    data: { lida: true },
  })

  if (result.count === 0) {
    return NextResponse.json({ message: "Notificação não encontrada." }, { status: 404 })
  }

  return NextResponse.json({ message: "Notificação marcada como lida." })
}
