import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { OpenAI } from "openai";
import { getDb } from "@/lib/db";
import { toSqlVector } from "@/lib/reflect/pgvector";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// ───────────────────────────────────────────────────────────────────────────
// The Reflection Bar — hybrid search router.
//
// LAYER 1  Deterministic crisis gateway (regex, no model call).
// LAYER 2  Hybrid retrieval over the prose chunks: a DENSE signal (OpenAI
//          embedding → pgvector cosine) and a LEXICAL signal (Postgres
//          full-text ts_rank), fused with Reciprocal Rank Fusion (RRF). Either
//          signal alone still returns results — short or stopword-only queries
//          simply fall back to dense.
// LAYER 3  Claude writes a two-sentence conversational bridge. It NEVER picks
//          the readings — the article list is pulled deterministically from the
//          DB rows, so Claude cannot invent titles.
//
// Corrections from the original spec:
//   • model: a real id (`claude-opus-4-8`), not `claude-3-5-sonnet-20260320`.
//   • no `temperature` — sampling params are rejected (400) on Opus 4.8/4.7;
//     the calm, predictable voice is enforced by the system prompt instead.
//   • `content[0].text` is replaced with a content-block type guard.
// ───────────────────────────────────────────────────────────────────────────

interface MatchedPassage {
  paragraph_text: string;
  article_title: string;
  article_slug: string;
  article_category: string;
}

interface ReflectionArticle {
  title: string;
  slug: string;
  category: string;
}

const FRAMING_SYSTEM = `You are the calm, deeply grounded, comforting literary voice of Titiksha — a quiet reading sanctuary.

Write exactly TWO sentences that gently frame why the recommended readings meet the visitor where they are right now. Constraints:
- Do not diagnose, analyse, or lecture the visitor.
- Never call the writings 'articles', 'content', 'blogs', or 'posts'. Call them 'readings', 'reflections', or 'essays'.
- Strictly avoid corporate/productivity language, toxic positivity, and cliché motivational slogans ('crush it', 'hustle', 'stay positive').
- Quiet, unhurried, literary tone. Speak with profound empathy. No preamble — return only the two sentences.`;

// Both clients retry transient failures (connection errors, 429, 5xx) with
// exponential backoff. We raise the default (2) so a brief outbound network
// blip doesn't surface as a 500 to the listener.
function getOpenAI(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY is not set.");
  return new OpenAI({ apiKey, maxRetries: 4, timeout: 20_000 });
}

function getAnthropic(): Anthropic {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not set.");
  return new Anthropic({ apiKey, maxRetries: 4, timeout: 30_000 });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as { text?: string };
    const text = body.text;

    if (!text || text.trim().length < 3) {
      return NextResponse.json(
        { error: "Expression too brief to process." },
        { status: 400 },
      );
    }

    // ── LAYER 1 — deterministic crisis gateway ──────────────────────────────
    const crisisKeywords =
      /suicide|self-harm|self harm|end my life|kill myself|hurt myself|want to die/i;
    if (crisisKeywords.test(text)) {
      return NextResponse.json({
        framingNarrative:
          "If you are traversing a profound dark valley right now, please know that you do not have to walk it entirely in isolation. There are warm hands ready to listen.",
        articles: [
          {
            title: "Human Crisis Support Helplines (iCall / Tele-MANAS)",
            slug: "emergency-support",
            category: "EMERGENCY SANCTUARY",
          },
        ],
      });
    }

    // ── LAYER 2 — hybrid retrieval (dense + lexical, fused with RRF) ─────────
    const openai = getOpenAI();
    const embeddingResponse = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: text,
    });
    const vectorLiteral = toSqlVector(embeddingResponse.data[0].embedding);

    // RRF: each signal ranks its own top candidates; a chunk's fused score is
    // the sum of 1/(K + rank) across the signals it appears in (K=60, the
    // standard constant). Rank-based fusion needs no score-scale normalization,
    // and a chunk found by only one signal still scores. The FULL OUTER JOIN
    // unions both candidate sets.
    const db = getDb();
    const matchedPassages = await db.$queryRaw<MatchedPassage[]>`
      WITH dense AS (
        SELECT "id", RANK() OVER (ORDER BY "embedding" <=> ${vectorLiteral}::vector) AS rnk
        FROM "ArticleChunk"
        WHERE "embedding" IS NOT NULL
        ORDER BY "embedding" <=> ${vectorLiteral}::vector
        LIMIT 20
      ),
      lexical AS (
        SELECT c."id", RANK() OVER (ORDER BY ts_rank(c."content_tsv", q) DESC) AS rnk
        FROM "ArticleChunk" c, websearch_to_tsquery('english', ${text}) AS q
        WHERE c."content_tsv" @@ q
        ORDER BY ts_rank(c."content_tsv", q) DESC
        LIMIT 20
      ),
      fused AS (
        SELECT COALESCE(d."id", l."id") AS id,
               COALESCE(1.0 / (60 + d.rnk), 0) + COALESCE(1.0 / (60 + l.rnk), 0) AS score
        FROM dense d
        FULL OUTER JOIN lexical l ON d."id" = l."id"
      )
      SELECT
        c."content"  AS paragraph_text,
        a."title"    AS article_title,
        a."slug"     AS article_slug,
        a."category" AS article_category
      FROM fused f
      JOIN "ArticleChunk" c ON c."id" = f.id
      JOIN "Article" a ON a."id" = c."article_id"
      ORDER BY f.score DESC
      LIMIT 5;
    `;

    if (matchedPassages.length === 0) {
      return NextResponse.json({
        framingNarrative:
          "Let the words find you slowly. Rest your eyes here for a moment.",
        articles: [],
      });
    }

    // Deduplicate by parent slug — distinct readings only.
    const uniqueArticles = new Map<string, ReflectionArticle>();
    for (const p of matchedPassages) {
      if (!uniqueArticles.has(p.article_slug)) {
        uniqueArticles.set(p.article_slug, {
          title: p.article_title,
          slug: p.article_slug,
          category: p.article_category,
        });
      }
    }
    const articles = Array.from(uniqueArticles.values()).slice(0, 2);

    // ── LAYER 3 — context-aware Claude narrative framing ────────────────────
    const primaryProseSnippet = matchedPassages[0].paragraph_text;
    const titleList = articles.map((a) => `"${a.title}"`).join(" and ");

    const framingUserPrompt = `A visitor entered this raw thought in the reflection space: "${text}".

Our retrieval matched their state most closely to this passage from our library:
"${primaryProseSnippet}"

Those themes are explored in the recommended readings: ${titleList}.

Write the two-sentence introduction now.`;

    const anthropic = getAnthropic();
    const claudeResponse = await anthropic.messages.create({
      model: "claude-opus-4-8",
      max_tokens: 200,
      system: FRAMING_SYSTEM,
      messages: [{ role: "user", content: framingUserPrompt }],
    });

    // Type-guarded extraction — content blocks are a discriminated union.
    const textBlock = claudeResponse.content.find(
      (b): b is Anthropic.TextBlock => b.type === "text",
    );
    const framingNarrative =
      textBlock?.text.trim() ??
      "Some readings are waiting quietly for you here — take them slowly.";

    return NextResponse.json({ framingNarrative, articles });
  } catch (error) {
    console.error("Hybrid Reflection Engine Exception:", error);
    return NextResponse.json(
      { error: "Sanctuary temporarily offline." },
      { status: 500 },
    );
  }
}
