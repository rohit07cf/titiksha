import { createHash } from "node:crypto";
import type { Blog } from "@/lib/types";
import { elevenLabs } from "./elevenlabs";
import { cacheKey, readCachedAudio, writeCachedAudio } from "./cache";
import type { ListenScope, TtsProvider, VoiceGender } from "./types";

export type { VoiceGender, ListenScope } from "./types";
export { TtsError } from "./types";

// The active provider. Swapping the whole engine to a different service is a
// one-line change here — everything else speaks to the TtsProvider interface.
const provider: TtsProvider = elevenLabs;

// Mirror of the reader's paywall: everyone may hear the opening, members hear
// the whole chapter. Keep in sync with FREE_PARAGRAPHS in BlogReader.
const FREE_PARAGRAPHS = 2;

/**
 * Build the spoken script for a chapter, server-side and authoritative, so a
 * gated listener can never coax the full text out of the audio endpoint.
 */
export function buildChapterScript(blog: Blog, scope: ListenScope): string {
  const body =
    scope === "full"
      ? blog.paragraphs
      : blog.paragraphs.slice(0, FREE_PARAGRAPHS);

  // A gentle spoken preamble — title, then the chapter — with paragraph
  // breaks preserved so the voice pauses naturally between thoughts.
  return [blog.title, "", ...body].join("\n\n").trim();
}

/** The cache key for a chapter rendered in a given voice and scope. */
function chapterKey(blog: Blog, gender: VoiceGender, scope: ListenScope): string {
  const text = buildChapterScript(blog, scope);
  const textHash = createHash("sha256").update(text).digest("hex").slice(0, 16);
  return cacheKey({
    provider: provider.id,
    signature: provider.signature,
    voice: provider.voiceId(gender),
    scope,
    slug: blog.slug,
    textHash,
  });
}

/** The finished audio if this chapter+voice has been generated before. */
export function getCachedChapter(
  blog: Blog,
  gender: VoiceGender,
  scope: ListenScope,
): Promise<Buffer | null> {
  return readCachedAudio(chapterKey(blog, gender, scope));
}

/**
 * Stream a chapter's audio as it is synthesized, so playback can start within
 * seconds. The full audio is collected as it streams and written to the cache
 * once complete — so the next listen is instant and free. If the listener
 * stops early, nothing is cached and the next attempt simply regenerates.
 */
export async function* streamChapter(
  blog: Blog,
  gender: VoiceGender,
  scope: ListenScope,
): AsyncGenerator<Uint8Array, void, unknown> {
  const text = buildChapterScript(blog, scope);
  const key = chapterKey(blog, gender, scope);
  const collected: Buffer[] = [];

  for await (const bytes of provider.streamSpeech(text, gender)) {
    collected.push(Buffer.from(bytes));
    yield bytes;
  }

  if (collected.length) {
    await writeCachedAudio(key, Buffer.concat(collected));
  }
}

/**
 * Synthesize a whole chapter to a single buffer (no streaming). Handy for a
 * batch pre-generation script. Uses the same cache as streaming.
 */
export async function synthesizeChapter(
  blog: Blog,
  gender: VoiceGender,
  scope: ListenScope,
): Promise<Buffer> {
  const cached = await getCachedChapter(blog, gender, scope);
  if (cached) return cached;

  const parts: Buffer[] = [];
  for await (const bytes of streamChapter(blog, gender, scope)) {
    parts.push(Buffer.from(bytes));
  }
  return Buffer.concat(parts);
}
