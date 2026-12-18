# Acordo

**Conflitos resolvidos. Relações equilibradas.**

A **Acordo** é uma plataforma digital para registro, acompanhamento e mediação de reclamações entre consumidores e empresas. A primeira versão tem foco no segmento de apostas esportivas e organiza a comunicação entre apostadores, operadores e administradores em um fluxo rastreável.

> O objetivo é tornar a resolução de conflitos mais organizada, transparente e acessível.

## Estado da V1

A V1 reúne os fluxos essenciais de autenticação, gestão de perfis, reclamações, acompanhamento, notificações internas, auditoria, proteção contra abuso e gerenciamento de evidências privadas.

**Importante:** a aplicação possui suporte a armazenamento S3-compatible, mas o uso real em produção depende da configuração das credenciais e da validação do bucket. A V1 ainda não inclui varredura antivírus/malware dos anexos. Consulte [Operação e implantação](docs/OPERATIONS.md) antes de disponibilizar o sistema publicamente.

## Funcionalidades

- Cadastro e autenticação de usuários.
- Perfis de apostador, operador e administrador, com autorização verificada no servidor.
- Cadastro de operadores com estado de verificação administrativa.
- Registro e acompanhamento de reclamações.
- Associação de reclamações a operadores verificados.
- Histórico de movimentações e alterações de status.
- Notificações internas relacionadas às atividades da plataforma.
- Registros de auditoria para ações relevantes.
- Rate limiting persistido no PostgreSQL para rotas sensíveis.
- Upload, listagem, download autorizado e exclusão de evidências privadas.
- Expurgo automático de evidências vencidas, quando a política de retenção estiver configurada.

## Tecnologias

| Camada | Tecnologias |
| --- | --- |
| Aplicação | Next.js 15, React 18, TypeScript |
| Interface | Tailwind CSS, Radix UI, shadcn/ui |
| Backend | Next.js Route Handlers |
| Banco de dados | PostgreSQL |
| ORM | Prisma 6 |
| Autenticação | NextAuth |
| Validação | Zod |
| Formulários | React Hook Form |
| Arquivos | API S3-compatible (Cloudflare R2 recomendado) |
| Deploy e agendamento | Vercel |

## Requisitos

- Node.js 20 ou superior.
- pnpm 9.15.9.
- PostgreSQL compatível com Prisma 6.
- Bucket privado S3-compatible para habilitar o fluxo de evidências.

## Configuração local

1. Clone o projeto e instale as dependências:

   ```bash
   git clone https://github.com/eu-waliston/Acordo.git
   cd Acordo
   pnpm install
   ```

2. Crie o arquivo de ambiente:

   ```bash
   cp .env.example .env
   ```

3. Configure as variáveis do PostgreSQL e da autenticação:

   - `DATABASE_URL`
   - `DIRECT_URL`
   - `NEXTAUTH_URL`
   - `NEXTAUTH_SECRET`
   - `RATE_LIMIT_SECRET`
   - `CRON_SECRET`

   Gere segredos fortes e exclusivos:

   ```bash
   openssl rand -base64 32
   ```

4. Para habilitar evidências, configure um bucket **privado** e as variáveis `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID` e `S3_SECRET_ACCESS_KEY`. No Cloudflare R2, use o endpoint S3 da conta e `S3_REGION=auto`. Nunca exponha essas credenciais ao navegador.

5. Aplique as migrations e gere o Prisma Client:

   ```bash
   pnpm db:migrate
   pnpm db:generate
   ```

   Se o banco já existia e recebeu o schema por `prisma db push` antes da adoção de migrations, faça backup e siga o procedimento de baseline descrito em [Operação e implantação](docs/OPERATIONS.md). Não aplique a baseline em um banco vazio nem em um banco que já tenha as tabelas correspondentes.

6. Crie a conta administrativa. Defina temporariamente `ADMIN_EMAIL`, `ADMIN_PASSWORD` (mínimo de 12 caracteres) e, opcionalmente, `ADMIN_NAME` no ambiente:

   ```bash
   pnpm admin:create
   ```

   Remova as variáveis de provisionamento após criar a conta.

7. Inicie o servidor:

   ```bash
   pnpm dev
   ```

   A aplicação ficará disponível em [http://localhost:3000](http://localhost:3000).

## Scripts disponíveis

| Comando | Finalidade |
| --- | --- |
| `pnpm dev` | Inicia o servidor de desenvolvimento |
| `pnpm build` | Gera o Prisma Client e compila a aplicação |
| `pnpm start` | Inicia a aplicação compilada |
| `pnpm lint` | Executa o ESLint |
| `pnpm typecheck` | Verifica os tipos TypeScript |
| `pnpm db:generate` | Gera o Prisma Client |
| `pnpm db:validate` | Valida o schema Prisma |
| `pnpm db:migrate` | Aplica migrations pendentes |
| `pnpm db:migrate:dev --name nome` | Cria/aplica migration durante o desenvolvimento |
| `pnpm test:integration:db` | Executa o script de integração com banco |
| `pnpm admin:create` | Cria ou atualiza a conta administrativa |

## Perfis e permissões

| Perfil | Acesso principal |
| --- | --- |
| Apostador | Criar reclamações, acompanhar seus registros e gerenciar evidências vinculadas às próprias reclamações |
| Operador | Acompanhar reclamações associadas à sua empresa, conforme estado de verificação e autorização |
| Administrador | Gerenciar reclamações e operadores, realizar ações administrativas e acessar recursos autorizados |

A interface não é uma barreira de segurança. As permissões devem ser aplicadas e validadas no servidor em cada operação protegida.

## Segurança implementada

- Autenticação e autorização por perfil.
- Verificação administrativa de operadores. Operadores não verificados não devem receber novas reclamações nem responder às existentes.
- Histórico de movimentações das reclamações.
- AuditLog para ações relevantes.
- Rate limiting com contadores persistidos no PostgreSQL e atualização atômica.
- Identificadores usados no rate limiting protegidos por HMAC.
- Evidências em storage privado, com validação de conteúdo, checksum SHA-256 e URLs temporárias de download.
- Cabeçalhos HTTP de segurança configurados no Vercel.

### Rate limiting

Os limites iniciais são:

| Fluxo | Limite |
| --- | --- |
| Login | 20 por IP e 5 por e-mail a cada 15 minutos |
| Cadastro de apostador | 5 por IP por hora e 3 por e-mail por dia |
| Cadastro de operador | 3 por IP por hora e 2 por e-mail por dia |
| Criação de reclamação | 8 por IP por hora e 4 por e-mail por dia |

Quando o limite é excedido, a API responde com HTTP 429 e o cabeçalho `Retry-After`. Ajuste os valores com base em métricas reais, sem remover a proteção por conveniência.

### Evidências

Os anexos aceitos são PDF, JPEG, PNG, WebP e texto UTF-8, com limite padrão de 4 MB. A validação considera a assinatura do conteúdo (magic bytes), além dos metadados enviados pelo cliente. Os arquivos recebem chaves aleatórias e permanecem em bucket privado.

O download usa URL assinada com validade de 60 segundos, emitida somente após autenticação e autorização. Upload, emissão de URL, exclusão e expurgo são registrados na auditoria. A retenção automática depende de uma política aprovada e da variável `EVIDENCE_RETENTION_DAYS`.

**Limitação conhecida:** não existe scanner antivírus/malware integrado nesta versão. Não trate a validação de formato como análise de segurança do conteúdo.

## Documentação técnica

- [Arquitetura e fluxos](docs/ARCHITECTURE.md)
- [Operação, ambiente e implantação](docs/OPERATIONS.md)

## Licença e uso

Este repositório é um projeto de software em evolução. Consulte os arquivos do repositório para informações adicionais sobre licença e condições de uso.
