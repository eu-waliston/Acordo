import { NextResponse } from "next/server"
import { enforceRateLimit } from "@/lib/rate-limit"
import { authorizeComplaintAccess, maxEvidenceBytes, storeEvidence } from "@/lib/evidence"
import { db } from "@/lib/db"

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params
  const access = await authorizeComplaintAccess(id)
  if ("response" in access) return access.response

  const anexos = await db.reclamacaoAnexo.findMany({
    where: { reclamacaoId: id, status: "ACTIVE" },
    orderBy: { createdAt: "desc" },
    select: { id: true, originalName: true, mimeType: true, sizeBytes: true, createdAt: true, retentionUntil: true, uploadedById: true },
  })
  return NextResponse.json({ anexos })
}

export async function POST(request: Request, { params }: RouteContext) {
  const { id } = await params
  const access = await authorizeComplaintAccess(id)
  if ("response" in access) return access.response

  const ipLimit = await enforceRateLimit(request.headers, { scope: "evidence-upload-ip", limit: 10, windowSeconds: 3600 })
  if (ipLimit) return ipLimit
  const userLimit = await enforceRateLimit(request.headers, { scope: "evidence-upload-user", identity: access.user.id, limit: 20, windowSeconds: 3600 })
  if (userLimit) return userLimit

  const activeCount = await db.reclamacaoAnexo.count({ where: { reclamacaoId: id, status: "ACTIVE" } })
  if (activeCount >= 10) return NextResponse.json({ message: "Esta reclamação já atingiu o limite de 10 evidências ativas." }, { status: 409 })

  const form = await request.formData().catch(() => null)
  const file = form?.get("file")
  if (!(file instanceof File)) return NextResponse.json({ message: "Envie um arquivo no campo file." }, { status: 400 })
  const maxBytes = maxEvidenceBytes()
  if (file.size < 1 || file.size > maxBytes) {
    return NextResponse.json({ message: `O arquivo deve ter até ${Math.floor(maxBytes / 1024 / 1024)} MB.` }, { status: 413 })
  }

  try {
    const bytes = Buffer.from(await file.arrayBuffer())
    const anexo = await storeEvidence({
      complaintId: id,
      uploadedById: access.user.id,
      originalName: file.name,
      declaredMime: file.type,
      bytes,
    })
    return NextResponse.json({ message: "Evidência enviada com segurança.", anexo }, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : ""
    if (message.includes("Tipo de arquivo") || message.includes("tipo declarado")) {
      return NextResponse.json({ message }, { status: 415 })
    }
    console.error("Falha no upload de evidência:", error)
    return NextResponse.json({ message: "Não foi possível armazenar a evidência. Verifique a configuração do storage." }, { status: 503 })
  }
}
