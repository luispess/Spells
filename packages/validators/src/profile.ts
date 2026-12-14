import { z } from "zod";

export const profileSchema = z.object({
  handle: z
    .string()
    .min(3, "Handle deve ter no mínimo 3 caracteres")
    .max(30, "Handle deve ter no máximo 30 caracteres")
    .regex(/^[a-z0-9_]+$/, "Use apenas letras minúsculas, números e underline"),
  displayName: z.string().min(1).max(60).optional(),
  bio: z.string().max(500).optional(),
  bigThreeVisible: z.boolean().default(true),
  sunSignVisible: z.boolean().default(true),
  moonSignVisible: z.boolean().default(true),
  ascendantSignVisible: z.boolean().default(true),
  birthDataVisible: z.boolean().default(false),
  ageVerified: z.boolean().default(false),
});

export type ProfileInput = z.infer<typeof profileSchema>;
