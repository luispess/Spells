import { z } from "zod";
import { router, protectedProcedure } from "../trpc";
import { TRPCError } from "@trpc/server";

export const grimoireRouter = router({
  list: protectedProcedure.query(() => ({
    entries: [],
    message: "Grimorio privado do usuario (placeholder). Somente o autor acessa.",
  })),

  create: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1).max(200),
        bodyJson: z.any(),
        plainText: z.string().min(1),
        audioAssetId: z.string().uuid().optional(),
        mood: z.enum(["POSITIVE", "NEUTRAL", "NEGATIVE"]).optional(),
        lunarPhase: z.string().optional(),
        moonSign: z.string().optional(),
        tags: z.array(z.string()).default([]),
      })
    )
    .mutation(() => ({ ok: true })),

  get: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(() => {
      // Verificacao de propriedade obrigatoria no servidor (implementacao no servico)
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Entrada nao encontrada ou nao pertence ao usuario",
      });
    }),
});
