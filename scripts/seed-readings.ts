/**
 * Seed the Reflection Bar store from the static library in src/data/blogs.ts.
 *
 *   npm run db:setup          # once per deploy — applies prisma/init.sql
 *   npm run db:seed           # chunks + embeds readings into Postgres
 *
 * Requires DATABASE_URL and OPENAI_API_KEY. Incremental & idempotent: a reading
 * already present with the expected chunk count is skipped (no embedding cost),
 * so this is safe to run on every deploy — only new or changed readings embed.
 */
import { blogs } from "../src/data/blogs";
import { ingestNewReading, chunkProse } from "../src/lib/reflect/ingest";
import { getDb } from "../src/lib/db";
import type { MoodSlug, CategorySlug } from "../src/lib/types";

// Map a category slug to its display label, e.g. 'ancient-wisdom' → 'ANCIENT WISDOM'.
function categoryLabel(slug: CategorySlug): string {
  return slug.replace(/-/g, " ").toUpperCase();
}

// Map the piece's primary mood to the archetypal emotional_state fallback.
const MOOD_TO_STATE: Record<MoodSlug, string> = {
  "burned-out": "burned_out",
  rejected: "rejected",
  lost: "lost",
  hopeful: "lost",
  "starting-again": "lost",
};

function emotionalState(moods: MoodSlug[]): string {
  return MOOD_TO_STATE[moods[0]] ?? "lost";
}

async function main() {
  const db = getDb();
  console.log(`Seeding ${blogs.length} readings…`);
  let ingested = 0;
  let skipped = 0;

  for (const blog of blogs) {
    const rawProseBlock = blog.paragraphs.join("\n\n");
    const expectedChunks = chunkProse(rawProseBlock).length;

    // Already current? Skip — don't re-pay for embeddings.
    const existing = await db.article.findUnique({
      where: { slug: blog.slug },
      select: { _count: { select: { chunks: true } } },
    });
    if (existing && existing._count.chunks === expectedChunks) {
      skipped += 1;
      continue;
    }

    const result = await ingestNewReading({
      title: blog.title,
      slug: blog.slug,
      category: categoryLabel(blog.category),
      emotionalState: emotionalState(blog.moods),
      rawProseBlock,
    });
    ingested += 1;
    console.log(`  ✓ ${blog.slug} (${result.chunks} chunks)`);
  }

  console.log(`Done — ${ingested} ingested, ${skipped} already current.`);
  await db.$disconnect();
}

main().catch(async (err) => {
  console.error(err);
  process.exit(1);
});
