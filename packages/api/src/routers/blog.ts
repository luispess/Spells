import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "../trpc";
import { hybridSearchContents } from "@spells/db";
import { prosemirrorDocumentSchema } from "@spells/validators";

export const blogRouter = router({
  list: publicProcedure
    .input(
      z.object({
        q: z.string().optional(),
        tradition: z.string().optional(),
        visibility: z.enum(["PUBLIC", "CIRCLE", "PRIVATE"]).optional().default("PUBLIC"),
        limit: z.number().min(1).max(50).default(20),
      })
    )
    .query(async ({ input }) => {
      return hybridSearchContents({
        query: input.q,
        visibility: input.visibility as "PUBLIC" | "CIRCLE" | "PRIVATE",
        tradition: input.tradition,
        limit: input.limit,
      });
    }),

  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      return { slug: input.slug, message: "Consulte por slug via Drizzle (placeholder)" };
    }),

  create: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1).max(300),
        slug: z.string().min(1).max(300),
        bodyJson: prosemirrorDocumentSchema,
        plainText: z.string().min(1),
        status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED", "MODERATED"]).default("DRAFT"),
        visibility: z.enum(["PUBLIC", "CIRCLE", "PRIVATE"]).default("PUBLIC"),
      })
    )
    .mutation(async () => {
      return { ok: true, message: "Artigo criado (placeholder). Insira no DB via Drizzle." };
    }),
});
