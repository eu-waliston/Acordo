import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { z } from "zod"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

const verificationSchema = z.object({
  operatorId: z.string().min(1),
  verificationStatus: z.enum(["PENDING", "UNDER_REVIEW", "VERIFIED", "REJECTED"]),
  verificationNotes: z.string().trim().max(2000).optional(),
})

async function getAdminId() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return null
  const user = await db.user.findUnique({ where: { id: session.user.id }, select: { id: true, role: true } })
  return user?.role === "ADMIN" ? user.id : null
}

export async function GET() {
  try {
    const adminId = await getAdminId()
    if (!adminId) return NextResponse.json({ message: "Acesso negado" }, { status: 403 })

    const operadores = await db.operator.findMany({
      include: { user: { select: { email: true, name: true } } },
      orderBy: { companyName: "asc" },
    })

    return NextResponse.json({
      operadores: operadores.map((operator) => ({
        id: operator.id,
        companyName: operator.companyName,
        email: operator.user.email,
        name: operator.user.name,
        verificationStatus: operator.verificationStatus,
        verifiedAt: operator.verifiedAt,
        verificationNotes: operator.verificationNotes,
      })),
    })
  } catch (error) {
    console.error("Erro ao buscar operadores:", error)
    return NextResponse.json({ message: "Erro interno do servidor" }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const adminId = await getAdminId()
    if (!adminId) return NextResponse.json({ message: "Acesso negado" }, { status: 403 })

    const parsed = verificationSchema.safeParse(await request.json().catch(() => null))
    if (!parsed.success) {
      return NextResponse.json({ message: "Dados inválidos", errors: parsed.error.flatten() }, { status: 400 })
    }

    const { operatorId, verificationStatus, verificationNotes } = parsed.data
    const operator = await db.operator.findUnique({ where: { id: operatorId }, select: { id: true, verificationStatus: true, userId: true } })
    if (!operator) return NextResponse.json({ message: "Operador não encontrado" }, { status: 404 })

    const verifiedAt = verificationStatus === "VERIFIED" ? new Date() : null
    const updated = await db.$transaction(async (tx) => {
      const result = await tx.operator.update({
        where: { id: operatorId },
        data: { verificationStatus, verificationNotes: verificationNotes || null, verifiedAt },
        select: { id: true, companyName: true, verificationStatus: true, verifiedAt: true, verificationNotes: true },
      })

      await tx.auditLog.create({
        data: {
          actorId: adminId,
          action: "OPERATOR_VERIFICATION_CHANGED",
          entityType: "Operator",
          entityId: operatorId,
          metadata: { previousStatus: operator.verificationStatus, newStatus: verificationStatus },
        },
      })

      if (operator.verificationStatus !== verificationStatus) {
        await tx.notificacao.create({
          data: {
            userId: operator.userId,
            titulo: "Atualização da verificação da empresa",
            mensagem: `O status de verificação da sua empresa foi atualizado para: ${verificationStatus}.`,
          },
        })
      }
      return result
    })

    return NextResponse.json({ operator: updated })
  } catch (error) {
    console.error("Erro ao atualizar verificação do operador:", error)
    return NextResponse.json({ message: "Erro interno do servidor" }, { status: 500 })
  }
}
