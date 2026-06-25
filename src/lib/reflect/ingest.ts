import { OpenAI } from "openai";
import { getDb } from "@/lib/db";
import { toSqlVector } from "@/lib/reflect/pgvector";

// Structural content chunking & ingestion engine.
//
// Chunks a reading into paragraph-level blocks, embeds each with OpenAI
// text-embedding-3-small, and stores them linked to a parent Article row.
//
// NOTE (corrected from the spec): the `embedding` column is an Unsupported
// pgvector type, so it cannot be written through Prisma's typed `create`. We
// create the chunk row first, then set its embedding with a raw UPDATE that
// casts the vector literal to ::vector.

export interface IngestionPayload {
  title: string;
  slug: string;
  category: string;
  emotionalState: string;
  /** Full text of the essay (paragraphs separated by blank lines). */
  rawProseBlock: string;
}

function getOpenAI(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY is not set — cannot embed readings.");
  return new OpenAI({ apiKey });
}

/**
 * Segment prose into paragraph-level blocks — the single source of truth for
 * how a reading is chunked. Exported so the seed can predict a reading's chunk
 * count and skip re-embedding ones already current in the DB.
 */
export function chunkProse(rawProseBlock: string): string[] {
  return rawProseBlock
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 40); // exclude negligible strings / formatting fragments
}

export async function ingestNewReading(payload: IngestionPayload) {
  const db = getDb();
  const openai = getOpenAI();

  // 1. Create (or replace) the parent record. Slug is unique, so upsert keeps
  //    re-ingestion idempotent and clears stale chunks via the cascade.
  await db.article.deleteMany({ where: { slug: payload.slug } });
  const article = await db.article.create({
    data: {
      title: payload.title,
      slug: payload.slug,
      category: payload.category,
      emotional_state: payload.emotionalState,
    },
  });

  // 2. Segment prose by blank lines, keeping paragraph-level integrity.
  const paragraphs = chunkProse(payload.rawProseBlock);

  // 3. Embed each paragraph and store it as a child chunk.
  for (let i = 0; i < paragraphs.length; i++) {
    const text = paragraphs[i];

    const embeddingResponse = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: text,
    });
    const embeddingVector = embeddingResponse.data[0].embedding;

    const chunk = await db.articleChunk.create({
      data: {
        article_id: article.id,
        content: text,
        sequence_order: i,
      },
    });

    // Set the pgvector column via raw SQL (Unsupported type — not writable
    // through the typed client).
    await db.$executeRaw`
      UPDATE "ArticleChunk"
      SET "embedding" = ${toSqlVector(embeddingVector)}::vector
      WHERE "id" = ${chunk.id}
    `;
  }

  return { articleId: article.id, chunks: paragraphs.length };
}
