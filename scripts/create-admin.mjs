import { PrismaClient } from "@prisma/client"
import { hash } from "bcryptjs"

const db = new PrismaClient()

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD
  const name = process.env.ADMIN_NAME?.trim() || "Administrador"

  if (!email || !password || password.length < 12) {
    throw new Error("Defina ADMIN_EMAIL e ADMIN_PASSWORD (mínimo de 12 caracteres) no ambiente.")
  }

  const hashedPassword = await hash(password, 12)
  const admin = await db.user.upsert({
    where: { email },
    update: { name, hashedPassword, role: "ADMIN", isActive: true },
    create: { name, email, hashedPassword, role: "ADMIN", isActive: true },
    select: { id: true, email: true, role: true },
  })

  console.info(`Administrador provisionado: ${admin.email} (${admin.id})`)
}

main()
  .catch((error) => {
    console.error("Falha ao provisionar administrador:", error)
    process.exitCode = 1
  })
  .finally(async () => {
    await db.$disconnect()
  })
