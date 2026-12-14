// Script de seed do banco Spells (SQL bruto via db.query).
// Insere: taxonomias iniciais e artigos editoriais de exemplo.
// Execucao: pnpm --filter @spells/db seed

import { db } from "../src/client";

async function main() {
  // 1. Taxonomias iniciais
  const taxons = [
    ["Astrologia", "tradition", "astrologia"],
    ["Tarô", "tradition", "tarot"],
    ["Bruxaria", "tradition", "bruxaria"],
    ["Magia Lunar", "tradition", "magia-lunar"],
    ["Numerologia", "tradition", "numerologia"],
    ["Fogo", "element", "fogo"],
    ["Água", "element", "agua"],
    ["Ar", "element", "ar"],
    ["Terra", "element", "terra"],
    ["Lua Nova", "moon_phase", "lua-nova"],
    ["Lua Cheia", "moon_phase", "lua-cheia"],
  ];

  for (const [name, kind, slug] of taxons) {
    await db.query(
      `INSERT INTO taxonomies (name, kind, slug) VALUES ($1, $2, $3) ON CONFLICT (slug) DO NOTHING`,
      [name, kind, slug]
    );
  }

  // 2. Artigos editoriais de exemplo (JSON ProseMirror valido)
  const articles = [
    [
      "O que é o Tarô Waite-Smith (1909)?",
      "o-que-e-o-taro-waite-smith-1909",
      "BLOG_ARTICLE",
      "PUBLIC",
      JSON.stringify({
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: "O baralho Waite-Smith, publicado em 1909, esta em dominio publico e e uma das referencias mais importantes para leitores de tarot ao redor do mundo.",
              },
            ],
          },
        ],
      }),
      "O baralho Waite-Smith, publicado em 1909, esta em dominio publico e e uma das referencias mais importantes para leitores de tarot ao redor do mundo.",
    ],
    [
      "Fases da Lua e seus significados esotéricos",
      "fases-da-lua-significados-esotericos",
      "BLOG_ARTICLE",
      "PUBLIC",
      JSON.stringify({
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: "Cada fase lunar carrega uma energia distinta para rituais, intencoes e reflexoes. A Lua Nova e tempo de semear; a Lua Cheia, de colher e iluminar.",
              },
            ],
          },
        ],
      }),
      "Cada fase lunar carrega uma energia distinta para rituais, intencoes e reflexoes. A Lua Nova e tempo de semear; a Lua Cheia, de colher e iluminar.",
    ],
    [
      "Astrologia para iniciantes: Sol, Lua e Ascendente",
      "astrologia-iniciantes-sol-lua-ascendente",
      "BLOG_ARTICLE",
      "PUBLIC",
      JSON.stringify({
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: "O Big Three (Sol, Lua, Ascendente) forma a base da identidade astrologica. Aprenda a interpretar cada um no seu mapa natal.",
              },
            ],
          },
        ],
      }),
      "O Big Three (Sol, Lua, Ascendente) forma a base da identidade astrologica. Aprenda a interpretar cada um no seu mapa natal.",
    ],
  ];

  const anonUserId = "00000000-0000-0000-0000-000000000001";

  for (const [title, slug, kind, visibility, bodyJson, plainText] of articles) {
    await db.query(
      `INSERT INTO contents (author_id, kind, title, slug, body_json, plain_text, status, visibility, featured)
       VALUES ($1, $2, $3, $4, $5, $6, 'PUBLISHED', $7, false)
       ON CONFLICT (slug) DO NOTHING`,
      [anonUserId, kind, title, slug, bodyJson, plainText, visibility]
    );
  }

  // eslint-disable-next-line no-console
  console.log("[seed] Concluido: taxonomias e artigos inseridos.");
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("[seed] Erro:", err);
  process.exit(1);
});
