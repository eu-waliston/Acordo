import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { db } from "@/lib/prisma"

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: userId } = await params
    const session = await getServerSession(authOptions)

    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const { isActive } = body

    // Verificar se o usuário existe
    const user = await db.user.findUnique({
      where: {
        id: userId,
      },
    })

    if (!user) {
      return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 })
    }

    // Não permitir desativar o próprio usuário
    if (userId === session.user.id && !isActive) {
      return NextResponse.json({ error: "Não é possível desativar seu próprio usuário" }, { status: 400 })
    }

    // Atualizar o status do usuário
    const updatedUser = await db.user.update({
      where: {
        id: userId,
      },
      data: {
        isActive,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
      },
    })

    return NextResponse.json(updatedUser)
  } catch (error) {
    console.error("Erro ao atualizar status do usuário:", error)
    return NextResponse.json({ error: "Erro ao atualizar status do usuário" }, { status: 500 })
  }
}
