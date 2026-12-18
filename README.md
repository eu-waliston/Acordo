# Acordo

**Conflitos resolvidos. Relações equilibradas.**

A Acordo é uma plataforma digital de registro, acompanhamento e mediação de reclamações entre consumidores e empresas. O projeto começa pelo segmento de apostas esportivas, conectando apostadores, operadores e administradores em um fluxo centralizado e rastreável.

> O objetivo é tornar a resolução de conflitos mais organizada, transparente e acessível.

## Visão do produto

A Acordo busca oferecer um espaço neutro para que uma reclamação seja registrada, encaminhada à empresa responsável e acompanhada durante seu tratamento.

A plataforma está em recuperação e evolução. O escopo atual prioriza uma base funcional e segura de autenticação, autorização e persistência, antes da reintrodução de recursos mais complexos.

## Funcionalidades atuais

- Cadastro e autenticação de usuários.
- Perfis separados para apostadores, operadores e administradores.
- Registro de reclamações.
- Histórico de reclamações do apostador.
- Painel administrativo para gerenciamento de reclamações e operadores.
- Acompanhamento de reclamações associadas à empresa do operador.
- Persistência dos dados em PostgreSQL.

**Em desenvolvimento / etapas futuras:** verificação da legitimidade de operadores, envio de evidências, notificações por e-mail, chat e trilha completa de auditoria da mediação. Esses recursos não devem ser considerados disponíveis nesta etapa.

## Tecnologias

- **Frontend:** Next.js 15, React 18 e TypeScript
- **Estilização e componentes:** Tailwind CSS, Radix UI e shadcn/ui
- **Backend:** Next.js Route Handlers
- **Banco de dados:** PostgreSQL
- **ORM:** Prisma
- **Autenticação:** NextAuth
- **Validação:** Zod
- **Formulários:** React Hook Form

## Requisitos

- Node.js 20 ou superior
- pnpm
- PostgreSQL 14 ou superior

## Executando localmente

1. Clone o repositório e instale as dependências:

   ```bash
   git clone https://github.com/eu-waliston/ConciliaBets.git
   cd ConciliaBets
   pnpm install
   ```

2. Crie o arquivo de ambiente:

   ```bash
   cp .env.example .env
   ```

3. Configure no `.env` as variáveis `DATABASE_URL`, `DIRECT_URL`, `NEXTAUTH_URL` e `NEXTAUTH_SECRET`. Gere um segredo com:

   ```bash
   openssl rand -base64 32
   ```

4. Sincronize o schema com o banco. **Faça backup antes de executar em um banco que já contenha dados.**

   ```bash
   pnpm db:migrate
   pnpm prisma generate
   ```

5. Configure temporariamente `ADMIN_EMAIL`, `ADMIN_PASSWORD` (mínimo de 12 caracteres) e, opcionalmente, `ADMIN_NAME` no ambiente. Depois, crie a conta administrativa:

   ```bash
   set -a
   . ./.env
   set +a
   pnpm admin:create
   ```

6. Inicie o servidor de desenvolvimento:

   ```bash
   pnpm dev
   ```

A aplicação ficará disponível em [http://localhost:3000](http://localhost:3000).

## Scripts

| Comando | Descrição |
| --- | --- |
| `pnpm dev` | Inicia o ambiente de desenvolvimento |
| `pnpm build` | Gera o Prisma Client e compila a aplicação |
| `pnpm start` | Inicia a aplicação compilada |
| `pnpm lint` | Executa o ESLint |
| `pnpm typecheck` | Verifica os tipos TypeScript |
| `pnpm db:validate` | Valida o schema Prisma |
| `pnpm admin:create` | Cria ou atualiza a conta administrativa |

## Perfis de acesso

| Perfil | Responsabilidade |
| --- | --- |
| **Apostador** | Criar conta, registrar reclamações e acompanhar seu histórico |
| **Operador** | Acompanhar reclamações associadas à sua empresa |
| **Administrador** | Gerenciar reclamações e operadores |

As permissões são verificadas no servidor. A interface não é considerada uma barreira de segurança.

## Segurança e estágio do projeto

A recuperação atual corrige a autenticação, a autorização por perfil e a persistência inicial das reclamações. O banco agora possui migrações versionadas, trilha de movimentações, notificações internas e registros de auditoria. Ainda são necessários testes automatizados e de integração com PostgreSQL real, rate limiting, proteção contra abuso, revisão LGPD e validação operacional antes de qualquer lançamento público.

Operadores começam com verificação pendente. A equipe administrativa pode marcar a empresa como em análise, verificada ou rejeitada. Apenas operadores verificados podem receber novas reclamações e responder às existentes. A verificação documental e a análise de legitimidade ainda exigem procedimento operacional definido.\n\n### Proteção contra abuso\n\nAs rotas de login, cadastro de apostadores, cadastro de operadores e criação de reclamações usam limites por endereço de origem e, quando aplicável, por e-mail. Os contadores são persistidos no PostgreSQL com atualização atômica. Configure `RATE_LIMIT_SECRET` com um segredo aleatório exclusivo em produção; na ausência dele, o sistema usa `NEXTAUTH_SECRET` como fallback. Respostas bloqueadas retornam HTTP 429 e o cabeçalho `Retry-After`.\n\nLimites iniciais: login (20 tentativas por IP e 5 por e-mail em 15 minutos); cadastro de apostador (5 por IP/hora e 3 por e-mail/dia); cadastro de operador (3 por IP/hora e 2 por e-mail/dia); reclamações (8 por IP/hora e 4 por e-mail/dia). Ajuste esses limites com base em telemetria real e mantenha o PostgreSQL disponível para que a proteção possa operar.\n\n### Migração de bancos existentes\n\nA migração `20261218030000_baseline` representa o schema anterior à adoção de migrations. Se o banco já foi criado com `prisma db push`, faça backup e marque somente a baseline como aplicada antes de executar as próximas migrações:\n\n```bash\npnpm prisma migrate resolve --applied 20261218030000_baseline\npnpm db:migrate\n```\n\nEm um banco vazio, use diretamente `pnpm db:migrate`. Para criar novas migrações durante o desenvolvimento, use `pnpm db:migrate:dev --name nome-da-migracao`. Não execute a baseline em um banco que já possui as tabelas.

## Identidade

**Acordo**  
*Conflitos resolvidos. Relações equilibradas.*
