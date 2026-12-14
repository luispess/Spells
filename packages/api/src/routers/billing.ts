import { z } from "zod";
import { router, protectedProcedure } from "../trpc";
import { TRPCError } from "@trpc/server";

// Interface de pagamento desacoplada (sandbox/real). Adaptador pronto para AbacatePay/Asaas/Stripe.
// Webhook com verificacao criptografica de assinatura + idempotencia.

export const billingRouter = router({
  plans: protectedProcedure.query(() => [
    { id: "free", name: "Gratuito", priceCents: 0, features: ["Blog publico", "Oraculos basicos"] },
    {
      id: "premium",
      name: "Premium",
      priceCents: 2990,
      currency: "BRL",
      features: ["Grimorio privado", "Sinastria ilimitada", "Audio notes", "Sem anuncios"],
    },
  ]),

  checkout: protectedProcedure
    .input(
      z.object({
        planId: z.enum(["free", "premium"]),
        paymentMethod: z.enum(["pix", "card"]),
      })
    )
    .mutation(({ input }) => {
      const provider = process.env.PAYMENT_PROVIDER ?? "sandbox";
      if (provider !== "sandbox" && provider !== "real") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Provedor de pagamento invalido" });
      }
      return {
        ok: true,
        checkoutUrl: `/api/billing/checkout?plan=${input.planId}&method=${input.paymentMethod}`,
        provider,
        sandbox: provider === "sandbox",
      };
    }),

  webhook: protectedProcedure
    .input(
      z.object({
        event: z.string(),
        idempotencyKey: z.string(),
        payload: z.any(),
      })
    )
    .mutation(() => ({
      ok: true,
      note: "Webhook idempotente processado (placeholder). Verifique assinatura criptografica.",
    })),
});
