import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { db } from "@/lib/db"

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const { consent, version } = body

    if (typeof consent !== "boolean") {
      return NextResponse.json({ error: "Parâmetro de consentimento inválido" }, { status: 400 })
    }

    // Atualizar o consentimento do usuário
    await db.user.update({
      where: {
        id: session.user.id,
      },
      data: {
        lgpdConsent: consent,
        lgpdConsentDate: consent ? new Date() : null,
        lgpdConsentVersion: consent ? version || "1.0" : null,
      },
    })

    return NextResponse.json({
      message: consent ? "Consentimento registrado com sucesso" : "Consentimento removido com sucesso",
    })
  } catch (error) {
    console.error("Erro ao atualizar consentimento LGPD:", error)
    return NextResponse.json({ error: "Erro ao atualizar consentimento LGPD" }, { status: 500 })
  }
}
