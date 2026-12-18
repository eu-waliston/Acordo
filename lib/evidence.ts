import { createHash, createHmac, randomUUID } from "node:crypto"
import { getServerSession } from "next-auth"
import { NextResponse } from "next/server"
import { authOptions } from "@/lib/auth"
import { db } from "@/lib/db"

const allowedMimeTypes = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp", "text/plain"])

function storageConfig() {
  const { S3_ENDPOINT, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY } = process.env
  if (!S3_ENDPOINT || !S3_BUCKET || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) {
    throw new Error("Armazenamento privado não configurado. Defina as variáveis S3_*.")
  }
  const endpoint = new URL(S3_ENDPOINT)
  const isLocalEndpoint = endpoint.hostname === "localhost" || endpoint.hostname === "127.0.0.1"
  if ((endpoint.protocol !== "https:" && !isLocalEndpoint) || endpoint.username || endpoint.password || endpoint.search || endpoint.hash) {
    throw new Error("S3_ENDPOINT deve ser HTTPS e não pode conter credenciais, query ou fragmento.")
  }
  return {
    endpoint: endpoint.toString().replace(/\\/$/, ""),
    bucket: S3_BUCKET,
    region: process.env.S3_REGION || "auto",
    accessKeyId: S3_ACCESS_KEY_ID,
    secretAccessKey: S3_SECRET_ACCESS_KEY,
  }
}

function hmac(key: Buffer | string, value: string) {
  return createHmac("sha256", key).update(value, "utf8").digest()
}

function sha256(value: string | Buffer) {
  return createHash("sha256").update(value).digest("hex")
}

function awsEncode(value: string) {
  return encodeURIComponent(value).replace(/[!'()*]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`)
}

function objectUrl(objectKey: string) {
  const config = storageConfig()
  const url = new URL(config.endpoint)
  const basePath = url.pathname.replace(/\/$/, "")
  const keyPath = objectKey.split("/").map(awsEncode).join("/")
  url.pathname = `${basePath}/${awsEncode(config.bucket)}/${keyPath}`
  url.search = ""
  return { url, config }
}

function signingKey(secret: string, date: string, region: string) {
  const dateKey = hmac(`AWS4${secret}`, date)
  const regionKey = hmac(dateKey, region)
  const serviceKey = hmac(regionKey, "s3")
  return hmac(serviceKey, "aws4_request")
}

async function signedStorageRequest(method: "PUT" | "DELETE", objectKey: string, body?: Buffer, contentType?: string) {
  const { url, config } = objectUrl(objectKey)
  const now = new Date()
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "")
  const shortDate = amzDate.slice(0, 8)
  const payloadHash = body ? sha256(body) : sha256("")
  const headers: Record<string, string> = {
    host: url.host,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
  }
  if (contentType) headers["content-type"] = contentType
  const signedHeaders = Object.keys(headers).sort().join(";")
  const canonicalHeaders = Object.keys(headers).sort().map((key) => `${key}:${headers[key].trim()}\n`).join("")
  const scope = `${shortDate}/${config.region}/s3/aws4_request`
  const canonicalRequest = [method, url.pathname, "", canonicalHeaders, signedHeaders, payloadHash].join("\n")
  const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha256(canonicalRequest)].join("\n")
  const signature = createHmac("sha256", signingKey(config.secretAccessKey, shortDate, config.region)).update(stringToSign).digest("hex")
  headers.authorization = `AWS4-HMAC-SHA256 Credential=${config.accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`

  const response = await fetch(url, { method, headers, body: body ? new Uint8Array(body) : undefined })
  if (!response.ok) {
    const detail = await response.text().catch(() => "")
    throw new Error(`Storage request failed (${response.status}): ${detail.slice(0, 300)}`)
  }
}

export async function createEvidenceDownloadUrl(objectKey: string, attachmentId: string, mimeType: string) {
  const { url, config } = objectUrl(objectKey)
  const now = new Date()
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "")
  const shortDate = amzDate.slice(0, 8)
  const scope = `${shortDate}/${config.region}/s3/aws4_request`
  const filenameExtension = mimeType === "application/pdf" ? "pdf" : mimeType === "image/jpeg" ? "jpg" : mimeType === "image/png" ? "png" : mimeType === "image/webp" ? "webp" : "txt"
  const params: Record<string, string> = {
    "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
    "X-Amz-Credential": `${config.accessKeyId}/${scope}`,
    "X-Amz-Date": amzDate,
    "X-Amz-Expires": "60",
    "X-Amz-SignedHeaders": "host",
    "response-content-disposition": `attachment; filename="evidencia-${attachmentId}.${filenameExtension}"`,
    "response-content-type": "application/octet-stream",
  }
  const canonicalQuery = Object.entries(params)
    .map(([key, value]) => [awsEncode(key), awsEncode(value)] as const)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([key, value]) => `${key}=${value}`)
    .join("&")
  const canonicalRequest = ["GET", url.pathname, canonicalQuery, `host:${url.host}\n`, "host", "UNSIGNED-PAYLOAD"].join("\n")
  const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha256(canonicalRequest)].join("\n")
  const signature = createHmac("sha256", signingKey(config.secretAccessKey, shortDate, config.region)).update(stringToSign).digest("hex")
  return `${url.origin}${url.pathname}?${canonicalQuery}&X-Amz-Signature=${signature}`
}

export function maxEvidenceBytes() {
  const configured = Number(process.env.EVIDENCE_MAX_FILE_SIZE_MB || "4")
  const megabytes = Number.isFinite(configured) ? Math.min(4, Math.max(1, configured)) : 4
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

  const id = randomUUID()
  const objectKey = `complaints/${input.complaintId}/${id}.${extensionForMime(detectedMime)}`
  const checksumSha256 = sha256(input.bytes)
  await signedStorageRequest("PUT", objectKey, input.bytes, detectedMime)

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
    await signedStorageRequest("DELETE", objectKey).catch(() => undefined)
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
    select: { id: true, role: true, isActive: true },
  })
  if (!user || !user.isActive) {
    return { response: NextResponse.json({ message: "Não autorizado." }, { status: 401 }) }
  }

  const complaint = await db.reclamacao.findUnique({
    where: { id: complaintId },
    select: { id: true, bettor: { select: { userId: true } }, operador: { select: { userId: true, verificationStatus: true } } },
  })
  if (!complaint) return { response: NextResponse.json({ message: "Reclamação não encontrada." }, { status: 404 }) }

  const effectiveRole = user.role === "USER" ? "BETTOR" : user.role
  const allowed = effectiveRole === "ADMIN"
    || (effectiveRole === "BETTOR" && complaint.bettor?.userId === user.id)
    || (effectiveRole === "OPERATOR" && complaint.operador?.userId === user.id && complaint.operador?.verificationStatus === "VERIFIED")
  if (!allowed) return { response: NextResponse.json({ message: "Você não tem acesso a esta reclamação." }, { status: 403 }) }

  return { user, complaint }
}

export async function deleteEvidenceObject(objectKey: string) {
  await signedStorageRequest("DELETE", objectKey)
}
