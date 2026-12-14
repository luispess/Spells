// Roteador raiz que agrega todos os routers de modulo.
import { router } from "../trpc";
import { authRouter } from "./auth";
import { oracleRouter } from "./oracle";
import { blogRouter } from "./blog";
import { socialRouter } from "./social";
import { grimoireRouter } from "./grimoire";
import { mediaRouter } from "./media";
import { moderationRouter } from "./moderation";
import { billingRouter } from "./billing";

export const appRouter = router({
  auth: authRouter,
  oracle: oracleRouter,
  blog: blogRouter,
  social: socialRouter,
  grimoire: grimoireRouter,
  media: mediaRouter,
  moderation: moderationRouter,
  billing: billingRouter,
});

export type AppRouter = typeof appRouter;
