# Arquitetura da Acordo

## 1. Visão geral

A Acordo é uma aplicação web construída com Next.js 15 e React 18. A camada de servidor utiliza Route Handlers do Next.js, Prisma para acesso ao PostgreSQL e NextAuth para autenticação.

A arquitetura organiza o domínio em torno de três atores:

- **Apostador:** registra e acompanha reclamações.
- **Operador:** representa uma empresa e atua nas reclamações associadas a ela, quando autorizado.
- **Administrador:** realiza operações de gestão e verificação.

O PostgreSQL é a fonte persistente dos dados relacionais e operacionais. Os arquivos de evidência ficam fora do banco, em storage privado compatível com S3. O banco guarda metadados e a chave interna do objeto, não uma URL pública.

## 2. Componentes

| Componente | Responsabilidade |
| --- | --- |
| Next.js / React | Interface web e renderização |
| Route Handlers | Endpoints de aplicação e validação de operações |
| NextAuth | Sessão e autenticação |
| Prisma | Modelagem e acesso ao banco |
| PostgreSQL | Usuários, perfis, reclamações, movimentações, notificações, auditoria, rate limits e metadados de anexos |
| Storage S3-compatible | Conteúdo binário das evidências |
| Vercel Cron | Disparo agendado do processo de expurgo |

## 3. Modelo de domínio

Os principais modelos do Prisma são:

- `User`: identidade, credenciais, papel, estado da conta e dados de consentimento.
- `Bettor`: perfil de apostador associado a um usuário.
- `Operator`: perfil empresarial, estado de verificação e observações administrativas.
- `Reclamacao`: registro principal da reclamação, associado ao apostador e, quando aplicável, ao operador.
- `ReclamacaoMovimentacao`: histórico de alterações e eventos da reclamação.
- `Notificacao`: notificações internas destinadas a usuários.
- `AuditLog`: trilha de ações relevantes realizadas no sistema.
- `RateLimitBucket`: contadores persistidos para controle de abuso.
- `ReclamacaoAnexo`: metadados e estado de evidências armazenadas externamente.

As relações e índices completos devem ser consultados em `prisma/schema.prisma`. Esse arquivo é a referência estrutural do modelo de dados.

## 4. Fluxos centrais

### 4.1 Autenticação e autorização

1. O usuário autentica-se pela camada NextAuth.
2. As operações protegidas validam a sessão no servidor.
3. A autorização considera o papel do usuário e o vínculo com o recurso solicitado.
4. A interface pode ocultar ações indisponíveis, mas a decisão de acesso permanece no servidor.

Não confie em identificadores enviados pelo cliente para decidir propriedade ou autorização. A relação entre usuário, reclamação e operador deve ser confirmada no banco.

### 4.2 Registro e acompanhamento de reclamações

1. O apostador autenticado envia os dados da reclamação.
2. A API aplica validações e rate limiting.
3. A reclamação é persistida no PostgreSQL.
4. As movimentações registram eventos e alterações relevantes.
5. Notificações internas podem ser associadas à reclamação e aos usuários envolvidos.
6. O operador só pode atuar dentro do escopo da empresa associada e conforme seu estado de verificação.

Operadores possuem estado de verificação administrativa. Os estados usados no domínio incluem pendente, em análise, verificado e rejeitado. A verificação documental e a decisão sobre legitimidade exigem procedimento operacional externo ao software.

### 4.3 Evidências privadas

O fluxo de evidências separa metadados e conteúdo:

1. O cliente solicita o envio de um arquivo associado a uma reclamação.
2. O servidor valida sessão, vínculo e autorização.
3. O conteúdo é validado por assinatura/formato real, não apenas pelo nome ou MIME informado.
4. O servidor calcula SHA-256, gera uma chave aleatória e envia o objeto ao storage privado.
5. Os metadados são persistidos em `ReclamacaoAnexo`.
6. Para baixar, o usuário solicita acesso novamente. O servidor revalida a autorização e emite uma URL assinada com validade de 60 segundos.
7. A exclusão e o expurgo atualizam o estado/metadados e removem o objeto do storage conforme a operação.

Os papéis autorizados no fluxo incluem o apostador titular, o operador associado e verificado e o administrador, respeitando as regras implementadas nas rotas. A listagem não deve expor `objectKey`, credenciais ou URLs permanentes.

Formatos aceitos na V1: PDF, JPEG, PNG, WebP e texto UTF-8. O limite padrão é 4 MB.

**Atenção:** a validação de tipo e tamanho não substitui antivírus. A V1 não possui scanner de malware integrado.

### 4.4 Rate limiting

O controle contra abuso utiliza buckets persistidos no PostgreSQL. As chaves são derivadas com HMAC para evitar armazenar diretamente identificadores sensíveis usados no cálculo dos limites. A atualização é atômica para reduzir inconsistências em requisições concorrentes.

Os fluxos protegidos incluem login, cadastro de apostador, cadastro de operador e criação de reclamações. Quando o limite é atingido, a API responde com HTTP 429 e `Retry-After`.

Os valores iniciais e suas janelas estão documentados no README. Devem ser ajustados com base em telemetria e comportamento real, sem desativar a proteção.

## 5. Auditoria e rastreabilidade

A aplicação possui dois registros com finalidades distintas:

- `ReclamacaoMovimentacao`: histórico de eventos e mudanças no ciclo de vida da reclamação.
- `AuditLog`: trilha de ações relevantes, com ator, ação, entidade, identificador, metadados e, quando disponível, informações da requisição.

Eventos relacionados a evidências incluem upload, emissão de URL de download, exclusão e expurgo. Dados sensíveis não devem ser adicionados indiscriminadamente aos metadados de auditoria.

## 6. Banco de dados e migrations

O schema está em `prisma/schema.prisma`; as migrations versionadas ficam em `prisma/migrations`.

- Desenvolvimento: `pnpm db:migrate:dev --name nome-da-migracao`.
- Aplicação de migrations já existentes: `pnpm db:migrate`.
- Validação do schema: `pnpm db:validate`.
- Geração do cliente: `pnpm db:generate`.

Não use `prisma db push` como substituto do fluxo versionado de migrations em ambientes compartilhados ou de produção.

Se um banco legado já recebeu o schema por `prisma db push`, consulte o procedimento de baseline em [Operação e implantação](OPERATIONS.md) antes de aplicar migrations. Sempre faça backup antes de qualquer alteração estrutural em banco com dados.

## 7. Segurança e limites conhecidos

Controles implementados:

- Autenticação e autorização no servidor.
- Verificação de vínculo entre usuário e reclamação.
- Verificação administrativa de operadores.
- Rate limiting persistido.
- Bucket privado e URLs de download temporárias.
- Validação de conteúdo e checksum SHA-256 para anexos.
- Auditoria de operações relevantes.
- Cabeçalhos HTTP de segurança configurados no deploy Vercel.

Limites e responsabilidades operacionais:

- Não há varredura antivírus/malware integrada.
- A retenção automática só deve ser habilitada após definição documentada de prazo, finalidade e base legal.
- A configuração do storage precisa ser validada com credenciais e bucket reais antes de produção.
- A aplicação não substitui a análise jurídica sobre LGPD, retenção, consentimento e obrigações regulatórias.
- A verificação de operadores exige política e análise documental fora do fluxo puramente técnico.

## 8. Referências no repositório

- `prisma/schema.prisma`: modelos e relações do banco.
- `prisma/migrations/`: histórico de mudanças do schema.
- `.env.example`: catálogo de variáveis de ambiente.
- `vercel.json`: configuração de build, cabeçalhos, região e cron.
- `package.json`: scripts e dependências.
- `docs/OPERATIONS.md`: procedimentos de configuração, implantação e operação.
