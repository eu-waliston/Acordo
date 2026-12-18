import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { db } from "@/lib/db"
import { z } from "zod"

const updateSchema = z.object({
  numeroReclamacao: z.string().min(1, "Número da reclamação é obrigatório").optional(),
  orgao: z.string().min(1, "Órgão é obrigatório").optional(),
  status: z.string().min(1, "Status é obrigatório").optional(),
  valorEstimado: z.number().min(0, "Valor estimado deve ser maior ou igual a zero").optional(),
  operadorId: z.string().min(1, "Operador é obrigatório").optional(),
})

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ message: "Não autorizado" }, { status: 401 })
    }

    // Verificar se o usuário é um administrador
    const user = await db.user.findUnique({
      where: { email: session.user.email as string },
    })

    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ message: "Acesso negado" }, { status: 403 })
    }

    const body = await req.json()
    const updateData = updateSchema.parse(body)

    // Verificar se a reclamação existe
    const reclamacao = await db.reclamacao.findUnique({
      where: { id: id },
    })

    if (!reclamacao) {
      return NextResponse.json({ message: "Reclamação não encontrada" }, { status: 404 })
    }

    // Se operadorId estiver presente, verificar se o operador existe
    if (updateData.operadorId) {
      const operador = await db.operator.findUnique({
        where: { id: updateData.operadorId },
      })

      if (!operador) {
        return NextResponse.json({ message: "Operador não encontrado" }, { status: 404 })
      }
    }

    // Atualizar a reclamação
    const updatedReclamacao = await db.reclamacao.update({
      where: { id: id },
      data: updateData,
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

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ message: "Não autorizado" }, { status: 401 })
    }

    // Verificar se o usuário é um administrador
    const user = await db.user.findUnique({
      where: { email: session.user.email as string },
    })

    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ message: "Acesso negado" }, { status: 403 })
    }

    // Verificar se a reclamação existe
    const reclamacao = await db.reclamacao.findUnique({
      where: { id: id },
    })

    if (!reclamacao) {
      return NextResponse.json({ message: "Reclamação não encontrada" }, { status: 404 })
    }

    // Excluir a reclamação
    await db.reclamacao.delete({
      where: { id: id },
    })

    return NextResponse.json({ message: "Reclamação excluída com sucesso" }, { status: 200 })
  } catch (error) {
    console.error("Erro ao excluir reclamação:", error)
    return NextResponse.json({ message: "Erro interno do servidor" }, { status: 500 })
  }
}
