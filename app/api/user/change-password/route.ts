import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { db } from "@/lib/prisma"
import { compare, hash } from "bcryptjs"

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const { currentPassword, newPassword } = body

    // Verificar se as senhas foram fornecidas
    if (!currentPassword || !newPassword) {
      return NextResponse.json({ message: "Todos os campos são obrigatórios" }, { status: 400 })
    }

    // Buscar o usuário
    const user = await db.user.findUnique({
      where: {
        id: session.user.id,
      },
      select: {
        id: true,
        hashedPassword: true,
      },
    })

    if (!user || !user.hashedPassword) {
      return NextResponse.json({ message: "Usuário não encontrado" }, { status: 404 })
    }

    // Verificar se a senha atual está correta
    const isPasswordValid = await compare(currentPassword, user.hashedPassword)

    if (!isPasswordValid) {
      return NextResponse.json({ message: "Senha atual incorreta" }, { status: 400 })
    }

    // Hash da nova senha
    const hashedPassword = await hash(newPassword, 10)

    // Atualizar a senha
    await db.user.update({
      where: {
        id: user.id,
      },
      data: {
        hashedPassword,
      },
    })

    return NextResponse.json({ message: "Senha alterada com sucesso" }, { status: 200 })
  } catch (error) {
    console.error("Erro ao alterar senha:", error)
    return NextResponse.json({ message: "Erro ao alterar senha" }, { status: 500 })
  }
}
