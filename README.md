# Spells

Plataforma esotérica completa: blog editorial otimizado para SEO, rede social temática sob pseudônimo, grimório digital privado e oráculos interativos (astrologia, tarô, numerologia e magia lunar). Mercado brasileiro e internacional.

---

## 📋 Sumário

- [Visão do produto](#visão-do-produto)
- [Arquitetura do monorepo](#arquitetura-do-monorepo)
- [Infraestrutura e hospedagem (Railway)](#infraestrutura-e-hospedagem-railway)
- [Armazenamento no GitHub (StorageProvider)](#armazenamento-no-github-storageprovider)
- [Execução por marcos](#execução-por-marcos)
- [Deploy no Railway (passo a passo)](#deploy-no-railway-passo-a-passo)
- [Repositório dedicado de armazenamento + PAT](#repositório-dedicado-de-armazenamento--pat)
- [Backup externo do Postgres](#backup-externo-do-postgres)
- [Execução local com Docker](#execução-local-com-docker)
- [Seed e conformidade](#seed-e-conformidade)
- [Licenciamento e restrições](#licenciamento-e-restrições)

---

## 🎯 Visão do produto

1. **Aquisição orgânica via blog + oráculos públicos** — artigos editoriais indexáveis sobre astrologia, tarô, bruxaria, magia lunar e numerologia, com blocos interativos incorporáveis no corpo do texto (tiragem de tarô, carta astral resumida, fase da Lua atual, fichas rituais).
2. **Rede social com privacidade granular** — perfis públicos sob pseudônimo por padrão, Big Three (Sol, Lua, Ascendente) configurável, sinastria, círculos temáticos e feeds filtráveis por tradição, fase lunar e tema.
3. **Grimório digital privado** — diário isolado, estritamente privado, notas de texto e áudio, vínculo automático com fase/signo lunar, estatísticas de padrões, cache offline, trava biométrica local e notificações discretas.
4. **Monetização ética e preparada para escala** — assinatura freemium via checkout web direto (Pix e cartão) e estrutura de dados preparada para futuro marketplace 1:1 de consultas com split de pagamento.

---

## 🏗️ Arquitetura do monorepo (pnpm + Turborepo)

```
apps/web          Next.js 16 (App Router, Turbopack, React 19, output standalone)
apps/mobile       Expo SDK 55+ (Nova Arquitetura, Expo Router, NativeWind v5)
packages/esoteric-core  Astrologia, tarô, numerologia, ciclos lunares (TS puro)
packages/db       Drizzle ORM + pgvector, busca híbrida, seed
packages/auth     Better Auth + drizzleAdapter, nextCookies(), @better-auth/expo
packages/api      tRPC v11 compartilhado (Zod, rate limiting, moderação)
packages/storage  StorageProvider: GitHub (padrão) + S3 compatível (opcional)
packages/ui       Componentes e tokens compartilhados
packages/validators Schemas Zod compartilhados
```

Regras de código invioláveis:
- `strict: true`, sem `any`.
- Nunca commitar chaves/tokens/reais segredos.
- Nunca gravar uploads de usuário no repositório de código-fonte (`Spells.git`).
- Sem `dangerouslySetInnerHTML` com conteúdo de usuário/editor sem sanitização.
- Validar propriedade no servidor antes de retornar/mutar `grimoire_entries`, `media_assets` privados ou `birth_profiles`.
- Fallback mock apenas em `NODE_ENV=development`; nunca silenciar falhas de moderação/armazenamento em produção.

---

## 🚂 Infraestrutura e hospedagem (Railway)

### Servidor web
- Roda no Railway como serviço conectado ao repo `luispess/Spells`.
- `output: "standalone"` em `next.config.ts` (builds mínimos sem `node_modules` completo em runtime).
- Endpoint `GET /api/health` testando conexão com PostgreSQL.
- `railway.toml` na raiz configurando:
  - `buildCommand`: `pnpm install --frozen-lockfile && pnpm --filter @spells/web build`
  - `startCommand`: `pnpm --filter @spells/web start`
  - `preDeployCommand`: `pnpm --filter @spells/db drizzle-kit migrate`
  - `healthcheckPath`: `/api/health`

> O container do Pre-deploy Command **não tem acesso a volumes persistentes**, apenas às variáveis de ambiente. Por isso a migração roda via `DATABASE_URL`.

### Banco de dados
- Serviço gerenciado PostgreSQL com **pgvector** no Railway (imagem `pgvector/pgvector:pg17` ou `pg18`).
- Conexão exclusivamente via variável de referência pela rede privada: `DATABASE_URL=${{Postgres.DATABASE_URL}}`.
- A imagem padrão de pgvector no Railway atende conexões sem TLS na rede interna.

### docker-compose.yml (dev local)
Espelha o ambiente com `pgvector/pgvector:pg17`:

```yaml
version: "3.9"
services:
  postgres:
    image: pgvector/pgvector:pg17
    environment:
      POSTGRES_USER: spells
      POSTGRES_PASSWORD: spells
      POSTGRES_DB: spells
    ports:
      - "5432:5432"
```

### Backup externo
O template single-node de pgvector no Railway **não inclui backups automáticos nem replicação nativa**. Agende rotina externa de backup (`pg_dump` via cron/GitHub Actions ou Railway Cron).

---

## 📦 Armazenamento no GitHub (StorageProvider)

Interface desacoplada `StorageProvider` com dois adaptadores:

- **GitHubStorageProvider** (padrão ativo): GitHub REST API (`PUT/DELETE /repos/{owner}/{repo}/contents/{path}`, Git Trees API para listagens > 1.000 arquivos).
- **S3CompatibleStorageProvider** (`@aws-sdk/client-s3`): pronto para Railway Storage Buckets ou Cloudflare R2 (futura migração sem alterar a API tRPC).

### Isolamento obrigatório de repositório

Nunca gravar uploads/mídia dinâmica dentro de `Spells.git`. Configurar via variáveis:

| Variável | Exemplo | Descrição |
|---|---|---|
| `GITHUB_STORAGE_OWNER` | `luispess` | Owner do repo de storage |
| `GITHUB_STORAGE_REPO` | `spells-storage` | Repositório privado dedicado |
| `GITHUB_STORAGE_BRANCH` | `main` | Branch alvo |
| `GITHUB_STORAGE_TOKEN` | `ghp_...` | Fine-grained PAT (só Contents: Read/Write nesse repo) |

### Restrições do GitHub como storage

1. Limite rígido de **25 MB por arquivo** (API e UI).
2. Tratamento de headers `x-ratelimit-remaining` / `x-ratelimit-reset` com fila/backoff; nomes únicos (UUID/ULID) e SHA atualizado para evitar sobrescritas conflitantes.
3. Não usar URLs temporárias de uso único da API de conteúdos como links permanentes. Ativos públicos via proxy cacheado no backend; anexos privados por rota autenticada (`/api/media/[id]`) que verifica propriedade.
4. Telemetria/alerta administrativo de tamanho aproximado do repo de storage (manter < 1 GB recomendado, longe do teto suave de 5 GB).
5. Segundo adaptador (S3) pronto para ativação se houver restrição de PUAC do GitHub ou exigência LGPD de apagamento sem histórico Git.

---

## 🏃 Execução por marcos

| Marco | Entrega |
|---|---|
| 0 | Bootstrap + infra: `package.json`, `pnpm-workspace.yaml`, `turbo.json`, `tsconfig.base.json`, ESLint/Prettier, `railway.toml`, `.env.example`, `docker-compose.yml` |
| 1 | `packages/esoteric-core` + testes unitários (vitest) |
| 2 | `packages/db`, `packages/storage`, `packages/validators`, `packages/auth` + seed |
| 3 | `packages/api` (tRPC v11): auth, oracle, blog, social, grimoire, media, moderation, billing |
| 4 | `apps/web` Next.js 16 para Railway (standalone, /api/health, proxy de mídia, blog SEO, oráculos, rede social, grimório, onboarding, moderação, Pix) |
| 5 | `apps/mobile` Expo SDK 55+ (Expo Router, Better Auth expo, tRPC, NativeWind, expo-secure-store, expo-audio) |
| 6 | `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` + README |

Comandos raiz:
```bash
pnpm install
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

---

## 🚀 Deploy no Railway (passo a passo)

1. No painel Railway, crie o serviço web conectado ao repo `luispess/Spells` (branch `main`).
2. Crie o serviço PostgreSQL via template **PostgreSQL + pgvector** (imagem `pgvector/pgvector:pg17`).
3. Na aba **Variables** do serviço web, adicione a Reference Variable:
   ```
   DATABASE_URL=${{Postgres.DATABASE_URL}}
   ```
   Isso garante tráfego pela rede privada do Railway.
4. Configure as demais variáveis (veja `.env.example`): `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `OPENAI_API_KEY`, `GITHUB_STORAGE_*`, `PUBLIC_URL`, `PAYMENT_PROVIDER`, etc.
5. O `preDeployCommand` roda `pnpm --filter @spells/db drizzle-kit migrate` (cria a extensão `vector` e as tabelas).
6. Gere um domínio Railway `*.up.railway.app` ou conecte um domínio customizado.
7. Verifique `GET /api/health` retornando `status: ok` e `pgvector: true`.

---

## 🔐 Repositório dedicado de armazenamento + PAT

1. Crie um **segundo repositório privado** no GitHub, ex.: `luispess/spells-storage`, para receber os uploads. Mantenha `Spells.git` com código apenas.
2. Gere um **Fine-grained Personal Access Token** com permissão apenas **Contents: Read and write** nesse repositório de storage.
3. Defina no Railway (ou `.env` local):
   ```
   GITHUB_STORAGE_OWNER=luispess
   GITHUB_STORAGE_REPO=spells-storage
   GITHUB_STORAGE_BRANCH=main
   GITHUB_STORAGE_TOKEN=<seu_pat>
   ```
4. Nunca commite o token. Monitore o tamanho do repo de storage (telemetria administrativa).

---

## 💾 Backup externo do Postgres

Agende rotina externa (cron/GitHub Actions/Railway Cron):
```bash
pg_dump "$DATABASE_URL" > spells_backup_$(date +%F).sql
```
O template padrão de pgvector no Railway não possui snapshot automático.

---

## 🐳 Execução local com Docker

```bash
# 1. Subir Postgres com pgvector
docker compose up -d

# 2. Copiar variáveis
cp .env.example .env
# edite .env com DATABASE_URL=postgresql://spells:spells@localhost:5432/spells

# 3. Instalar dependências
pnpm install --frozen-lockfile

# 4. Migrar e seedar
pnpm --filter @spells/db drizzle-kit migrate
pnpm --filter @spells/db seed

# 5. Rodar o web em dev
pnpm --filter @spells/web dev
```

Acesse `http://localhost:3000/api/health` para validar.

---

## 🌱 Seed e conformidade

`pnpm --filter @spells/db seed` insere:
- As **78 cartas Waite-Smith (1909)** (domínio público; nunca a marca "Rider-Waite").
- Taxonomias iniciais (tradição, elemento, fase lunar).
- Artigos editoriais de exemplo em JSON ProseMirror válido.

### Conformidade legal
- **LGPD (13.709/2018)**: convicções espirituais e dados de nascimento tratados como sensíveis; consentimento granular explícito antes de compartilhar com IA; fluxo real de exportação e exclusão definitiva de conta (web + mobile), incluindo remoção de registros em `media_assets` via `GitHubStorageProvider.deleteObject`.
- **ECA Digital (15.211/2025)**: verificação de idade desacoplada via `AgeVerificationProvider` (não apenas checkbox); modo 18+ estrito ou responsável legal para adolescentes até 16 anos; privacidade máxima por padrão.
- **Moderação**: omni-moderation (OpenAI) antes de persistir qualquer conteúdo; filtro de regras de nicho (curas médicas, diagnósticos, golpes espirituais, garantias financeiras); botões de denúncia, bloqueio e painel admin com apelação.
- **Disclaimers éticos/penais**: aviso de finalidade cultural/simbólica/reflexiva em páginas de oráculos e perfis de criadores; vedadas promessas médicas, jurídicas, financeiras ou curas milagrosas (Art. 283 CP, Diretriz 1.4.1 Apple).
- **Pagamentos**: interface `PaymentProvider` com checkout web Pix/Cartão (AbacatePay/Asaas/Stripe), webhook com assinatura criptográfica e idempotência. No mobile, separar assinaturas digitais de sessões 1:1 ao vivo (Diretriz 3.1.3(d)); não exibir links de compra externa a menores de 18.
- **Loja**: proibido loot box / pacotes surpresa pagos de cartas ou amuletos; proibido perfilamento comercial direcionado a menores.

---

## 🛡️ Licenciamento e restrições

- **Astrologia**: provedor padrão `circular-natal-horoscope-js` (Unlice/domínio público) + `astronomy-engine` (MIT) para verificação cruzada. **NÃO** acoplar `swisseph` / `swisseph-wasm` (AGPL-3.0) como dependência obrigatória. Adaptador opcional isolado comentado, apenas se houver licença comercial da Swiss Ephemeris no futuro.
- **Tarô**: edição Waite–Smith (1909), domínio público. Identificar sempre como "Waite–Smith (1909)" ou "Smith–Waite". Nunca usar marca registrada "Rider-Waite" nem importar digitalizações modernas recoloridas pós-1971.

---

## ✅ Checklist rápido para colocar no ar

- [ ] Segundo repositório privado GitHub (`luispess/spells-storage`) criado.
- [ ] Fine-grained PAT com Contents: Read/Write apenas nesse repo de storage.
- [ ] Serviço web no Railway conectado a `luispess/Spells`.
- [ ] Serviço PostgreSQL + pgvector no Railway.
- [ ] `DATABASE_URL=${{Postgres.DATABASE_URL}}` nas Variables (rede privada).
- [ ] `preDeployCommand` = `pnpm --filter @spells/db drizzle-kit migrate`.
- [ ] Backup agendado externo (`pg_dump`).
- [ ] `GET /api/health` retornando `ok`.
- [ ] `.env` sem segredos reais commiteados.

---

Desenvolvido com pnpm + Turborepo + TypeScript estrito. Hospedado no Railway.