# Dockerfile multi-stage para o Next.js standalone (Spells web)
FROM node:20-alpine AS base

# Etapa 1: deps — copia o workspace inteiro para pnpm resolver os pacotes locais
FROM node:20-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY . .
RUN corepack enable && pnpm install --no-frozen-lockfile --ignore-scripts

# Etapa 2: builder — reusa a árvore instalada e faz o build do Next.js
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app ./
ENV NEXT_TELEMETRY_DISABLED=1
RUN rm -rf .next && corepack enable && pnpm --filter @spells/web build

# Etapa 3: runner
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/apps/web/.next/standalone ./
COPY --from=builder /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=builder /app/apps/web/public ./apps/web/public

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "apps/web/server.js"]
