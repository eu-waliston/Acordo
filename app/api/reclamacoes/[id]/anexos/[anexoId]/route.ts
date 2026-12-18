import { NextResponse } from "next/server"
import { authorizeComplaintAccess, createEvidenceDownloadUrl, deleteEvidenceObject } from "@/lib/evidence"
import { db } from "@/lib/db"

type RouteContext = { params: Promise<{ id: string; anexoId: string }> }

export async function GET(_request: Request, { params }: RouteContext) {
  const { id, anexoId } = await params
  const access = await authorizeComplaintAccess(id)
  if ("response" in access) return access.response

  const anexo = await db.reclamacaoAnexo.findFirst({
    where: { id: anexoId, reclamacaoId: id, status: "ACTIVE" },
  })
  if (!anexo) return NextResponse.json({ message: "Evidência não encontrada." }, { status: 404 })

  try {
    const url = await createEvidenceDownloadUrl(anexo.objectKey, anexo.id, anexo.mimeType)
    await db.auditLog.create({
      data: {
        actorId: access.user.id,
        action: "EVIDENCE_DOWNLOAD_URL_ISSUED",
        entityType: "ReclamacaoAnexo",
        entityId: anexo.id,
        metadata: { reclamacaoId: id, expiresInSeconds: 60 },
      },
    })
    return NextResponse.json({ url, expiresIn: 60 })
  } catch (error) {
    console.error("Falha ao assinar download de evidência:", error)
    return NextResponse.json({ message: "Não foi possível gerar o download." }, { status: 503 })
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { id, anexoId } = await params
  const access = await authorizeComplaintAccess(id)
  if ("response" in access) return access.response

  const anexo = await db.reclamacaoAnexo.findFirst({
    where: { id: anexoId, reclamacaoId: id, status: "ACTIVE" },
  })
  if (!anexo) return NextResponse.json({ message: "Evidência não encontrada." }, { status: 404 })
  if (access.user.role !== "ADMIN" && anexo.uploadedById !== access.user.id) {
    return NextResponse.json({ message: "Somente quem enviou o arquivo ou um administrador pode excluí-lo." }, { status: 403 })
  }

  try {
    await deleteEvidenceObject(anexo.objectKey)
    await db.$transaction(async (tx) => {
      await tx.reclamacaoAnexo.update({
        where: { id: anexo.id },
        data: { status: "DELETED", deletedAt: new Date(), objectKey: `deleted/${anexo.id}/${Date.now()}`, originalName: "evidencia-excluida", uploadedById: null },
      })
      await tx.auditLog.create({
        data: {
          actorId: access.user.id,
          action: "EVIDENCE_DELETED",
          entityType: "ReclamacaoAnexo",
          entityId: anexo.id,
          metadata: { reclamacaoId: id, sizeBytes: anexo.sizeBytes, checksumSha256: anexo.checksumSha256 },
        },
      })
    })
    return NextResponse.json({ message: "Evidência excluída." })
  } catch (error) {
    console.error("Falha ao excluir evidência:", error)
    return NextResponse.json({ message: "Não foi possível excluir a evidência." }, { status: 503 })
  }
}
