ALTER TABLE "Operator"
  ADD COLUMN "verificationStatus" TEXT NOT NULL DEFAULT 'PENDING',
  ADD COLUMN "verifiedAt" TIMESTAMP(3),
  ADD COLUMN "verificationNotes" TEXT;

CREATE TABLE "ReclamacaoMovimentacao" (
  "id" TEXT NOT NULL,
  "reclamacaoId" TEXT NOT NULL,
  "autorId" TEXT,
  "tipo" TEXT NOT NULL DEFAULT 'STATUS',
  "statusAnterior" TEXT,
  "statusNovo" TEXT,
  "descricao" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ReclamacaoMovimentacao_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Notificacao" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "reclamacaoId" TEXT,
  "titulo" TEXT NOT NULL,
  "mensagem" TEXT NOT NULL,
  "lida" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Notificacao_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AuditLog" (
  "id" TEXT NOT NULL,
  "actorId" TEXT,
  "action" TEXT NOT NULL,
  "entityType" TEXT NOT NULL,
  "entityId" TEXT NOT NULL,
  "metadata" JSONB,
  "ipAddress" TEXT,
  "userAgent" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ReclamacaoMovimentacao_reclamacaoId_createdAt_idx" ON "ReclamacaoMovimentacao"("reclamacaoId", "createdAt");
CREATE INDEX "ReclamacaoMovimentacao_autorId_idx" ON "ReclamacaoMovimentacao"("autorId");
CREATE INDEX "Notificacao_userId_lida_createdAt_idx" ON "Notificacao"("userId", "lida", "createdAt");
CREATE INDEX "Notificacao_reclamacaoId_idx" ON "Notificacao"("reclamacaoId");
CREATE INDEX "AuditLog_entityType_entityId_createdAt_idx" ON "AuditLog"("entityType", "entityId", "createdAt");
CREATE INDEX "AuditLog_actorId_createdAt_idx" ON "AuditLog"("actorId", "createdAt");

ALTER TABLE "ReclamacaoMovimentacao"
  ADD CONSTRAINT "ReclamacaoMovimentacao_reclamacaoId_fkey"
  FOREIGN KEY ("reclamacaoId") REFERENCES "Reclamacao"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT "ReclamacaoMovimentacao_autorId_fkey"
  FOREIGN KEY ("autorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "Notificacao"
  ADD CONSTRAINT "Notificacao_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT "Notificacao_reclamacaoId_fkey"
  FOREIGN KEY ("reclamacaoId") REFERENCES "Reclamacao"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "AuditLog"
  ADD CONSTRAINT "AuditLog_actorId_fkey"
  FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
