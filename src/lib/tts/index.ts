import { createHash } from "node:crypto";
import type { Blog } from "@/lib/types";
import { elevenLabs } from "./elevenlabs";
import {
  cacheKey,
  readCachedAudio,
  readCachedJson,
  writeCachedAudio,
  writeCachedJson,
} from "./cache";
import { buildScriptWithRanges } from "./sentences";
import type {
  ListenScope,
  SentenceTiming,
  TtsProvider,
  VoiceGender,
} from "./types";

export type { VoiceGender, ListenScope, SentenceTiming } from "./types";
export { TtsError } from "./types";

// The active provider. Swapping the whole engine to a different service is a
// one-line change here — everything else speaks to the TtsProvider interface.
const provider: TtsProvider = elevenLabs;

/**
 * Build the spoken script for a chapter, server-side and authoritative, so a
 * gated listener can never coax the full text out of the audio endpoint. The
 * script and the per-sentence character ranges come from one source of truth
 * (buildScriptWithRanges), shared with the reader's DOM wrapping.
 */
export function buildChapterScript(blog: Blog, scope: ListenScope): string {
  return buildScriptWithRanges(blog, scope).script;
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

/** Cached per-sentence timings for a chapter+voice, if generated before. */
export function getCachedTimings(
  blog: Blog,
  gender: VoiceGender,
  scope: ListenScope,
): Promise<SentenceTiming[] | null> {
  return readCachedJson<SentenceTiming[]>(chapterKey(blog, gender, scope));
}

/**
 * Synthesize a chapter to audio AND a per-sentence timing map (for Listen Mode
 * highlighting), caching both beside each other. The first call generates via
 * ElevenLabs' with-timestamps endpoint; every call after is served from disk.
 *
 * This is the single generation path: it also fills the plain audio cache, so
 * the /api/tts audio endpoint benefits from a warm cache after a timed call.
 */
export async function synthesizeChapterTimed(
  blog: Blog,
  gender: VoiceGender,
  scope: ListenScope,
): Promise<{ audio: Buffer; sentences: SentenceTiming[] }> {
  const key = chapterKey(blog, gender, scope);
  const [cachedAudio, cachedTimings] = await Promise.all([
    readCachedAudio(key),
    readCachedJson<SentenceTiming[]>(key),
  ]);
  if (cachedAudio && cachedTimings) {
    return { audio: cachedAudio, sentences: cachedTimings };
  }

  const { ranges } = buildScriptWithRanges(blog, scope);
  const script = buildChapterScript(blog, scope);
  const { audio, charStartMs, charEndMs } = await provider.synthesizeTimed(
    script,
    gender,
  );

  // Each sentence's window: the earliest start and latest end among its
  // characters that carry a reported time.
  const sentences: SentenceTiming[] = [];
  for (const r of ranges) {
    if (r.id === 0) continue; // the title is spoken but not highlighted
    let startMs = NaN;
    let endMs = NaN;
    for (let i = r.start; i < r.end; i++) {
      if (Number.isFinite(charStartMs[i])) {
        if (Number.isNaN(startMs)) startMs = charStartMs[i];
        endMs = charEndMs[i];
      }
    }
    if (Number.isFinite(startMs) && Number.isFinite(endMs)) {
      sentences.push({ id: r.id, startMs, endMs });
    }
  }
  sentences.sort((a, b) => a.startMs - b.startMs);

  await Promise.all([
    writeCachedAudio(key, audio),
    writeCachedJson(key, sentences),
  ]);
  return { audio, sentences };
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
