import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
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
    const updatedReclamacao = await db.reclamacao.update({
      where: { id: id },
      data: { valorAutorizado },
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
