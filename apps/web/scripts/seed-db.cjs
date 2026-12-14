// Seed SQL direto via pg (roda no container do serviço web com DATABASE_URL).
const { Pool } = require("pg");

const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: false });

async function main() {
  // Extensao pgvector
  await pool.query("CREATE EXTENSION IF NOT EXISTS vector");

  // Tabelas essenciais (se a migracao do preDeployCommand nao rodou)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS taxonomies (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(100) NOT NULL UNIQUE,
      kind VARCHAR(50) NOT NULL,
      slug VARCHAR(100) NOT NULL UNIQUE,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS contents (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      author_id UUID NOT NULL,
      kind VARCHAR(20) NOT NULL DEFAULT 'BLOG_ARTICLE',
      title VARCHAR(300) NOT NULL,
      slug VARCHAR(300) NOT NULL UNIQUE,
      body_json JSONB NOT NULL,
      plain_text TEXT NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
      visibility VARCHAR(20) NOT NULL DEFAULT 'PUBLIC',
      featured BOOLEAN NOT NULL DEFAULT false,
      published_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  // Taxonomias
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
    await pool.query(
      "INSERT INTO taxonomies (name, kind, slug) VALUES ($1, $2, $3) ON CONFLICT (slug) DO NOTHING",
      [name, kind, slug]
    );
  }

  // Artigos (JSON ProseMirror)
  const anonUserId = "00000000-0000-0000-0000-000000000001";
  const articles = [
    [
      "O que é o Tarô Waite-Smith (1909)?",
      "o-que-e-o-taro-waite-smith-1909",
      "BLOG_ARTICLE",
      "PUBLIC",
      JSON.stringify({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "O baralho Waite-Smith, publicado em 1909, esta em dominio publico e e uma das referencias mais importantes para leitores de tarot ao redor do mundo." }] } }),
      "O baralho Waite-Smith, publicado em 1909, esta em dominio publico e e uma das referencias mais importantes para leitores de tarot ao redor do mundo.",
    ],
    [
      "Fases da Lua e seus significados esotéricos",
      "fases-da-lua-significados-esotericos",
      "BLOG_ARTICLE",
      "PUBLIC",
      JSON.stringify({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Cada fase lunar carrega uma energia distinta para rituais, intencoes e reflexoes. A Lua Nova e tempo de semear; a Lua Cheia, de colher e iluminar." }] } }),
      "Cada fase lunar carrega uma energia distinta para rituais, intencoes e reflexoes. A Lua Nova e tempo de semear; a Lua Cheia, de colher e iluminar.",
    ],
    [
      "Astrologia para iniciantes: Sol, Lua e Ascendente",
      "astrologia-iniciantes-sol-lua-ascendente",
      "BLOG_ARTICLE",
      "PUBLIC",
      JSON.stringify({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "O Big Three (Sol, Lua, Ascendente) forma a base da identidade astrologica. Aprenda a interpretar cada um no seu mapa natal." }] } }),
      "O Big Three (Sol, Lua, Ascendente) forma a base da identidade astrologica. Aprenda a interpretar cada um no seu mapa natal.",
    ],
  ];
  for (const [title, slug, kind, visibility, bodyJson, plainText] of articles) {
    await pool.query(
      `INSERT INTO contents (author_id, kind, title, slug, body_json, plain_text, status, visibility, featured)
       VALUES ($1, $2, $3, $4, $5, $6, 'PUBLISHED', $7, false)
       ON CONFLICT (slug) DO NOTHING`,
      [anonUserId, kind, title, slug, bodyJson, plainText, visibility]
    );
  }

  const t = await pool.query("SELECT count(*) FROM taxonomies");
  const c = await pool.query("SELECT count(*) FROM contents");
  console.log(`[seed] OK: ${t.rows[0].count} taxonomias, ${c.rows[0].count} conteudos`);

  await pool.end();
}

main().catch((err) => {
  console.error("[seed] Erro:", err.message);
  process.exit(1);
});
