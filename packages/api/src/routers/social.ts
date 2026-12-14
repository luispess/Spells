import { z } from "zod";
import { router, protectedProcedure } from "../trpc";


export const socialRouter = router({
  feed: protectedProcedure.query(() => ({ items: [], nextCursor: null })),

  follow: protectedProcedure
    .input(z.object({ targetUserId: z.string().uuid() }))
    .mutation(() => {
      return { ok: true };
    }),

  unfollow: protectedProcedure
    .input(z.object({ targetUserId: z.string().uuid() }))
    .mutation(() => ({ ok: true })),

  report: protectedProcedure
    .input(
      z.object({
        reason: z.string().min(1).max(500),
        contentId: z.string().uuid().optional(),
        commentId: z.string().uuid().optional(),
        userId: z.string().uuid().optional(),
      })
    )
    .mutation(() => ({ ok: true })),

  block: protectedProcedure
    .input(z.object({ blockedUserId: z.string().uuid() }))
    .mutation(() => ({ ok: true })),

  synastry: protectedProcedure
    .input(z.object({ otherUserId: z.string().uuid() }))
    .query(() => ({
      compatibilityScore: null,
      message: "Sinastria calculada via Drizzle + esoteric-core (placeholder)",
    })),
});
