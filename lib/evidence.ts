import { createHash, randomUUID } from "node:crypto"
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3"
import { getServerSession } from "next-auth"
import { NextResponse } from "next/server"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

const MAX_DEFAULT_BYTES = 10 * 1024 * 1024
const allowedMimeTypes = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp", "text/plain"])

let s3Client: S3Client | null = null

function storageConfig() {
  const { S3_ENDPOINT, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY } = process.env
  if (!S3_ENDPOINT || !S3_BUCKET || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) {
    throw new Error("Armazenamento privado não configurado. Defina as variáveis S3_*.")
  }
  return {
    endpoint: S3_ENDPOINT,
    bucket: S3_BUCKET,
    region: process.env.S3_REGION || "auto",
    accessKeyId: S3_ACCESS_KEY_ID,
    secretAccessKey: S3_SECRET_ACCESS_KEY,
  }
}

export function getEvidenceStorage() {
  const config = storageConfig()
  if (!s3Client) {
    s3Client = new S3Client({
      region: config.region,
      endpoint: config.endpoint,
      forcePathStyle: true,
      credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey },
    })
  }
  return { client: s3Client, bucket: config.bucket }
}

export function maxEvidenceBytes() {
  const configured = Number(process.env.EVIDENCE_MAX_FILE_SIZE_MB || "10")
  const megabytes = Number.isFinite(configured) ? Math.min(20, Math.max(1, configured)) : 10
  return Math.floor(megabytes * 1024 * 1024)
}

export function detectEvidenceMime(buffer: Buffer): string | null {
  if (buffer.length >= 5 && buffer.subarray(0, 5).toString("ascii") === "%PDF-") return "application/pdf"
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png"
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "image/jpeg"
  if (buffer.length >= 12 && buffer.subarray(0, 4).toString("ascii") === "RIFF" && buffer.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp"

  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(buffer)
    if (!text.includes("\u0000") && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text)) return "text/plain"
  } catch {
    return null
  }
  return null
}

function extensionForMime(mimeType: string) {
  const extensions: Record<string, string> = {
    "application/pdf": "pdf",
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "text/plain": "txt",
  }
  return extensions[mimeType]
}

export function safeOriginalName(name: string) {
  const normalized = name.normalize("NFKC").replace(/[\\/\\\\]/g, "_").replace(/[\u0000-\u001f\u007f]/g, "").trim()
  return (normalized || "evidencia").slice(0, 180)
}

export function evidenceRetentionDate() {
  const days = Number(process.env.EVIDENCE_RETENTION_DAYS || "")
  if (!Number.isInteger(days) || days < 1 || days > 36500) return null
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date
}

export async function storeEvidence(input: {
  complaintId: string
  uploadedById: string
  originalName: string
  declaredMime: string
  bytes: Buffer
}) {
  const detectedMime = detectEvidenceMime(input.bytes)
  if (!detectedMime || !allowedMimeTypes.has(detectedMime)) {
    throw new Error("Tipo de arquivo não permitido ou conteúdo inválido.")
  }
  if (input.declaredMime && input.declaredMime !== "application/octet-stream" && input.declaredMime !== detectedMime) {
    throw new Error("O tipo declarado não corresponde ao conteúdo do arquivo.")
  }

  const { client, bucket } = getEvidenceStorage()
  const id = randomUUID()
  const objectKey = `complaints/${input.complaintId}/${id}.${extensionForMime(detectedMime)}`
  const checksumSha256 = createHash("sha256").update(input.bytes).digest("hex")
  await client.send(new PutObjectCommand({
    Bucket: bucket,
    Key: objectKey,
    Body: input.bytes,
    ContentLength: input.bytes.length,
    ContentType: detectedMime,
    ContentDisposition: "attachment",
    Metadata: { sha256: checksumSha256 },
  }))

  try {
    return await db.$transaction(async (tx) => {
      const attachment = await tx.reclamacaoAnexo.create({
        data: {
          id,
          reclamacaoId: input.complaintId,
          uploadedById: input.uploadedById,
          objectKey,
          originalName: safeOriginalName(input.originalName),
          mimeType: detectedMime,
          sizeBytes: input.bytes.length,
          checksumSha256,
          retentionUntil: evidenceRetentionDate(),
        },
        select: { id: true, originalName: true, mimeType: true, sizeBytes: true, checksumSha256: true, createdAt: true, retentionUntil: true },
      })
      await tx.auditLog.create({
        data: {
          actorId: input.uploadedById,
          action: "EVIDENCE_UPLOADED",
          entityType: "ReclamacaoAnexo",
          entityId: id,
          metadata: { reclamacaoId: input.complaintId, mimeType: detectedMime, sizeBytes: input.bytes.length, checksumSha256 },
        },
      })
      return attachment
    })
  } catch (error) {
    await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: objectKey })).catch(() => undefined)
    throw error
  }
}

export async function authorizeComplaintAccess(complaintId: string) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return { response: NextResponse.json({ message: "Não autorizado." }, { status: 401 }) }
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, role: true, isActive: true, bettor: { select: { id: true } }, operator: { select: { id: true } } },
  })
  if (!user || !user.isActive) {
    return { response: NextResponse.json({ message: "Não autorizado." }, { status: 401 }) }
  }

  const complaint = await db.reclamacao.findUnique({
    where: { id: complaintId },
    select: { id: true, bettorId: true, operadorId: true, bettor: { select: { userId: true } }, operador: { select: { userId: true } } },
  })
  if (!complaint) return { response: NextResponse.json({ message: "Reclamação não encontrada." }, { status: 404 }) }

  const allowed = user.role === "ADMIN"
    || (user.role === "BETTOR" && complaint.bettor?.userId === user.id)
    || (user.role === "OPERATOR" && complaint.operador?.userId === user.id)
  if (!allowed) return { response: NextResponse.json({ message: "Você não tem acesso a esta reclamação." }, { status: 403 }) }

  return { user, complaint }
}

export async function deleteEvidenceObject(objectKey: string) {
  const { client, bucket } = getEvidenceStorage()
  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: objectKey }))
}
