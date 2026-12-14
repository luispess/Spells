// @spells/db — cliente de conexão PostgreSQL compatível com Railway.
// Conecta exclusivamente via DATABASE_URL (rede privada do Railway, pgvector sem TLS interno).

import { Pool } from "pg";
import type { PoolClient } from "pg";

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  throw new Error(
    "DATABASE_URL nao definida. No Railway use a Reference Variable DATABASE_URL=${{Postgres.DATABASE_URL}}."
  );
}

export const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: false,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

/** Tipo abstrato do cliente de banco (compatível com drizzle/pg). */
export interface Db {
  query(text: string, params?: unknown[]): Promise<{ rows: unknown[]; rowCount: number | null }>;
  connect(): Promise<PoolClient>;
  end(): Promise<void>;
}

export const db: Db = {
  query: (text, params) => pool.query(text, params),
  connect: () => pool.connect(),
  end: () => pool.end(),
};

export type { Pool, PoolClient };

pool.on("error", (err: Error) => {
  // eslint-disable-next-line no-console
  console.error("[spells/db] Pool conectado inesperadamente:", err);
});
