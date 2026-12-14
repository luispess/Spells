import { z } from "zod";

// ProseMirror node (estrutura simplificada, validacao estrita)
const prosemirrorMark = z.object({
  type: z.string(),
  attrs: z.record(z.unknown()).optional(),
});

const prosemirrorNode: z.ZodTypeAny = z.lazy(() =>
  z.object({
    type: z.string(),
    attrs: z.record(z.unknown()).optional(),
    marks: z.array(prosemirrorMark).optional(),
    content: z.array(prosemirrorNode).optional(),
    text: z.string().optional(),
  })
);

export const prosemirrorDocumentSchema = z.object({
  type: z.string(),
  attrs: z.record(z.unknown()).optional(),
  content: z.array(prosemirrorNode).optional(),
});

export type ProseMirrorDocument = z.infer<typeof prosemirrorDocumentSchema>;
