import type React from "react"
import type { Metadata } from "next"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { NextAuthProvider } from "@/components/providers/session-provider"
import { Toaster } from "@/components/ui/toaster"
import { LgpdBanner } from "@/components/lgpd-banner"

export const metadata: Metadata = {
  title: "ConciliaBets - Conciliação e mediação entre Bets e Apostadores",
  description:
    "Acesse e concilie agora mesmo! Plataforma especializada em conciliação e mediação entre apostadores e operadores de apostas esportivas.",
    generator: 'v0.dev'
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans">
        <NextAuthProvider>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
            {children}
            <Toaster />
            <LgpdBanner />
          </ThemeProvider>
        </NextAuthProvider>
      </body>
    </html>
  )
}
