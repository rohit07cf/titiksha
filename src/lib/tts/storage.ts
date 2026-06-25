import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import type { S3Client } from "@aws-sdk/client-s3";

// Pluggable storage for the TTS cache.
//
//   • Disk (default) — a project-local `.tts-cache/`, or TTS_CACHE_DIR. Perfect
//     for local dev and any host with a persistent disk (e.g. a Railway volume
//     mounted and pointed at via TTS_CACHE_DIR).
//   • S3 (when TTS_S3_BUCKET is set) — durable object storage that survives
//     redeploys and is shared across replicas. The AWS SDK is lazy-imported, so
//     disk-only deployments never load it.
//
// Backends store two object kinds keyed by a content hash: "<key>.mp3" (audio)
// and "<key>.json" (per-sentence timings). A failed read is a cache miss; a
// failed write is non-fatal (the listener still gets their audio).

export interface TtsStorage {
  /** Returns the object's bytes, or null on a miss / error. */
  readBytes(name: string): Promise<Buffer | null>;
  /** Persists bytes; swallows errors (caching is best-effort). */
  writeBytes(name: string, data: Buffer, contentType: string): Promise<void>;
}

// ── Disk backend ────────────────────────────────────────────────────────────

function diskDir(): string {
  return process.env.TTS_CACHE_DIR?.trim() || path.join(process.cwd(), ".tts-cache");
}

const diskStorage: TtsStorage = {
  async readBytes(name) {
    const file = path.join(diskDir(), name);
    if (!existsSync(file)) return null;
    try {
      return await readFile(file);
    } catch {
      return null;
    }
  },
  async writeBytes(name, data) {
    const dir = diskDir();
    try {
      if (!existsSync(dir)) await mkdir(dir, { recursive: true });
      await writeFile(path.join(dir, name), data);
    } catch {
      /* non-fatal — we just regenerate next time */
    }
  },
};

// ── S3 backend ──────────────────────────────────────────────────────────────

let s3: S3Client | null = null;

async function getS3(): Promise<S3Client> {
  if (s3) return s3;
  const { S3Client: Client } = await import("@aws-sdk/client-s3");
  s3 = new Client({
    region: process.env.TTS_S3_REGION || "us-east-1",
    // S3-compatible stores (Cloudflare R2, MinIO) — set a custom endpoint.
    ...(process.env.TTS_S3_ENDPOINT
      ? { endpoint: process.env.TTS_S3_ENDPOINT, forcePathStyle: true }
      : {}),
  });
  return s3;
}

function s3Key(name: string): string {
  return `${process.env.TTS_S3_PREFIX?.trim() ?? ""}${name}`;
}

const s3Storage: TtsStorage = {
  async readBytes(name) {
    try {
      const { GetObjectCommand } = await import("@aws-sdk/client-s3");
      const client = await getS3();
      const res = await client.send(
        new GetObjectCommand({ Bucket: process.env.TTS_S3_BUCKET, Key: s3Key(name) }),
      );
      if (!res.Body) return null;
      return Buffer.from(await res.Body.transformToByteArray());
    } catch {
      // NoSuchKey (a normal cache miss) and any transient error both fall back
      // to regeneration — never fatal to the listener.
      return null;
    }
  },
  async writeBytes(name, data, contentType) {
    try {
      const { PutObjectCommand } = await import("@aws-sdk/client-s3");
      const client = await getS3();
      await client.send(
        new PutObjectCommand({
          Bucket: process.env.TTS_S3_BUCKET,
          Key: s3Key(name),
          Body: data,
          ContentType: contentType,
        }),
      );
    } catch {
      /* non-fatal */
    }
  },
};

/** The active backend: S3 when a bucket is configured, otherwise disk. */
export function getTtsStorage(): TtsStorage {
  return process.env.TTS_S3_BUCKET ? s3Storage : diskStorage;
}
