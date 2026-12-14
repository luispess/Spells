import { z } from "zod";
import { router, protectedProcedure } from "../trpc";
import { TRPCError } from "@trpc/server";

// Integracao omni-moderation (OpenAI Moderation API) antes de persistir qualquer conteudo.
// Google Perspective NAO e usada (descontinuada em 31/12/2026).

export const moderationRouter = router({
  scan: protectedProcedure
    .input(
      z.object({
        content: z.string().min(1).max(10000),
        kind: z.enum(["POST", "COMMENT", "BIO", "GRIMOIRE_ENTRY", "AI_INPUT"]),
      })
    )
    .mutation(async ({ input }) => {
      const apiKey = process.env.OPENAI_API_KEY;
      if (!apiKey) {
        // Desenvolvimento: modo mock explícito. Producao nao silencia falha de moderacao.
        if (process.env.NODE_ENV === "development") {
          return { allowed: true, mock: true, categories: {} };
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "OPENAI_API_KEY nao configurada",
        });
      }

      try {
        const res = await fetch("https://api.openai.com/v1/moderations", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ input: input.content, model: "omni-moderation-latest" }),
        });
        if (!res.ok) {
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Falha na API de moderacao" });
        }
        const data = await res.json();
        const result = data.results?.[0];
        return {
          allowed: !result?.flagged,
          flagged: result?.flagged ?? false,
          categories: result?.categories ?? {},
        };
      } catch (e) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: e instanceof Error ? e.message : "Erro de moderacao",
        });
      }
    }),

  // Filtro de regras específicas do nicho (curas médicas, diagnósticos, golpes, garantias financeiras)
  nicheRules: protectedProcedure
    .input(z.object({ content: z.string().min(1) }))
    .query(({ input }) => {
      const lower = input.content.toLowerCase();
      const flags: string[] = [];
      const medical = /cur|cura|doenca|doença|trat|diagnost|diagnóst/.test(lower);
      const financial = /garantia|rico rapido|ganhe|investimento seguro/.test(lower);
      const extortion = /extorsao|extorsão|amaldicoa|amaldiçoa|maledicao|maledição/.test(lower);
      if (medical) flags.push("promessa_medica");
      if (financial) flags.push("garantia_financeira");
      if (extortion) flags.push("golpe_espiritual");
      return { flags, blocked: flags.length > 0 };
    }),
});
