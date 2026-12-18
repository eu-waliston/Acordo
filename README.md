# ConciliaBets

Plataforma de registro e acompanhamento de reclamações e solicitações de conciliação entre apostadores e operadores.

## Stack

- Next.js 15 / React 18
- TypeScript
- PostgreSQL
- Prisma ORM
- NextAuth Credentials (JWT sessions)
- Tailwind CSS, Radix UI e shadcn/ui

## Requisitos

- Node.js 20+
- pnpm
- PostgreSQL 14+

## Configuração local

1. Instale as dependências:

   ```bash
   pnpm install
   ```

2. Crie o arquivo de ambiente:

   ```bash
   cp .env.example .env
   ```

3. Configure `DATABASE_URL`, `DIRECT_URL`, `NEXTAUTH_URL` e `NEXTAUTH_SECRET`. Gere um segredo com:

   ```bash
   openssl rand -base64 32
   ```

4. Sincronize o schema com o banco. Faça backup antes de executar em qualquer banco que já contenha dados:

   ```bash
   pnpm prisma db push
   pnpm prisma generate
   ```

5. Crie ou atualize a conta administrativa. Defina temporariamente `ADMIN_EMAIL`, `ADMIN_PASSWORD` (mínimo de 12 caracteres) e, opcionalmente, `ADMIN_NAME` no ambiente:

   ```bash
   set -a
   . ./.env
   set +a
   pnpm admin:create
   ```

6. Inicie o ambiente:

   ```bash
   pnpm dev
   ```

## Comandos

| Comando | Finalidade |
| --- | --- |
| `pnpm dev` | Desenvolvimento |
| `pnpm build` | Gera o Prisma Client e compila o Next.js |
| `pnpm start` | Executa a versão compilada |
| `pnpm lint` | Executa o ESLint do Next.js |
| `pnpm typecheck` | Verifica os tipos TypeScript |
| `pnpm db:validate` | Valida o schema Prisma |
| `pnpm admin:create` | Provisiona a conta administrativa |

## Perfis

- **Apostador:** cadastro, login e registro de reclamações.
- **Operador:** cadastro, login e acompanhamento das reclamações associadas à empresa.
- **Administrador:** gerenciamento de reclamações e operadores.

## Segurança

- Não armazene credenciais no frontend nem em arquivos versionados.
- Use HTTPS e segredos fortes em produção.
- Faça backup do PostgreSQL antes de alterações de schema.
- Cadastros públicos nunca podem escolher o próprio perfil administrativo.
- A autorização é validada no servidor; esconder links na interface não é controle de acesso.

## Estado da recuperação

A recuperação técnica está em andamento. As alterações atuais corrigem autenticação, autorização por perfil, persistência inicial de reclamações e inconsistências do Prisma. Antes de produção ainda são necessários testes automatizados, revisão de uploads e e-mails, auditoria LGPD, rate limiting, migrações versionadas e validação em ambiente com banco real.


## Escopo funcional desta recuperação

Nesta etapa estão ativos os fluxos de cadastro/login, registro de reclamações, histórico do apostador, painel administrativo e acompanhamento do operador quando a reclamação está vinculada à empresa.

Foram removidos módulos que eram apenas demonstrações ou não possuíam persistência/API funcional: fluxo antigo de disputas/documentos/mensagens, envio de e-mail mock e telas de configurações que apenas simulavam salvamento. Upload de evidências, notificações por e-mail, chat e aprovação/verificação de operadores devem voltar em etapas próprias, com armazenamento, autorização e auditoria reais.

Operadores podem se cadastrar, mas a identidade e a legitimidade da empresa ainda precisam de um processo administrativo de verificação antes de abrir o sistema ao público.
