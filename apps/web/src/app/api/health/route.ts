// GET /api/health — testa conexao com o PostgreSQL (Rede privada do Railway, pgvector).
import { NextResponse } from "next/server";
import { pool } from "@spells/db/client";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const client = await pool.connect();
    try {
      const res = await client.query("SELECT 1 AS ok, version() AS pg_version");
      await client.query("SELECT extname FROM pg_extension WHERE extname = 'vector'");
      return NextResponse.json({
        status: "ok",
        database: "connected",
        pgvector: true,
        timestamp: new Date().toISOString(),
      });
    } finally {
      client.release();
    }
  } catch (err) {
    return NextResponse.json(
      { status: "error", database: "disconnected", error: String(err) },
      { status: 503 }
    );
  }
}
