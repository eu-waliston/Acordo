import { randomUUID } from "node:crypto"
import { PrismaClient } from "@prisma/client"

const db = new PrismaClient()
const suffix = randomUUID()
let userId
let complaintId

try {
  const user = await db.user.create({
    data: {
      name: "Acordo integration test",
      email: `integration-${suffix}@example.test`,
      role: "BETTOR",
      bettor: { create: {} },
    },
    include: { bettor: true },
  })
  userId = user.id

  const complaint = await db.reclamacao.create({
    data: {
      numeroReclamacao: `IT-${suffix.slice(0, 8)}`,
      status: "Recebida",
      bettorId: user.bettor.id,
    },
  })
  complaintId = complaint.id

  await db.reclamacaoMovimentacao.create({
    data: {
      reclamacaoId: complaint.id,
      autorId: user.id,
      tipo: "CREATED",
      statusNovo: complaint.status,
      descricao: "Integration test event",
    },
  })
  await db.notificacao.create({
    data: {
      userId: user.id,
      reclamacaoId: complaint.id,
      titulo: "Integration test",
      mensagem: "Notification persistence check",
    },
  })
  await db.auditLog.create({
    data: {
      actorId: user.id,
      action: "INTEGRATION_TEST",
      entityType: "Reclamacao",
      entityId: complaint.id,
    },
  })

  const [movementCount, notificationCount, auditCount] = await Promise.all([
    db.reclamacaoMovimentacao.count({ where: { reclamacaoId: complaint.id } }),
    db.notificacao.count({ where: { userId: user.id } }),
    db.auditLog.count({ where: { entityId: complaint.id, action: "INTEGRATION_TEST" } }),
  ])

  if (movementCount !== 1 || notificationCount !== 1 || auditCount !== 1) {
    throw new Error("Persistência de histórico, notificação ou auditoria falhou.")
  }

  console.log("PostgreSQL integration test passed.")
} finally {
  if (complaintId) await db.reclamacao.deleteMany({ where: { id: complaintId } })
  if (userId) await db.user.deleteMany({ where: { id: userId } })
  await db.$disconnect()
}
