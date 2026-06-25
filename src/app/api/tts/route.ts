import { NextResponse } from "next/server";
import { blogBySlug } from "@/data/blogs";
import { getCachedChapter, synthesizeChapterTimed, TtsError } from "@/lib/tts";
import type { ListenScope, VoiceGender } from "@/lib/tts";

// Neural synthesis needs Node (fs cache, crypto) and runs per-request.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function bad(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

/**
 * GET /api/tts?slug=...&voice=female|male&scope=free|full
 * Returns the chapter read aloud as audio/mpeg, with HTTP range support so the
 * listener can seek. Cached chapters are served instantly; an uncached chapter
 * is synthesized once (audio + per-sentence timings together) and cached, so a
 * later request to /api/tts/timings is already warm.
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

  // ── Cache hit: serve the finished file, honouring Range for seeking ──
  const cached = await getCachedChapter(blog, voice, scope);
  if (cached) {
    return serveBuffer(cached, request.headers.get("range"));
  }

  // ── Cache miss: synthesize audio + timings, cache both, serve the audio ──
  try {
    const { audio } = await synthesizeChapterTimed(blog, voice, scope);
    return serveBuffer(audio, request.headers.get("range"));
  } catch (err) {
    if (err instanceof TtsError) {
      return NextResponse.json({ error: err.userMessage }, {
        status: err.status,
      });
    }
    return NextResponse.json(
      { error: "The voice is unavailable right now." },
      { status: 500 },
    );
  }
}

/** Serve a complete audio buffer, with single-range (seek) support. */
function serveBuffer(audio: Buffer, range: string | null): NextResponse {
  const total = audio.length;
  const baseHeaders = {
    "Content-Type": "audio/mpeg",
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, immutable",
  };

  const match = range?.match(/bytes=(\d+)-(\d*)/);
  if (match) {
    const start = Number(match[1]);
    const end = match[2] ? Math.min(Number(match[2]), total - 1) : total - 1;
    if (start <= end && start < total) {
      const slice = audio.subarray(start, end + 1);
      return new NextResponse(new Uint8Array(slice), {
        status: 206,
        headers: {
          ...baseHeaders,
          "Content-Range": `bytes ${start}-${end}/${total}`,
          "Content-Length": String(slice.length),
        },
      });
    }
  }

  return new NextResponse(new Uint8Array(audio), {
    status: 200,
    headers: { ...baseHeaders, "Content-Length": String(total) },
  });
}
