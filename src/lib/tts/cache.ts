import { createHash } from "node:crypto";
import { getTtsStorage } from "./storage";

// A small cache for synthesized chapter audio. Neural speech costs money per
// generation, but a given chapter+voice never changes — so we pay for each
// unique reading exactly once, then serve it instantly and for free forever.
//
// The backing store is pluggable (see ./storage): disk by default, S3 when
// TTS_S3_BUCKET is set. The keying and the four functions below are the stable
// public API — callers never see which backend is active.

/** A stable key from everything that affects the audio bytes. */
export function cacheKey(parts: Record<string, string>): string {
  const raw = Object.keys(parts)
    .sort()
    .map((k) => `${k}=${parts[k]}`)
    .join("&");
  return createHash("sha256").update(raw).digest("hex");
}

export function readCachedAudio(key: string): Promise<Buffer | null> {
  return getTtsStorage().readBytes(`${key}.mp3`);
}

export async function writeCachedAudio(key: string, audio: Buffer): Promise<void> {
  await getTtsStorage().writeBytes(`${key}.mp3`, audio, "audio/mpeg");
}

// ── Companion JSON cache (per-sentence timing maps live beside the audio) ──

export async function readCachedJson<T>(key: string): Promise<T | null> {
  const buf = await getTtsStorage().readBytes(`${key}.json`);
  if (!buf) return null;
  try {
    return JSON.parse(buf.toString("utf8")) as T;
  } catch {
    return null;
  }
}

export async function writeCachedJson(key: string, value: unknown): Promise<void> {
  await getTtsStorage().writeBytes(
    `${key}.json`,
    Buffer.from(JSON.stringify(value)),
    "application/json",
  );
}
