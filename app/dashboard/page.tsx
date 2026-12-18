"use client"

import { useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"

export default function DashboardRedirect() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login")
      return
    }
    if (status !== "authenticated" || !session) return

    const destinations: Record<string, string> = {
      ADMIN: "/admin/dashboard",
      OPERATOR: "/operador/dashboard",
      BETTOR: "/dashboard/bettor",
    }
    router.replace(destinations[session.user.role || ""] || "/login")
  }, [session, status, router])

  return <div className="flex min-h-screen items-center justify-center">Carregando painel...</div>
}
