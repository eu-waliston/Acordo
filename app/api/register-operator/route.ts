import { NextResponse } from "next/server"
import { hash } from "bcrypt"
import { db } from "@/lib/db"
import { z } from "zod"

const registerSchema = z.object({
  companyName: z.string().min(3, "O nome da empresa deve ter pelo menos 3 caracteres"),
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres"),
})

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { companyName, email, password } = registerSchema.parse(body)

    // Verificar se o e-mail já está em uso
    const existingUser = await db.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return NextResponse.json({ message: "Este e-mail já está em uso." }, { status: 400 })
    }

    // Criar o usuário e o operador
    const hashedPassword = await hash(password, 10)

    const user = await db.user.create({
      data: {
        email,
        hashedPassword,
        name: companyName,
        role: "OPERATOR",
        operator: {
          create: {
            companyName,
          },
        },
      },
      include: {
        operator: true,
      },
    })

    return NextResponse.json(
      {
        message: "Conta criada com sucesso",
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          operatorId: user.operator?.id,
        },
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Erro ao registrar operador:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json({ message: "Dados inválidos", errors: error.errors }, { status: 400 })
    }

    return NextResponse.json({ message: "Erro interno do servidor" }, { status: 500 })
  }
}
