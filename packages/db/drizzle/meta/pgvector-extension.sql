-- Migracao customizada inicial: habilita a extensao pgvector.
-- O Drizzle Kit nao habilita extensoes automaticamente, e o template do Railway
-- exige essa execucao inicial antes de criar colunas do tipo vector().
CREATE EXTENSION IF NOT EXISTS vector;
