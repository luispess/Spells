// @spells/db — cliente de conexão PostgreSQL compatível com Railway.
// Conecta exclusivamente via DATABASE_URL (rede privada do Railway, pgvector sem TLS interno).
// A validação de DATABASE_URL é lazy (apenas ao usar o pool) para permitir o build
// estático do Next.js localmente sem a variável definida.

import { Pool } from "pg";
import type { PoolClient } from "pg";

const DATABASE_URL = process.env.DATABASE_URL;

let _pool: Pool | null = null;

function getPool(): Pool {
  if (!_pool) {
    if (!DATABASE_URL) {
      throw new Error(
        "DATABASE_URL nao definida. No Railway use a Reference Variable DATABASE_URL=${{Postgres.DATABASE_URL}}."
      );
    }
    _pool = new Pool({
      connectionString: DATABASE_URL,
      ssl: false,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });
    _pool.on("error", (err: Error) => {
      // eslint-disable-next-line no-console
      console.error("[spells/db] Pool conectado inesperadamente:", err);
    });
  }
  return _pool;
}

/** Tipo abstrato do cliente de banco (compatível com drizzle/pg). */
export interface Db {
  query(text: string, params?: unknown[]): Promise<{ rows: unknown[]; rowCount: number | null }>;
  connect(): Promise<PoolClient>;
  end(): Promise<void>;
}

export const db: Db = {
  query: (text, params) => getPool().query(text, params),
  connect: () => getPool().connect(),
  end: () => {
    const p = _pool;
    if (p) return p.end();
    return Promise.resolve();
  },
};

export { getPool };
export type { Pool, PoolClient };
