import { NextResponse } from "next/server"
import { deleteEvidenceObject } from "@/lib/evidence"
import { db } from "@/lib/db"

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ message: "Não autorizado." }, { status: 401 })
  }

  const retentionDays = Number(process.env.EVIDENCE_RETENTION_DAYS || "")
  if (!Number.isInteger(retentionDays) || retentionDays < 1 || retentionDays > 36500) {
    return NextResponse.json({ policyConfigured: false, scanned: 0, purged: 0 })
  }
  const now = new Date()
  const legacyCutoff = new Date(now.getTime() - retentionDays * 24 * 60 * 60 * 1000)
  const expired = await db.reclamacaoAnexo.findMany({
    where: {
      status: "ACTIVE",
      OR: [
        { retentionUntil: { lte: now } },
        { retentionUntil: null, createdAt: { lte: legacyCutoff } },
      ],
    },
    select: { id: true, objectKey: true, reclamacaoId: true, sizeBytes: true },
    orderBy: { retentionUntil: "asc" },
    take: 100,
  })

  let purged = 0
  for (const anexo of expired) {
    try {
      await deleteEvidenceObject(anexo.objectKey)
      await db.$transaction(async (tx) => {
        await tx.reclamacaoAnexo.update({
          where: { id: anexo.id },
          data: { status: "PURGED", deletedAt: new Date(), objectKey: `purged/${anexo.id}/${Date.now()}`, originalName: "evidencia-expurgada", uploadedById: null },
        })
        await tx.auditLog.create({
          data: {
            action: "EVIDENCE_RETENTION_PURGED",
            entityType: "ReclamacaoAnexo",
            entityId: anexo.id,
            metadata: { reclamacaoId: anexo.reclamacaoId, sizeBytes: anexo.sizeBytes },
          },
        })
      })
      purged += 1
    } catch (error) {
      console.error(`Falha ao expurgar evidência ${anexo.id}:`, error)
    }
  }

  return NextResponse.json({ scanned: expired.length, purged })
}
