import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "../trpc";

export const authRouter = router({
  me: protectedProcedure.query(({ ctx }) => ({
    user: ctx.session?.user ?? null,
  })),
  requestPasswordReset: publicProcedure
    .input(z.object({ email: z.string().email() }))
    .mutation(async () => {
      // Em producao, dispara e-mail de reset via provedor de e-mail.
      return { ok: true, message: "Se o email existir, voce recebera instrucoes." };
    }),
});
