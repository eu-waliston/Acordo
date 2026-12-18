import { createHmac } from "node:crypto"
import { NextResponse } from "next/server"
import { db } from "@/lib/db"

type RateLimitOptions = {
  scope: string
  identity?: string
  limit: number
  windowSeconds: number
}

function hashKey(value: string) {
  const secret = process.env.RATE_LIMIT_SECRET || process.env.NEXTAUTH_SECRET
  if (!secret && process.env.NODE_ENV === "production") {
    throw new Error("RATE_LIMIT_SECRET ou NEXTAUTH_SECRET precisa estar configurado.")
  }
  return createHmac("sha256", secret || "acordo-local-rate-limit")
    .update(value)
    .digest("hex")
}

function getClientAddress(headers: Headers) {
  const realIp = headers.get("x-real-ip")?.trim()
  if (realIp) return realIp
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim()
  return forwarded || "unknown"
}

/**
 * PostgreSQL-backed fixed-window limiter. The UPSERT is atomic, so concurrent
 * requests cannot bypass the counter through a read/increment race.
 * Returns a 429 response when the limit is exceeded, otherwise null.
 */
export async function enforceRateLimit(
  headers: Headers,
  options: RateLimitOptions,
): Promise<NextResponse | null> {
  const address = getClientAddress(headers)
  const identity = options.identity?.trim().toLowerCase() || ""
  const key = hashKey([options.scope, address, identity].join(":"))

  const rows = await db.$queryRaw<Array<{ hits: number }>>`
    INSERT INTO "RateLimitBucket" ("key", "hits", "windowStartedAt", "updatedAt")
    VALUES (${key}, 1, NOW(), NOW())
    ON CONFLICT ("key") DO UPDATE SET
      "hits" = CASE
        WHEN "RateLimitBucket"."windowStartedAt" <= NOW() - (${options.windowSeconds} * INTERVAL '1 second') THEN 1
        ELSE "RateLimitBucket"."hits" + 1
      END,
      "windowStartedAt" = CASE
        WHEN "RateLimitBucket"."windowStartedAt" <= NOW() - (${options.windowSeconds} * INTERVAL '1 second') THEN NOW()
        ELSE "RateLimitBucket"."windowStartedAt"
      END,
      "updatedAt" = NOW()
    RETURNING "hits"
  `

  const hits = Number(rows[0]?.hits ?? 0)
  if (hits <= options.limit) return null

  return NextResponse.json(
    { message: "Muitas tentativas em pouco tempo. Aguarde antes de tentar novamente." },
    {
      status: 429,
      headers: { "Retry-After": String(options.windowSeconds) },
    },
  )
}
