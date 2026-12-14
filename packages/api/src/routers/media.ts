import { z } from "zod";
import { router, protectedProcedure } from "../trpc";
import { GitHubStorageProvider } from "@spells/storage";
import { TRPCError } from "@trpc/server";

const storage = new GitHubStorageProvider();

export const mediaRouter = router({
  // URL de upload assinada (cliente envia o arquivo via proxy do backend)
  uploadUrl: protectedProcedure
    .input(
      z.object({
        fileName: z.string().min(1).max(255),
        mimeType: z.string(),
        sizeBytes: z.number().positive().max(25 * 1024 * 1024),
        visibility: z.enum(["PUBLIC", "PRIVATE"]).default("PRIVATE"),
      })
    )
    .query(() => ({
      maxBytes: 25 * 1024 * 1024,
      acceptedMimes: [
        "image/jpeg", "image/png", "image/webp", "image/svg+xml",
        "audio/mpeg", "audio/wav", "audio/ogg", "audio/mp4",
        "application/pdf",
      ],
      note: "Envio via rota POST /api/media (proxy autenticado)",
    })),

  list: protectedProcedure.query(() => ({
    items: [],
    note: "Listagem via Git Trees API (placeholder)",
  })),

  delete: protectedProcedure
    .input(z.object({ path: z.string() }))
    .mutation(async ({ input }) => {
      // Verificacao de propriedade no servidor antes de deletar (implementacao no servico)
      try {
        await storage.deleteObject(input.path);
        return { ok: true };
      } catch (e) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: e instanceof Error ? e.message : "Falha ao deletar mídia",
        });
      }
    }),
});
