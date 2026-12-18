# Operação e implantação

Este documento descreve a configuração necessária para executar e operar a Acordo. A existência de suporte no código não significa que um serviço externo já esteja provisionado ou validado em produção.

## 1. Pré-requisitos

- Node.js 20 ou superior.
- pnpm 9.15.9.
- PostgreSQL.
- Projeto de deploy compatível com Next.js 15.
- Bucket privado S3-compatible para evidências.
- Segredos fortes e exclusivos para autenticação, rate limiting e cron.

## 2. Variáveis de ambiente

Use `.env.example` como referência. Não versione arquivos `.env` nem compartilhe credenciais em logs, issues ou mensagens.

| Variável | Obrigatória / uso | Observação |
| --- | --- | --- |
| `DATABASE_URL` | Conexão PostgreSQL usada pela aplicação/Prisma | Use credencial de aplicação com privilégios mínimos necessários |
| `DIRECT_URL` | Conexão direta do Prisma | Necessária para operações de migrations em ambientes com pooler |
| `NEXTAUTH_URL` | URL pública/base da aplicação | Em produção, informe a URL HTTPS real |
| `NEXTAUTH_SECRET` | Segredo de sessão NextAuth | Gere valor aleatório e exclusivo |
| `RATE_LIMIT_SECRET` | HMAC dos identificadores do rate limiting | Use segredo independente; o código possui fallback para `NEXTAUTH_SECRET` |
| `CRON_SECRET` | Proteção da rota de expurgo | Gere valor aleatório e exclusivo |
| `S3_ENDPOINT` | Endpoint do storage S3-compatible | No R2, endpoint S3 da conta |
| `S3_REGION` | Região S3 | Para Cloudflare R2, use `auto` |
| `S3_BUCKET` | Nome do bucket | O bucket deve ser privado |
| `S3_ACCESS_KEY_ID` | Chave de acesso do storage | Apenas no servidor |
| `S3_SECRET_ACCESS_KEY` | Segredo de acesso do storage | Apenas no servidor |
| `EVIDENCE_MAX_FILE_SIZE_MB` | Limite de tamanho dos anexos | Padrão documentado: 4 MB |
| `EVIDENCE_RETENTION_DAYS` | Prazo de retenção automática | Deixe vazio até aprovar política de retenção |
| `ADMIN_NAME` | Provisionamento inicial do administrador | Usada por `pnpm admin:create` |
| `ADMIN_EMAIL` | Provisionamento inicial do administrador | Usada por `pnpm admin:create` |
| `ADMIN_PASSWORD` | Provisionamento inicial do administrador | Mínimo de 12 caracteres; remover após uso |

Gere segredos com:

```bash
openssl rand -base64 32
```

Não reutilize o mesmo segredo para NextAuth, rate limiting e cron. Não coloque credenciais S3 em variáveis prefixadas com `NEXT_PUBLIC_`.

## 3. Banco de dados

### Banco novo

Configure `DATABASE_URL` e `DIRECT_URL`, depois execute:

```bash
pnpm install
pnpm db:validate
pnpm db:migrate
pnpm db:generate
```

### Banco legado com schema criado por db push

A migration `20261218030000_baseline` representa o schema que existia antes da adoção de migrations. Se o banco já possui essas tabelas porque recebeu o schema por `prisma db push`:

1. Faça e valide um backup.
2. Confirme que o schema existente corresponde ao conteúdo esperado pela baseline.
3. Marque a baseline como aplicada.
4. Aplique somente as migrations posteriores.

```bash
pnpm prisma migrate resolve --applied 20261218030000_baseline
pnpm db:migrate
pnpm db:generate
```

**Não execute esse procedimento em banco vazio.** Não marque uma baseline como aplicada sem conferir o schema e sem backup.

### Alterações futuras

Crie migrations durante o desenvolvimento:

```bash
pnpm db:migrate:dev --name descricao_da_alteracao
```

Revise o SQL gerado e versione a migration junto com a alteração do schema. Em deploy, aplique migrations existentes com `pnpm db:migrate`.

## 4. Provisionamento do administrador

Defina temporariamente as variáveis `ADMIN_EMAIL`, `ADMIN_PASSWORD` e, se desejado, `ADMIN_NAME`. Execute:

```bash
pnpm admin:create
```

Depois do provisionamento, remova essas variáveis do ambiente de execução. Use uma senha exclusiva e armazene-a em um gerenciador de senhas.

## 5. Storage privado de evidências

A V1 utiliza storage S3-compatible; Cloudflare R2 é a opção recomendada na configuração de exemplo.

Checklist de configuração:

- Criar bucket privado, sem acesso público.
- Criar credenciais dedicadas à aplicação.
- Conceder somente permissões necessárias para leitura, gravação e exclusão de objetos.
- Configurar endpoint, região, bucket e credenciais no ambiente do servidor.
- Validar upload, listagem, download autorizado e exclusão em ambiente de staging.
- Confirmar que o navegador não recebe credenciais nem chaves internas dos objetos.
- Confirmar que URLs assinadas expiram conforme esperado.

Os arquivos aceitos são PDF, JPEG, PNG, WebP e texto UTF-8. O limite padrão é 4 MB. O servidor valida a assinatura do conteúdo e calcula SHA-256. O download é entregue por URL assinada com validade de 60 segundos.

**Não considerar o storage pronto para produção até que essas operações sejam testadas com as credenciais e o bucket reais do ambiente de destino.**

### Malware

A aplicação ainda não possui scanner antivírus/malware. A validação de extensão, MIME, magic bytes e tamanho não garante que o conteúdo esteja livre de código malicioso. Antes de aceitar uploads publicamente, planeje uma etapa de varredura e um procedimento para arquivos suspeitos.

## 6. Retenção e expurgo automático

A Vercel agenda a rota `/api/cron/purge-evidence` diariamente às 04:00 UTC, conforme `vercel.json`.

- Configure `CRON_SECRET` no ambiente da Vercel.
- A chamada agendada deve enviar o segredo no cabeçalho `Authorization: Bearer <CRON_SECRET>`.
- Em outro provedor, configure uma chamada diária equivalente com autenticação.
- Defina `EVIDENCE_RETENTION_DAYS` somente depois de aprovar prazo, finalidade, base legal e obrigações de guarda.
- Faça um teste controlado em staging e confira os registros de auditoria.

Se a política de retenção não estiver configurada, o processo não deve apagar arquivos por conta própria. Não invente um prazo padrão: a decisão depende de análise jurídica e operacional.

## 7. Rate limiting

Os contadores ficam no PostgreSQL. A disponibilidade do banco é necessária para que essa proteção funcione corretamente.

Limites iniciais:

| Fluxo | Por IP | Por e-mail | Janela |
| --- | ---: | ---: | --- |
| Login | 20 | 5 | 15 minutos |
| Cadastro de apostador | 5 | 3 | IP: 1 hora; e-mail: 1 dia |
| Cadastro de operador | 3 | 2 | IP: 1 hora; e-mail: 1 dia |
| Criação de reclamação | 8 | 4 | IP: 1 hora; e-mail: 1 dia |

Ao exceder o limite, a API responde HTTP 429 e informa `Retry-After`. Acompanhe falsos positivos e tentativas de abuso antes de alterar os limites.

## 8. Deploy na Vercel

O arquivo `vercel.json` configura:

- Framework Next.js.
- Build com geração do Prisma Client.
- Região `gru1`.
- Cabeçalhos `X-Content-Type-Options`, `X-Frame-Options` e `X-XSS-Protection`.
- Cron diário para expurgo de evidências.

Antes do deploy:

1. Configure todas as variáveis de ambiente no projeto Vercel.
2. Confirme que o PostgreSQL é acessível pelo ambiente de execução.
3. Confirme que `DIRECT_URL` permite aplicar migrations.
4. Valide o bucket privado e as credenciais S3.
5. Configure `CRON_SECRET`.
6. Execute e valide migrations com backup e plano de rollback.
7. Faça build e testes em staging.
8. Teste os fluxos críticos com contas de cada perfil.

O comando de build configurado é `prisma generate && next build`. O deploy não deve ser considerado validado apenas porque a compilação terminou.

## 9. Checklist de estabilização antes de produção

- [ ] Variáveis de ambiente revisadas, sem segredos versionados.
- [ ] Segredos exclusivos e fortes configurados.
- [ ] Backup do PostgreSQL realizado e restauração testada.
- [ ] Migrations aplicadas e estado conferido.
- [ ] Conta administrativa provisionada e variáveis temporárias removidas.
- [ ] Storage real configurado como privado.
- [ ] Upload, autorização, download e exclusão de evidências testados.
- [ ] Expurgo testado em staging com política de retenção aprovada.
- [ ] Cron autenticado e executando no horário esperado.
- [ ] Fluxos de apostador, operador e administrador testados.
- [ ] Rate limiting validado nas rotas sensíveis.
- [ ] Logs e erros de produção revisados.
- [ ] Procedimentos de suporte, incidente e resposta a arquivos suspeitos definidos.
- [ ] Revisão LGPD/jurídica de consentimento, retenção e descarte realizada.
- [ ] Plano de varredura antivírus/malware definido antes de liberar uploads publicamente.

## 10. Rotina de manutenção

- Revisar dependências e alertas de segurança periodicamente.
- Monitorar erros de autenticação, HTTP 429, falhas de storage e falhas de cron.
- Verificar crescimento do banco e do bucket.
- Confirmar backups e testar restauração.
- Revisar acessos administrativos e credenciais de storage.
- Revisar a política de retenção sempre que houver mudança de finalidade ou obrigação regulatória.
- Manter migrations e documentação atualizadas junto com cada alteração relevante.
