import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { db } from "@/lib/db"
import { z } from "zod"

const reclamacaoSchema = z.object({
  numeroReclamacao: z.string().min(1, "Número da reclamação é obrigatório"),
  orgao: z.string().min(1, "Órgão é obrigatório"),
  status: z.string().min(1, "Status é obrigatório"),
  valorEstimado: z.number().min(0, "Valor estimado deve ser maior ou igual a zero"),
  operadorId: z.string().min(1, "Operador é obrigatório"),
})

export async function POST(req: Request) {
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

    const body = await req.json()
    const { numeroReclamacao, orgao, status, valorEstimado, operadorId } = reclamacaoSchema.parse(body)

    // Verificar se o operador existe
    const operador = await db.operator.findUnique({
      where: { id: operadorId },
    })

    if (!operador) {
      return NextResponse.json({ message: "Operador não encontrado" }, { status: 404 })
    }

    // Criar a reclamação
    const reclamacao = await db.reclamacao.create({
      data: {
        numeroReclamacao,
        orgao,
        status,
        valorEstimado,
        operadorId,
      },
    })

    return NextResponse.json({ message: "Reclamação criada com sucesso", reclamacao }, { status: 201 })
  } catch (error) {
    console.error("Erro ao criar reclamação:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json({ message: "Dados inválidos", errors: error.errors }, { status: 400 })
    }

    return NextResponse.json({ message: "Erro interno do servidor" }, { status: 500 })
  }
}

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

    // Buscar todas as reclamações
    const reclamacoes = await db.reclamacao.findMany({
      include: {
        operador: {
          include: {
            user: {
              select: {
                email: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    // Formatar os dados para a resposta
    const formattedReclamacoes = reclamacoes.map((reclamacao) => ({
      id: reclamacao.id,
      numeroReclamacao: reclamacao.numeroReclamacao,
      orgao: reclamacao.orgao,
      status: reclamacao.status,
      valorEstimado: reclamacao.valorEstimado,
      valorAutorizado: reclamacao.valorAutorizado,
      detalhes: reclamacao.detalhes,
      operador: reclamacao.operador
        ? {
            id: reclamacao.operador.id,
            companyName: reclamacao.operador.companyName,
            email: reclamacao.operador.user.email,
          }
        : null,
      createdAt: reclamacao.createdAt,
      updatedAt: reclamacao.updatedAt,
    }))

    return NextResponse.json({ reclamacoes: formattedReclamacoes })
  } catch (error) {
    console.error("Erro ao buscar reclamações:", error)
    return NextResponse.json({ message: "Erro interno do servidor" }, { status: 500 })
  }
}
