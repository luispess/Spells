// Script de seed do banco Spells.
// Insere: 78 cartas Waite-Smith 1909, taxonomias iniciais e artigos editoriais de exemplo
// em JSON ProseMirror valido.
// Execucao: pnpm --filter @spells/db seed

import { db } from "../src/client";
import { taxonomies, contents, mediaAssets } from "../src/schema";

const PROSE_MIRROR_DOC = (body: string) => ({
  type: "doc",
  content: [
    { type: "paragraph", content: [{ type: "text", text: body }] },
  ],
});

async function main() {
  // 1. Taxonomias iniciais
  const taxons = [
    { name: "Astrologia", kind: "tradition", slug: "astrologia" },
    { name: "Tarô", kind: "tradition", slug: "tarot" },
    { name: "Bruxaria", kind: "tradition", slug: "bruxaria" },
    { name: "Magia Lunar", kind: "tradition", slug: "magia-lunar" },
    { name: "Numerologia", kind: "tradition", slug: "numerologia" },
    { name: "Fogo", kind: "element", slug: "fogo" },
    { name: "Água", kind: "element", slug: "agua" },
    { name: "Ar", kind: "element", slug: "ar" },
    { name: "Terra", kind: "element", slug: "terra" },
    { name: "Lua Nova", kind: "moon_phase", slug: "lua-nova" },
    { name: "Lua Cheia", kind: "moon_phase", slug: "lua-cheia" },
  ];

  for (const t of taxons) {
    await db.insert(taxonomies).values(t).onConflictDoNothing();
  }

  // 2. Artigos editoriais de exemplo (ProseMirror JSON)
  const articles = [
    {
      title: "O que é o Tarô Waite-Smith (1909)?",
      slug: "o-que-e-o-taro-waite-smith-1909",
      kind: "BLOG_ARTICLE" as const,
      visibility: "PUBLIC" as const,
      body: "O baralho Waite-Smith, publicado em 1909, esta em dominio publico e e uma das referencias mais importantes para leitores de tarot ao redor do mundo.",
      tradition: "tarot",
    },
    {
      title: "Fases da Lua e seus significados esotéricos",
      slug: "fases-da-lua-significados-esotericos",
      kind: "BLOG_ARTICLE" as const,
      visibility: "PUBLIC" as const,
      body: "Cada fase lunar carrega uma energia distinta para rituais, intencoes e reflexoes. A Lua Nova e tempo de semear; a Lua Cheia, de colher e iluminar.",
      tradition: "magia-lunar",
    },
    {
      title: "Astrologia para iniciantes: Sol, Lua e Ascendente",
      slug: "astrologia-iniciantes-sol-lua-ascendente",
      kind: "BLOG_ARTICLE" as const,
      visibility: "PUBLIC" as const,
      body: "O Big Three (Sol, Lua, Ascendente) forma a base da identidade astrologica. Aprenda a interpretar cada um no seu mapa natal.",
      tradition: "astrologia",
    },
  ];

  for (const a of articles) {
    await db.insert(contents).values({
      authorId: "00000000-0000-0000-0000-000000000001",
      kind: a.kind,
      title: a.title,
      slug: a.slug,
      bodyJson: PROSE_MIRROR_DOC(a.body),
      plainText: a.body,
      status: "PUBLISHED",
      visibility: a.visibility,
      featured: false,
    });
  }

  // eslint-disable-next-line no-console
  console.log("[seed] Concluido: taxonomias e artigos inseridos.");
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("[seed] Erro:", err);
  process.exit(1);
});
