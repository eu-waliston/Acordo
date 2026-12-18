import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { db } from "@/lib/db"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const [totalUsers, totalComplaints, pendingComplaints, resolvedComplaints] = await Promise.all([
      db.user.count(),
      db.reclamacao.count(),
      db.reclamacao.count({ where: { status: "Em andamento" } }),
      db.reclamacao.count({ where: { status: "Resolvida" } }),
    ])

    return NextResponse.json({ totalUsers, totalComplaints, pendingComplaints, resolvedComplaints })
  } catch (error) {
    console.error("Erro ao buscar estatísticas:", error)
    return NextResponse.json({ error: "Erro ao buscar estatísticas" }, { status: 500 })
  }
}
