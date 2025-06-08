import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { db } from "@/lib/prisma"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    // Buscar estatísticas do sistema
    const [totalUsers, totalDisputes, pendingDisputes, resolvedDisputes] = await Promise.all([
      db.user.count(),
      db.dispute.count(),
      db.dispute.count({
        where: {
          status: "PENDING",
        },
      }),
      db.dispute.count({
        where: {
          status: "RESOLVED",
        },
      }),
    ])

    return NextResponse.json({
      totalUsers,
      totalDisputes,
      pendingDisputes,
      resolvedDisputes,
    })
  } catch (error) {
    console.error("Erro ao buscar estatísticas:", error)
    return NextResponse.json({ error: "Erro ao buscar estatísticas" }, { status: 500 })
  }
}
