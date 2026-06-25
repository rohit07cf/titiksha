import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import os from "node:os";

// A small on-disk cache for synthesized chapter audio. Neural speech costs
// money per generation, but a given chapter+voice never changes — so we pay
// for each unique reading exactly once, then serve it instantly and for free
// forever after.
//
// Cache location: a project-local `.tts-cache/` in writable environments,
// falling back to the OS temp dir on read-only/serverless filesystems.

function cacheDir(): string {
  const local = path.join(process.cwd(), ".tts-cache");
  // process.cwd() is writable in dev and `next start`; on read-only hosts we
  // fall back to tmp (ephemeral, but still avoids re-paying within a run).
  return process.env.TTS_CACHE_DIR?.trim() || local || path.join(os.tmpdir(), "titiksha-tts");
}

/** A stable key from everything that affects the audio bytes. */
export function cacheKey(parts: Record<string, string>): string {
  const raw = Object.keys(parts)
    .sort()
    .map((k) => `${k}=${parts[k]}`)
    .join("&");
  return createHash("sha256").update(raw).digest("hex");
}

export async function readCachedAudio(key: string): Promise<Buffer | null> {
  const file = path.join(cacheDir(), `${key}.mp3`);
  if (!existsSync(file)) return null;
  try {
    return await readFile(file);
  } catch {
    return null;
  }
}

export async function writeCachedAudio(
  key: string,
  audio: Buffer,
): Promise<void> {
  const dir = cacheDir();
  const file = path.join(dir, `${key}.mp3`);
  try {
    if (!existsSync(dir)) await mkdir(dir, { recursive: true });
    await writeFile(file, audio);
  } catch {
    // A failed cache write is non-fatal: the listener still gets their audio,
    // we just don't keep a copy this time.
  }
}

// ── Companion JSON cache (per-sentence timing maps live beside the audio) ──

export async function readCachedJson<T>(key: string): Promise<T | null> {
  const file = path.join(cacheDir(), `${key}.json`);
  if (!existsSync(file)) return null;
  try {
    return JSON.parse(await readFile(file, "utf8")) as T;
  } catch {
    return null;
  }
}

export async function writeCachedJson(
  key: string,
  value: unknown,
): Promise<void> {
  const dir = cacheDir();
  const file = path.join(dir, `${key}.json`);
  try {
    if (!existsSync(dir)) await mkdir(dir, { recursive: true });
    await writeFile(file, JSON.stringify(value));
  } catch {
    /* non-fatal — we just regenerate next time */
  }
}
