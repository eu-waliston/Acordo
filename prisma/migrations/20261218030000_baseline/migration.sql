CREATE TABLE "User" (
  "id" TEXT NOT NULL,
  "name" TEXT,
  "email" TEXT,
  "emailVerified" TIMESTAMP(3),
  "image" TEXT,
  "phone" TEXT,
  "hashedPassword" TEXT,
  "role" TEXT NOT NULL DEFAULT 'BETTOR',
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "lgpdConsent" BOOLEAN NOT NULL DEFAULT false,
  "lgpdConsentDate" TIMESTAMP(3),
  "lgpdConsentVersion" TEXT,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Bettor" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Bettor_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Operator" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "companyName" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Operator_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Reclamacao" (
  "id" TEXT NOT NULL,
  "numeroReclamacao" TEXT,
  "orgao" TEXT,
  "status" TEXT NOT NULL DEFAULT 'Em andamento',
  "valorEstimado" DOUBLE PRECISION,
  "valorAutorizado" DOUBLE PRECISION,
  "operadorId" TEXT,
  "bettorId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "detalhes" JSONB,
  CONSTRAINT "Reclamacao_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "Bettor_userId_key" ON "Bettor"("userId");
CREATE UNIQUE INDEX "Operator_userId_key" ON "Operator"("userId");
CREATE INDEX "Reclamacao_bettorId_idx" ON "Reclamacao"("bettorId");
CREATE INDEX "Reclamacao_operadorId_idx" ON "Reclamacao"("operadorId");
CREATE INDEX "Reclamacao_status_idx" ON "Reclamacao"("status");

ALTER TABLE "Bettor" ADD CONSTRAINT "Bettor_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Operator" ADD CONSTRAINT "Operator_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Reclamacao" ADD CONSTRAINT "Reclamacao_operadorId_fkey"
  FOREIGN KEY ("operadorId") REFERENCES "Operator"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Reclamacao" ADD CONSTRAINT "Reclamacao_bettorId_fkey"
  FOREIGN KEY ("bettorId") REFERENCES "Bettor"("id") ON DELETE SET NULL ON UPDATE CASCADE;
