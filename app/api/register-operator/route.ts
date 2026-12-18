import { NextResponse } from "next/server"
import { hash } from "bcryptjs"
import { z } from "zod"
import { db } from "@/lib/db"
import { enforceRateLimit } from "@/lib/rate-limit"

const registerSchema = z.object({
  companyName: z.string().trim().min(3).max(160),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(128),
  lgpdConsent: z.literal(true),
})

export async function POST(request: Request) {
  const ipLimit = await enforceRateLimit(request.headers, { scope: "register-operator-ip", limit: 3, windowSeconds: 3600 })
  if (ipLimit) return ipLimit

  const parsed = registerSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Dados inválidos. Confira os campos e aceite a política de privacidade.", errors: parsed.error.flatten() },
      { status: 400 },
    )
  }

  const { companyName, email, password } = parsed.data
  const normalizedEmail = email.toLowerCase()
  const emailLimit = await enforceRateLimit(request.headers, { scope: "register-operator-email", identity: normalizedEmail, limit: 2, windowSeconds: 86400 })
  if (emailLimit) return emailLimit
  try {
    const existing = await db.user.findUnique({ where: { email: normalizedEmail }, select: { id: true } })
    if (existing) return NextResponse.json({ message: "Este e-mail já está cadastrado." }, { status: 409 })

    const hashedPassword = await hash(password, 12)
    const user = await db.user.create({
      data: {
        name: companyName,
        email: normalizedEmail,
        hashedPassword,
        role: "OPERATOR",
        lgpdConsent: true,
        lgpdConsentDate: new Date(),
        lgpdConsentVersion: "1.0",
        operator: { create: { companyName } },
      },
      include: { operator: { select: { id: true } } },
    })

    return NextResponse.json({
      message: "Conta de operador criada com sucesso.",
      user: { id: user.id, name: user.name, email: user.email, role: user.role, operatorId: user.operator?.id },
    }, { status: 201 })
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return NextResponse.json({ message: "Este e-mail já está cadastrado." }, { status: 409 })
    }
    console.error("Falha ao cadastrar operador:", error)
    return NextResponse.json({ message: "Não foi possível criar a conta de operador." }, { status: 500 })
  }
}
