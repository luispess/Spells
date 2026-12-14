// @spells/api — inicializacao tRPC v11 com middleware de sessao e rate limiting.
// Compartilhado entre apps/web e apps/mobile.

import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import type { Session } from "@spells/auth";
export type { Session };

// Contexto compartilhado. Cada app preenche session/req conforme seu ambiente.
export interface TRPCContext {
  session: Session | null;
  userId: string | null;
  ip?: string;
  userAgent?: string;
}

const t = initTRPC.context<TRPCContext>().create({
  transformer: superjson,
  errorFormatter: ({ shape, error }) => ({
    ...shape,
    message: process.env.NODE_ENV === "production" ? "Erro interno" : error.message,
  }),
});

// Middleware de sessao: exige usuario autenticado.
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.session || !ctx.userId) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Sessao nao encontrada" });
  }
  return next({ ctx });
});

// Middleware de rate limit simples (por usuario/IP).
// Producao deve usar Redis; aqui implementacao em memoria por janela deslizante simples.
const rateMap = new Map<string, { count: number; reset: number }>();
const RATE_LIMIT = 60; // requisicoes por janela
const RATE_WINDOW_MS = 60 * 1000;

export const rateLimitedProcedure = t.procedure.use(({ ctx, next }) => {
  const key = ctx.userId ?? ctx.ip ?? "anon";
  const now = Date.now();
  const entry = rateMap.get(key);
  if (!entry || now > entry.reset) {
    rateMap.set(key, { count: 1, reset: now + RATE_WINDOW_MS });
  } else {
    entry.count++;
    if (entry.count > RATE_LIMIT) {
      throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "Muitas requisicoes. Tente novamente mais tarde." });
    }
  }
  return next({ ctx });
});

export const router = t.router;
export const publicProcedure = t.procedure;
export const mergeRouters = t.mergeRouters;
