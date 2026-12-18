CREATE TABLE "ReclamacaoAnexo" (
  "id" TEXT NOT NULL,
  "reclamacaoId" TEXT NOT NULL,
  "uploadedById" TEXT,
  "objectKey" TEXT NOT NULL,
  "originalName" TEXT NOT NULL,
  "mimeType" TEXT NOT NULL,
  "sizeBytes" INTEGER NOT NULL,
  "checksumSha256" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'ACTIVE',
  "retentionUntil" TIMESTAMP(3),
  "deletedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ReclamacaoAnexo_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ReclamacaoAnexo_objectKey_key" ON "ReclamacaoAnexo"("objectKey");
CREATE INDEX "ReclamacaoAnexo_reclamacaoId_status_createdAt_idx" ON "ReclamacaoAnexo"("reclamacaoId", "status", "createdAt");
CREATE INDEX "ReclamacaoAnexo_status_retentionUntil_idx" ON "ReclamacaoAnexo"("status", "retentionUntil");
CREATE INDEX "ReclamacaoAnexo_uploadedById_createdAt_idx" ON "ReclamacaoAnexo"("uploadedById", "createdAt");

ALTER TABLE "ReclamacaoAnexo"
  ADD CONSTRAINT "ReclamacaoAnexo_reclamacaoId_fkey"
  FOREIGN KEY ("reclamacaoId") REFERENCES "Reclamacao"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ReclamacaoAnexo"
  ADD CONSTRAINT "ReclamacaoAnexo_uploadedById_fkey"
  FOREIGN KEY ("uploadedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
