import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "../trpc";
import { hybridSearchContents } from "@spells/db";
import { prosemirrorDocumentSchema } from "@spells/validators";
import { db } from "@spells/db/client";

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
      const { rows } = await db.query(
        `SELECT id, author_id, kind, title, slug, body_json, plain_text, status, visibility, featured, published_at, created_at, updated_at
         FROM contents
         WHERE slug = $1 AND status = 'PUBLISHED'
         LIMIT 1`,
        [input.slug]
      );

      if (!rows || rows.length === 0) {
        throw new Error("Artigo não encontrado");
      }

      const row = rows[0];
      return {
        id: row.id,
        authorId: row.author_id,
        kind: row.kind,
        title: row.title,
        slug: row.slug,
        bodyJson: row.body_json,
        plainText: row.plain_text,
        status: row.status,
        visibility: row.visibility,
        featured: row.featured,
        publishedAt: row.published_at,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      };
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
    .mutation(async ({ ctx, input }) => {
      if (!ctx.session?.userId) {
        throw new Error("Não autorizado");
      }

      const publishedAt = input.status === "PUBLISHED" ? new Date().toISOString() : null;

      const { rows } = await db.query(
        `INSERT INTO contents (author_id, kind, title, slug, body_json, plain_text, status, visibility, featured, published_at, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())
         RETURNING id, slug`,
        [
          ctx.session.userId,
          "BLOG_ARTICLE",
          input.title,
          input.slug,
          JSON.stringify(input.bodyJson),
          input.plainText,
          input.status,
          input.visibility,
          false,
          publishedAt,
        ]
      );

      return { ok: true, id: rows[0].id, slug: rows[0].slug };
    }),
});
