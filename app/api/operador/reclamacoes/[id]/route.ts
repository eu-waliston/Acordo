import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { z } from "zod"

const updateSchema = z.object({
  valorAutorizado: z.number().nullable(),
})

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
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
    if (user.operator.verificationStatus !== "VERIFIED") {
      return NextResponse.json({ message: "Sua empresa ainda não foi verificada pela equipe da Acordo." }, { status: 403 })
    }

    const body = await req.json()
    const { valorAutorizado } = updateSchema.parse(body)

    // Verificar se a reclamação existe e pertence ao operador
    const reclamacao = await db.reclamacao.findUnique({
      where: { id: id },
    })

    if (!reclamacao) {
      return NextResponse.json({ message: "Reclamação não encontrada" }, { status: 404 })
    }

    if (reclamacao.operadorId !== user.operator.id) {
      return NextResponse.json({ message: "Você não tem permissão para atualizar esta reclamação" }, { status: 403 })
    }

    // Atualizar o valor autorizado
    const updatedReclamacao = await db.$transaction(async (tx) => {
      const updated = await tx.reclamacao.update({
        where: { id },
        data: { valorAutorizado },
      })
      await tx.reclamacaoMovimentacao.create({
        data: {
          reclamacaoId: id,
          autorId: user.id,
          tipo: "OPERATOR_RESPONSE",
          descricao: "O operador atualizou o valor autorizado para a reclamação.",
        },
      })
      await tx.auditLog.create({
        data: {
          actorId: user.id,
          action: "COMPLAINT_OPERATOR_RESPONSE_UPDATED",
          entityType: "Reclamacao",
          entityId: id,
          metadata: { field: "valorAutorizado" },
        },
      })
      if (reclamacao.bettorId) {
        const bettor = await tx.bettor.findUnique({ where: { id: reclamacao.bettorId }, select: { userId: true } })
        if (bettor?.userId) {
          await tx.notificacao.create({
            data: {
              userId: bettor.userId,
              reclamacaoId: id,
              titulo: "Resposta da empresa recebida",
              mensagem: `A empresa atualizou a resposta da reclamação ${reclamacao.numeroReclamacao || id}.`,
            },
          })
        }
      }
      return updated
    })

    return NextResponse.json({ reclamacao: updatedReclamacao })
  } catch (error) {
    console.error("Erro ao atualizar reclamação:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json({ message: "Dados inválidos", errors: error.errors }, { status: 400 })
    }

    return NextResponse.json({ message: "Erro interno do servidor" }, { status: 500 })
  }
}
