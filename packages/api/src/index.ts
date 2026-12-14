// @spells/api — roteadores tRPC compartilhados.
export { router, publicProcedure, protectedProcedure, rateLimitedProcedure, type TRPCContext } from "./trpc";
export { appRouter, type AppRouter } from "./routers/app";
export { createTRPCClient } from "./client";
