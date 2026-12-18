import { getToken } from "next-auth/jwt"
import { NextRequest, NextResponse } from "next/server"

const protectedAreas = [
  { prefix: "/admin", role: "ADMIN", login: "/admin/login" },
  { prefix: "/operador", role: "OPERATOR", login: "/operador/login" },
  { prefix: "/dashboard/admin", role: "ADMIN", login: "/admin/login" },
  { prefix: "/dashboard/operador", role: "OPERATOR", login: "/operador/login" },
  { prefix: "/dashboard/operator", role: "OPERATOR", login: "/operador/login" },
  { prefix: "/dashboard/bettor", role: "BETTOR", login: "/login?role=bettor" },
  { prefix: "/api/admin", role: "ADMIN", login: null },
  { prefix: "/api/operador", role: "OPERATOR", login: null },
]

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const area = protectedAreas.find(({ prefix }) =>
    pathname === prefix || pathname.startsWith(`${prefix}/`)
  )

  if (!area) return NextResponse.next()

  if (
    pathname === "/admin/login" ||
    pathname === "/operador/login" ||
    pathname === "/operador/recuperar-senha"
  ) {
    return NextResponse.next()
  }

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  })

  if (!token?.sub || !token.role) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ message: "Não autenticado" }, { status: 401 })
    }

    const loginUrl = new URL(area.login ?? "/login", request.url)
    loginUrl.searchParams.set("callbackUrl", request.url)
    return NextResponse.redirect(loginUrl)
  }

  if (token.role !== area.role) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ message: "Acesso negado" }, { status: 403 })
    }

    return NextResponse.redirect(new URL(
      token.role === "ADMIN" ? "/admin/dashboard" :
      token.role === "OPERATOR" ? "/operador/dashboard" : "/dashboard",
      request.url,
    ))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/operador/:path*",
    "/dashboard/admin/:path*",
    "/dashboard/operador/:path*",
    "/dashboard/operator/:path*",
    "/dashboard/bettor/:path*",
    "/api/admin/:path*",
    "/api/operador/:path*",
  ],
}
