import { z } from "zod";

export const moderationSchema = z.object({
  content: z.string().min(1).max(10000),
  kind: z.enum(["POST", "COMMENT", "BIO", "GRIMOIRE_ENTRY", "AI_INPUT"]),
  userId: z.string().uuid().optional(),
});

export type ModerationInput = z.infer<typeof moderationSchema>;
