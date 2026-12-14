// @spells/db — hybridSearchContents
// Combina busca semantica (pgvector cosseno <=>) + busca textual (tsvector + websearch_to_tsquery)
// por Reciprocal Rank Fusion (RRF) com k = 60 e FULL OUTER JOIN.
// Sempre que houver clausulas WHERE, executa SET LOCAL hnsw.iterative_scan = relaxed_order
// (recurso pgvector 0.8.0+) dentro da transacao.

import { pool } from "./client";

const RRF_K = 60;

export interface HybridSearchResult {
  id: string;
  authorId: string;
  kind: string;
  title: string;
  slug: string | null;
  plainText: string;
  visibility: string;
  status: string;
  publishedAt: Date | null;
  createdAt: Date;
  rank: number;
  vectorDistance?: number;
  textRank?: number;
}

function vectorLiteral(embedding: number[]): string {
  return `[${embedding.join(",")}]`;
}

export async function hybridSearchContents({
  query,
  embedding,
  visibility,
  tradition,
  limit = 20,
}: {
  query?: string;
  embedding?: number[];
  visibility?: "PUBLIC" | "CIRCLE" | "PRIVATE";
  tradition?: string;
  limit?: number;
}): Promise<HybridSearchResult[]> {
  const whereClauses: string[] = [];
  const params: unknown[] = [];

  if (visibility) {
    whereClauses.push(`c.visibility = $${params.push(visibility)}`);
  }
  if (tradition) {
    whereClauses.push(
      `EXISTS (SELECT 1 FROM content_taxonomies ct JOIN taxonomies t ON t.id = ct.taxonomy_id WHERE ct.content_id = c.id AND t.slug = $${params.push(tradition)})`
    );
  }
  whereClauses.push(`c.status = $${params.push("PUBLISHED")}`);

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : "";

  const client = await pool.connect();
  try {
    if (whereClauses.length > 0) {
      await client.query("SET LOCAL hnsw.iterative_scan = relaxed_order");
    }
    await client.query("BEGIN");

    const textSearchSql = query
      ? `
        SELECT c.id, c.author_id, c.kind, c.title, c.slug, c.plain_text, c.visibility, c.status,
               c.published_at, c.created_at,
               ts_rank_cd(to_tsvector('portuguese', c.plain_text), websearch_to_tsquery('portuguese', $${params.push(query)})) AS text_rank
        FROM contents c
        ${whereSql}
        ORDER BY text_rank DESC
        LIMIT $${params.push(limit * 2)}
      `
      : `
        SELECT c.id, c.author_id, c.kind, c.title, c.slug, c.plain_text, c.visibility, c.status,
               c.published_at, c.created_at,
               0.0 AS text_rank
        FROM contents c
        ${whereSql}
        LIMIT $${params.push(limit * 2)}
      `;

    const vectorSearchSql = embedding
      ? `
        SELECT c.id, c.author_id, c.kind, c.title, c.slug, c.plain_text, c.visibility, c.status,
               c.published_at, c.created_at,
               (c.embedding <=> $${params.push(vectorLiteral(embedding))}::vector) AS vector_distance
        FROM contents c
        ${whereSql}
        ORDER BY c.embedding <=> $${params.push(vectorLiteral(embedding))}::vector
        LIMIT $${params.push(limit * 2)}
      `
      : `
        SELECT c.id, c.author_id, c.kind, c.title, c.slug, c.plain_text, c.visibility, c.status,
               c.published_at, c.created_at,
               1.0 AS vector_distance
        FROM contents c
        ${whereSql}
        LIMIT $${params.push(limit * 2)}
      `;

    const [textRes, vecRes] = await Promise.all([
      client.query(textSearchSql),
      client.query(vectorSearchSql),
    ]);

    await client.query("COMMIT");

    return rrfFuse(textRes.rows, vecRes.rows, limit);
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

function rrfFuse(textRows: any[], vecRows: any[], limit: number): HybridSearchResult[] {
  const ranks = new Map<string, { item: any; rrf: number }>();

  const add = (rows: any[], isVector: boolean) => {
    rows.forEach((row, i) => {
      const rrf = 1 / (RRF_K + (i + 1));
      const existing = ranks.get(row.id) || { item: row, rrf: 0 };
      existing.rrf += rrf;
      if (isVector) existing.item.vectorDistance = row.vector_distance;
      else existing.item.textRank = row.text_rank;
      ranks.set(row.id, existing);
    });
  };

  add(textRows, false);
  add(vecRows, true);

  return Array.from(ranks.values())
    .sort((a, b) => b.rrf - a.rrf)
    .slice(0, limit)
    .map(({ item }, i) => ({
      id: item.id,
      authorId: item.author_id,
      kind: item.kind,
      title: item.title,
      slug: item.slug,
      plainText: item.plain_text,
      visibility: item.visibility,
      status: item.status,
      publishedAt: item.published_at ? new Date(item.published_at) : null,
      createdAt: new Date(item.created_at),
      rank: i + 1,
      vectorDistance: item.vector_distance,
      textRank: item.text_rank,
    }));
}
