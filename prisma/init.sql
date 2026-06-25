-- Titiksha — Reflection Bar hybrid-search store (authoritative DDL).
--
-- Apply once against your Postgres instance (pgvector must be available):
--   psql "$DATABASE_URL" -f prisma/init.sql
-- Then build the typed client:
--   npx prisma generate
--
-- This is the source of truth for the schema. prisma/schema.prisma mirrors the
-- tables for client typing but cannot express the pgvector extension or the
-- HNSW index, so those live here.

-- pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Parent table: high-level archetypal tracks
CREATE TABLE IF NOT EXISTS "Article" (
    "id"              TEXT NOT NULL PRIMARY KEY,
    "title"           TEXT NOT NULL,
    "slug"            TEXT NOT NULL UNIQUE,
    "category"        TEXT NOT NULL,         -- e.g. 'ANCIENT WISDOM', 'UNDERDOG STORIES'
    "emotional_state" TEXT NOT NULL,         -- 'lost' | 'rejected' | 'burned_out' | 'anxious'
    "created_at"      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Child table: granular prose content blocks
CREATE TABLE IF NOT EXISTS "ArticleChunk" (
    "id"             TEXT NOT NULL PRIMARY KEY,
    "article_id"     TEXT NOT NULL REFERENCES "Article"("id") ON DELETE CASCADE,
    "content"        TEXT NOT NULL,          -- the literal paragraph text block
    "embedding"      vector(1536),           -- OpenAI text-embedding-3-small
    "sequence_order" INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS "ArticleChunk_article_id_idx" ON "ArticleChunk" ("article_id");

-- HNSW index for fast cosine-distance matching at scale (the DENSE signal)
CREATE INDEX IF NOT EXISTS "ArticleChunk_embedding_hnsw_idx"
    ON "ArticleChunk" USING hnsw (embedding vector_cosine_ops);

-- The LEXICAL signal for hybrid retrieval: a generated full-text vector over
-- the paragraph text, kept in sync by Postgres automatically. ADD COLUMN
-- IF NOT EXISTS backfills existing rows on first run.
-- (For true BM25, swap this for a ParadeDB pg_search index; ts_rank is the
--  zero-extra-extension lexical ranker that runs on stock pgvector Postgres.)
ALTER TABLE "ArticleChunk"
    ADD COLUMN IF NOT EXISTS "content_tsv" tsvector
    GENERATED ALWAYS AS (to_tsvector('english', "content")) STORED;

CREATE INDEX IF NOT EXISTS "ArticleChunk_content_tsv_idx"
    ON "ArticleChunk" USING GIN ("content_tsv");
