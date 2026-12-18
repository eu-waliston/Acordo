import NextAuth, { type NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { compare } from "bcryptjs"
import { z } from "zod"
import { db } from "@/lib/db"

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  role: z.enum(["ADMIN", "OPERATOR", "BETTOR"]),
})

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      name: "Email e senha",
      credentials: {
        email: { label: "E-mail", type: "email" },
        password: { label: "Senha", type: "password" },
        role: { label: "Perfil", type: "text" },
      },
      async authorize(rawCredentials) {
        const parsed = credentialsSchema.safeParse(rawCredentials)
        if (!parsed.success) return null

        const { email, password, role } = parsed.data
        const user = await db.user.findUnique({
          where: { email: email.toLowerCase().trim() },
          include: { operator: true },
        })

        if (!user || !user.isActive || !user.hashedPassword) {
          return null
        }

        // Contas legadas sem perfil explícito passam a usar o perfil de apostador.
        const effectiveRole = user.role === "USER" ? "BETTOR" : user.role
        if (effectiveRole !== role) return null

        const passwordMatches = await compare(password, user.hashedPassword)
        if (!passwordMatches) return null

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: effectiveRole,
          operatorId: user.operator?.id,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = user.role
        token.operatorId = user.operatorId
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? "")
        session.user.role = String(token.role ?? "")
        session.user.operatorId = typeof token.operatorId === "string" ? token.operatorId : undefined
      }
      return session
    },
  },
}

const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }
