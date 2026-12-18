import { randomUUID } from "node:crypto"
import { NextResponse } from "next/server"
import { z } from "zod"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"
import { enforceRateLimit } from "@/lib/rate-limit"

const complaintSchema = z.object({
  nome: z.string().trim().min(3).max(120),
  email: z.string().trim().email().max(254),
  cpf: z.string().trim().max(14).optional(),
  titulo: z.string().trim().min(5).max(160),
  caseNumber: z.string().trim().max(80).optional(),
  cidade: z.string().trim().min(2).max(100),
  estado: z.string().trim().length(2),
  descricao: z.string().trim().min(20).max(10000),
  bookmaker: z.string().trim().min(2).max(160),
  tipo: z.string().trim().min(1).max(100),
})

export async function POST(request: Request) {
  const ipLimit = await enforceRateLimit(request.headers, { scope: "complaint-create-ip", limit: 8, windowSeconds: 3600 })
  if (ipLimit) return ipLimit

  try {
    const payload = complaintSchema.safeParse(await request.json())
    if (!payload.success) {
      return NextResponse.json(
        { message: "Confira os dados informados.", errors: payload.error.flatten() },
        { status: 400 },
      )
    }

    const data = payload.data
    const emailLimit = await enforceRateLimit(request.headers, { scope: "complaint-create-email", identity: data.email, limit: 4, windowSeconds: 86400 })
    if (emailLimit) return emailLimit

    const session = await getServerSession(authOptions)
    const bettor = session?.user?.role === "BETTOR" && session.user.id
      ? await db.bettor.findUnique({ where: { userId: session.user.id }, select: { id: true } })
      : null
    const operator = await db.operator.findFirst({
      where: { companyName: { equals: data.bookmaker, mode: "insensitive" }, verificationStatus: "VERIFIED" },
      select: { id: true },
    })

    const reclamacao = await db.$transaction(async (tx) => {
      const created = await tx.reclamacao.create({
      data: {
        numeroReclamacao: `CB-${randomUUID().slice(0, 8).toUpperCase()}`,
        status: "Em andamento",
        operadorId: operator?.id,
        bettorId: bettor?.id,
        detalhes: {
          nome: data.nome,
          email: data.email.toLowerCase(),
          cpf: data.cpf || null,
          titulo: data.titulo,
          caseNumber: data.caseNumber || null,
          cidade: data.cidade,
          estado: data.estado,
          descricao: data.descricao,
          bookmaker: data.bookmaker,
          tipo: data.tipo,
          userType: "apostador",
          notas: "",
        },
      },
      select: { id: true, numeroReclamacao: true, status: true, createdAt: true },
      })

      await tx.reclamacaoMovimentacao.create({
        data: {
          reclamacaoId: created.id,
          autorId: session?.user?.id || null,
          tipo: "CREATED",
          statusNovo: created.status,
          descricao: "Reclamação registrada na plataforma.",
        },
      })

      const recipients = new Set<string>()
      if (bettor?.id && session?.user?.id) recipients.add(session.user.id)
      if (operator?.id) {
        const operatorUser = await tx.operator.findUnique({ where: { id: operator.id }, select: { userId: true } })
        if (operatorUser?.userId) recipients.add(operatorUser.userId)
      }
      if (recipients.size) {
        await tx.notificacao.createMany({
          data: [...recipients].map((userId) => ({
            userId,
            reclamacaoId: created.id,
            titulo: "Reclamação registrada",
            mensagem: `A reclamação ${created.numeroReclamacao || created.id} foi registrada com sucesso.`,
          })),
        })
      }

      return created
    })

    return NextResponse.json(
      { message: "Reclamação registrada com sucesso.", reclamacao },
      { status: 201 },
    )
  } catch (error) {
    console.error("Falha ao registrar reclamação:", error)
    return NextResponse.json({ message: "Não foi possível registrar sua reclamação." }, { status: 500 })
  }
}
