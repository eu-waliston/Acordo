import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { db } from "@/lib/db"

export async function GET(req: Request) {
  try {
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

    // Buscar todos os operadores
    const operadores = await db.operator.findMany({
      include: {
        user: {
          select: {
            email: true,
            name: true,
          },
        },
      },
      orderBy: { companyName: "asc" },
    })

    // Formatar os dados para a resposta
    const formattedOperadores = operadores.map((operador) => ({
      id: operador.id,
      companyName: operador.companyName,
      email: operador.user.email,
      name: operador.user.name,
    }))

    return NextResponse.json({ operadores: formattedOperadores })
  } catch (error) {
    console.error("Erro ao buscar operadores:", error)
    return NextResponse.json({ message: "Erro interno do servidor" }, { status: 500 })
  }
}
