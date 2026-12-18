import { NextResponse } from "next/server"
import { hash } from "bcryptjs"
import { z } from "zod"
import { db } from "@/lib/db"
import { enforceRateLimit } from "@/lib/rate-limit"

const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(128),
  lgpdConsent: z.literal(true),
})

export async function POST(request: Request) {
  const ipLimit = await enforceRateLimit(request.headers, { scope: "register-bettor-ip", limit: 5, windowSeconds: 3600 })
  if (ipLimit) return ipLimit

  const parsed = registerSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Dados inválidos. Confira os campos e aceite a política de privacidade.", errors: parsed.error.flatten() },
      { status: 400 },
    )
  }

  const { name, email, password } = parsed.data
  const normalizedEmail = email.toLowerCase()
  const emailLimit = await enforceRateLimit(request.headers, { scope: "register-email", identity: normalizedEmail, limit: 3, windowSeconds: 86400 })
  if (emailLimit) return emailLimit
  try {
    const existing = await db.user.findUnique({ where: { email: normalizedEmail }, select: { id: true } })
    if (existing) return NextResponse.json({ message: "Este e-mail já está cadastrado." }, { status: 409 })

    const hashedPassword = await hash(password, 12)
    const user = await db.user.create({
      data: {
        name,
        email: normalizedEmail,
        hashedPassword,
        role: "BETTOR",
        lgpdConsent: true,
        lgpdConsentDate: new Date(),
        lgpdConsentVersion: "1.0",
        bettor: { create: {} },
      },
      select: { id: true, name: true, email: true, role: true },
    })

    return NextResponse.json({ message: "Conta criada com sucesso.", user }, { status: 201 })
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return NextResponse.json({ message: "Este e-mail já está cadastrado." }, { status: 409 })
    }
    console.error("Falha ao cadastrar apostador:", error)
    return NextResponse.json({ message: "Não foi possível criar sua conta." }, { status: 500 })
  }
}
