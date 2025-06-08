import { NextResponse } from "next/server"
import { hash } from "bcryptjs"
import { db } from "@/lib/db"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, email, password, role, lgpdConsent } = body

    // Verificar se o email já está em uso
    const existingUser = await db.user.findUnique({
      where: {
        email,
      },
    })

    if (existingUser) {
      return NextResponse.json({ message: "Email já está em uso" }, { status: 400 })
    }

    // Verificar se o consentimento LGPD foi fornecido
    if (!lgpdConsent) {
      return NextResponse.json(
        { message: "É necessário aceitar a política de privacidade para criar uma conta" },
        { status: 400 },
      )
    }

    // Hash da senha
    const hashedPassword = await hash(password, 10)

    // Criar o usuário
    const user = await db.user.create({
      data: {
        name,
        email,
        hashedPassword,
        role,
        lgpdConsent: true,
        lgpdConsentDate: new Date(),
        lgpdConsentVersion: "1.0",
      },
    })

    // Criar o perfil de apostador ou operador com base na função
    if (role === "BETTOR") {
      await db.bettor.create({
        data: {
          userId: user.id,
        },
      })
    } else if (role === "OPERATOR") {
      await db.operator.create({
        data: {
          userId: user.id,
        },
      })
    }

    return NextResponse.json({
      message: "Usuário registrado com sucesso",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    })
  } catch (error) {
    console.error("Erro ao registrar usuário:", error)
    return NextResponse.json({ message: "Erro ao registrar usuário" }, { status: 500 })
  }
}
