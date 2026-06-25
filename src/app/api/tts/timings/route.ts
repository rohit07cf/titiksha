import { NextResponse } from "next/server";
import { blogBySlug } from "@/data/blogs";
import {
  getCachedTimings,
  synthesizeChapterTimed,
  TtsError,
} from "@/lib/tts";
import type { ListenScope, VoiceGender } from "@/lib/tts";

// Reads/writes the on-disk cache; needs Node.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function bad(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

/**
 * GET /api/tts/timings?slug=...&voice=female|male&scope=free|full
 * Returns the per-sentence timing map for Listen Mode highlighting:
 *   { sentences: [{ id, startMs, endMs }, ...] }
 * Cached alongside the audio, so a chapter that has already been played has
 * its timings ready instantly. An uncached chapter is generated here (which
 * also fills the audio cache).
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const slug = searchParams.get("slug")?.trim();
  const voiceParam = searchParams.get("voice")?.trim() ?? "female";
  const scopeParam = searchParams.get("scope")?.trim() ?? "free";

  if (!slug) return bad("Missing slug.");

  const blog = blogBySlug[slug];
  if (!blog) return bad("Unknown chapter.", 404);

  if (voiceParam !== "female" && voiceParam !== "male") {
    return bad("Voice must be 'female' or 'male'.");
  }
  if (scopeParam !== "free" && scopeParam !== "full") {
    return bad("Scope must be 'free' or 'full'.");
  }

  const voice = voiceParam as VoiceGender;
  const scope = scopeParam as ListenScope;

  // Cache hit — serve the timing map directly.
  const cached = await getCachedTimings(blog, voice, scope);
  if (cached) {
    return NextResponse.json(
      { sentences: cached },
      { headers: { "Cache-Control": "public, max-age=31536000, immutable" } },
    );
  }

  // Cache miss — generate (this also caches the audio for /api/tts).
  try {
    const { sentences } = await synthesizeChapterTimed(blog, voice, scope);
    return NextResponse.json(
      { sentences },
      { headers: { "Cache-Control": "public, max-age=31536000, immutable" } },
    );
  } catch (err) {
    if (err instanceof TtsError) {
      return NextResponse.json({ error: err.userMessage }, {
        status: err.status,
      });
    }
    return NextResponse.json(
      { error: "Timings are unavailable right now." },
      { status: 500 },
    );
  }
}
