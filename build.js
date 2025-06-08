const { execSync } = require("child_process")

try {
  // Executar prisma generate explicitamente
  console.log("Gerando cliente Prisma...")
  execSync("npx prisma generate", { stdio: "inherit" })

  // Executar o build do Next.js
  console.log("Executando build do Next.js...")
  execSync("next build", { stdio: "inherit" })
} catch (error) {
  console.error("Erro durante o build:", error)
  process.exit(1)
}
