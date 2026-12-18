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

**Em desenvolvimento / etapas futuras:** verificação documental da legitimidade dos operadores, notificações por e-mail e chat. O fluxo de evidências privadas está sendo introduzido nesta etapa; sua utilização em produção depende da configuração do bucket e das variáveis de ambiente descritas abaixo.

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
   git clone https://github.com/eu-waliston/Acordo.git
   cd Acordo
   pnpm install
   ```

2. Crie o arquivo de ambiente:

   ```bash
   cp .env.example .env
   ```

3. Configure `DATABASE_URL`, `DIRECT_URL`, `NEXTAUTH_URL` e `NEXTAUTH_SECRET`. Gere segredos com `openssl rand -base64 32`.

4. Configure um bucket privado S3-compatible (Cloudflare R2 recomendado) e as variáveis `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID` e `S3_SECRET_ACCESS_KEY`. O bucket não pode ter acesso público. As credenciais ficam exclusivamente no servidor.

5. Execute as migrations e gere o Prisma Client:

   ```bash
   pnpm db:migrate
   pnpm prisma generate
   ```

6. Inicie a aplicação com `pnpm dev`.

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

## Segurança, evidências e LGPD

Os anexos são armazenados em bucket privado S3-compatible. O servidor valida o conteúdo real (assinatura/magic bytes), não confia apenas na extensão ou no MIME declarado, limita o tamanho a 4 MB (compatível com o limite de payload das funções serverless da Vercel) e gera chaves aleatórias. Nesta primeira versão são aceitos PDF, JPEG, PNG, WebP e texto UTF-8; formatos Office e arquivos compactados não são aceitos.

As rotas exigem sessão e verificam o vínculo do usuário com a reclamação: apostador titular, operador associado ou administrador. A emissão de URLs assinadas para download (validade de 60 segundos) é auditada; a URL só é emitida após nova autorização por reclamação. Nenhuma URL pública ou chave de objeto é exposta na listagem.

Uploads, downloads, exclusões e expurgos geram registros no AuditLog. A exclusão solicitada remove o objeto do storage e mantém apenas metadados mínimos de auditoria no banco. A política de retenção automática é configurável por `EVIDENCE_RETENTION_DAYS`; deixe-a vazia até definir prazo, base legal, necessidade de guarda e eventuais obrigações regulatórias com assessoria jurídica. O `vercel.json` agenda `/api/cron/purge-evidence` diariamente às 04:00 UTC. Configure `CRON_SECRET` nas variáveis de ambiente da Vercel; o Cron Job envia esse segredo no cabeçalho `Authorization: Bearer`. Em outros provedores, configure a mesma chamada diária.

**Importante:** a implementação não inclui antivírus ou análise de malware. Antes de aceitar arquivos de usuários em produção, recomenda-se integrar uma etapa de varredura e definir procedimento de resposta a arquivos suspeitos. O bucket deve permanecer privado e as credenciais devem ter apenas as permissões necessárias.

## Proteção contra abuso

As rotas de login, cadastro de apostadores, cadastro de operadores e criação de reclamações usam limites por endereço de origem e, quando aplicável, por e-mail. Os contadores são persistidos no PostgreSQL com atualização atômica. Configure `RATE_LIMIT_SECRET` com um segredo aleatório exclusivo em produção; na ausência dele, o sistema usa `NEXTAUTH_SECRET` como fallback. Respostas bloqueadas retornam HTTP 429 e o cabeçalho `Retry-After`.

## Migração de bancos existentes

A migração `20261218030000_baseline` representa o schema anterior à adoção de migrations. Se o banco já foi criado com `prisma db push`, faça backup e marque somente a baseline como aplicada antes de executar as próximas migrações:

```bash
pnpm prisma migrate resolve --applied 20261218030000_baseline
pnpm db:migrate
```

Em um banco vazio, use diretamente `pnpm db:migrate`. Para criar novas migrações durante o desenvolvimento, use `pnpm db:migrate:dev --name nome-da-migracao`. Não execute a baseline em um banco que já possui as tabelas.

## Identidade

**Acordo**  
*Conflitos resolvidos. Relações equilibradas.*
