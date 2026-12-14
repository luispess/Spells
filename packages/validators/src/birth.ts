import { z } from "zod";

export const birthDataSchema = z.object({
  fullName: z.string().min(1, "Nome completo é obrigatório"),
  dateOfBirth: z.string().datetime({ message: "Data de nascimento inválida" }),
  timeOfBirth: z
    .string()
    .regex(/^([0-1]\d|2[0-3]):[0-5]\d$/, "Hora inválida (HH:MM)")
    .optional(),
  city: z.string().min(1, "Cidade é obrigatória"),
  country: z.string().min(1, "País é obrigatório"),
  consentAi: z.boolean().refine((v) => v === true, {
    message: "Consentimento para IA é obrigatório",
  }),
  consentLgpd: z.boolean().refine((v) => v === true, {
    message: "Consentimento LGPD é obrigatório",
  }),
  ageVerified: z.boolean().refine((v) => v === true, {
    message: "Verificação de idade é obrigatória",
  }),
});

export type BirthDataInput = z.infer<typeof birthDataSchema>;
