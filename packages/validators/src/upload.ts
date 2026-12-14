import { z } from "zod";

// Limite rigido de 25 MB por arquivo (abaixo do ~50 MB pratico da API REST do GitHub)
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

const ALLOWED_MIMES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
  "audio/mpeg",
  "audio/wav",
  "audio/ogg",
  "audio/mp4",
  "application/pdf",
] as const;

export const uploadPayloadSchema = z.object({
  fileName: z.string().min(1).max(255),
  mimeType: z.enum(ALLOWED_MIMES),
  sizeBytes: z.number().positive().max(MAX_UPLOAD_BYTES, `Arquivo excede 25 MB`),
  visibility: z.enum(["PUBLIC", "PRIVATE"]),
  ownerUserId: z.string().uuid(),
  description: z.string().optional(),
});

export type UploadPayload = z.infer<typeof uploadPayloadSchema>;
