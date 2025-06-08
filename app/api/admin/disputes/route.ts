import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { db } from "@/lib/prisma"

export async function GET(request: Request) {
  try {
    // Verificar autenticação
    const session = await getServerSession(authOptions)

    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    // Obter parâmetros da URL
    const { searchParams } = new URL(request.url)
    const limit = searchParams.get("limit") ? Number.parseInt(searchParams.get("limit")!) : undefined

    // Buscar disputas no banco de dados
    const disputes = await db.dispute.findMany({
      select: {
        id: true,
        judicialProcessNumber: true,
        status: true,
        createdAt: true,
        bettor: {
          select: {
            user: {
              select: {
                name: true,
              },
            },
          },
        },
        operator: {
          select: {
            user: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      ...(limit ? { take: limit } : {}),
    })

    return NextResponse.json(disputes)
  } catch (error) {
    console.error("Erro ao buscar disputas:", error)
    return NextResponse.json({ error: "Erro ao buscar disputas" }, { status: 500 })
  }
}
