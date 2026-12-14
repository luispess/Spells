import type { Config } from "drizzle-kit";

export default {
  schema: "./src/schema.ts",
  out: "./drizzle/migrations",
  dialect: "postgresql",
  dbCredentials: {
    connectionString: process.env.DATABASE_URL!,
  },
  // Habilita pgvector: o Drizzle Kit nao habilita a extensao automaticamente.
  // A extensao vector eh criada via SQL custom no script de migracao inicial.
  verbose: true,
  strict: true,
} satisfies Config;
