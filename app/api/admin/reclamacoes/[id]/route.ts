import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { z } from "zod"

const complaintStatuses = [
  "Em andamento",
  "Recebida",
  "Em análise",
  "Aguardando empresa",
  "Aguardando consumidor",
  "Em mediação",
  "Resolvida",
  "Encerrada",
  "Arquivada",
  "Encerrado",
  "Acordo Proposto",
] as const

const updateSchema = z.object({
  numeroReclamacao: z.string().min(1).optional(),
  orgao: z.string().min(1).optional(),
  status: z.enum(complaintStatuses).optional(),
  valorEstimado: z.number().min(0).optional(),
  operadorId: z.string().min(1).nullable().optional(),
})

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return { response: NextResponse.json({ message: "Não autorizado" }, { status: 401 }) }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, role: true },
  })
  if (!user || user.role !== "ADMIN") {
    return { response: NextResponse.json({ message: "Acesso negado" }, { status: 403 }) }
  }
  return { user }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAdmin()
    if ("response" in auth) return auth.response

    const { id } = await params
    const parsed = updateSchema.safeParse(await request.json().catch(() => null))
    if (!parsed.success) {
      return NextResponse.json({ message: "Dados inválidos", errors: parsed.error.flatten() }, { status: 400 })
    }

    const data = parsed.data
    if (data.operadorId) {
      const operator = await db.operator.findUnique({
        where: { id: data.operadorId },
        select: { id: true, verificationStatus: true },
      })
      if (!operator) return NextResponse.json({ message: "Operador não encontrado" }, { status: 404 })
      if (operator.verificationStatus !== "VERIFIED") {
        return NextResponse.json({ message: "Só é possível encaminhar reclamações para operadores verificados." }, { status: 409 })
      }
    }

    const result = await db.$transaction(async (tx) => {
      const previous = await tx.reclamacao.findUnique({
        where: { id },
        include: { bettor: { include: { user: { select: { id: true } } } }, operador: { include: { user: { select: { id: true } } } } },
      })
      if (!previous) return null

      const updated = await tx.reclamacao.update({ where: { id }, data })
      const changedFields = Object.keys(data)

      if (data.status && data.status !== previous.status) {
        await tx.reclamacaoMovimentacao.create({
          data: {
            reclamacaoId: id,
            autorId: auth.user.id,
            tipo: "STATUS",
            statusAnterior: previous.status,
            statusNovo: data.status,
            descricao: `Status alterado de "${previous.status}" para "${data.status}".`,
          },
        })

        const recipients = new Set<string>()
        if (previous.bettor?.user.id) recipients.add(previous.bettor.user.id)
        if (previous.operador?.user.id) recipients.add(previous.operador.user.id)
        if (recipients.size) {
          await tx.notificacao.createMany({
            data: [...recipients].map((userId) => ({
              userId,
              reclamacaoId: id,
              titulo: "Atualização na sua reclamação",
              mensagem: `A reclamação ${previous.numeroReclamacao || id} agora está: ${data.status}.`,
            })),
          })
        }
      }

      await tx.auditLog.create({
        data: {
          actorId: auth.user.id,
          action: "COMPLAINT_UPDATED",
          entityType: "Reclamacao",
          entityId: id,
          metadata: { changedFields, previousStatus: previous.status, newStatus: updated.status },
        },
      })

      return updated
    })

    if (!result) return NextResponse.json({ message: "Reclamação não encontrada" }, { status: 404 })
    return NextResponse.json({ reclamacao: result })
  } catch (error) {
    console.error("Erro ao atualizar reclamação:", error)
    return NextResponse.json({ message: "Erro interno do servidor" }, { status: 500 })
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireAdmin()
    if ("response" in auth) return auth.response

    const { id } = await params
    const exists = await db.reclamacao.findUnique({ where: { id }, select: { id: true } })
    if (!exists) return NextResponse.json({ message: "Reclamação não encontrada" }, { status: 404 })

    const activeEvidenceCount = await db.reclamacaoAnexo.count({ where: { reclamacaoId: id, status: "ACTIVE" } })
    if (activeEvidenceCount > 0) {
      return NextResponse.json({ message: "Exclua as evidências vinculadas antes de excluir esta reclamação.", activeEvidenceCount }, { status: 409 })
    }

    await db.$transaction([
      db.auditLog.create({
        data: {
          actorId: auth.user.id,
          action: "COMPLAINT_DELETED",
          entityType: "Reclamacao",
          entityId: id,
        },
      }),
      db.reclamacao.delete({ where: { id } }),
    ])

    return NextResponse.json({ message: "Reclamação excluída com sucesso" })
  } catch (error) {
    console.error("Erro ao excluir reclamação:", error)
    return NextResponse.json({ message: "Erro interno do servidor" }, { status: 500 })
  }
}
