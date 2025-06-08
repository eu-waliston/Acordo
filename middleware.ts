import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Lista de rotas públicas que não devem ser redirecionadas
  const publicRoutes = [
    "/",
    "/login",
    "/register",
    "/api/auth",
    "/sobre-nos",
    "/como-funciona",
    "/contato",
    "/termos",
    "/privacidade",
    "/cookies",
    "/registrar-disputa/apostador",
    "/registrar-disputa/operador",
    "/operador/login",
    "/operador/recuperar-senha",
  ]

  // Verificar se a rota atual é pública
  const isPublicRoute = publicRoutes.some(
    (route) =>
      pathname === route ||
      pathname.startsWith("/api/auth/") ||
      pathname.startsWith("/_next/") ||
      pathname.startsWith("/images/") ||
      pathname.startsWith("/fonts/"),
  )

  // Se não for uma rota pública e o usuário não estiver autenticado, redirecionar para login
  if (!isPublicRoute) {
    // Aqui você pode adicionar sua lógica de verificação de autenticação
    // Por exemplo, verificar cookies ou tokens

    // Para fins de demonstração, estamos apenas verificando se a rota começa com /dashboard
    if (pathname.startsWith("/dashboard") || pathname.startsWith("/admin")) {
      // Verificar autenticação aqui
      // Se não estiver autenticado, redirecionar para login
      // return NextResponse.redirect(new URL("/login", request.url))
    }

    // Verificar autenticação para rotas do operador
    if (pathname.startsWith("/operador/dashboard")) {
      // Em um ambiente real, verificaríamos a autenticação aqui
      // Por enquanto, vamos permitir o acesso para demonstração
      // return NextResponse.redirect(new URL("/operador/login", request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
}
