import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { db } from "@/lib/prisma"

export async function PATCH(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const { name, email, phone } = body

    // Verificar se o email já está em uso por outro usuário
    if (email) {
      const existingUser = await db.user.findUnique({
        where: {
          email,
        },
      })

      if (existingUser && existingUser.id !== session.user.id) {
        return NextResponse.json({ message: "Este email já está em uso" }, { status: 400 })
      }
    }

    // Atualizar o usuário
    const updatedUser = await db.user.update({
      where: {
        id: session.user.id,
      },
      data: {
        name: name || undefined,
        email: email || undefined,
        phone: phone || undefined,
      },
    })

    return NextResponse.json(
      {
        message: "Perfil atualizado com sucesso",
        user: {
          id: updatedUser.id,
          name: updatedUser.name,
          email: updatedUser.email,
          phone: updatedUser.phone,
        },
      },
      { status: 200 },
    )
  } catch (error) {
    console.error("Erro ao atualizar perfil:", error)
    return NextResponse.json({ message: "Erro ao atualizar perfil" }, { status: 500 })
  }
}
