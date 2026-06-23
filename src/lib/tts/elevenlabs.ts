import { createHash } from "node:crypto";
import type {
  SynthesisResult,
  TtsProvider,
  VoiceGender,
} from "./types";
import { TtsError } from "./types";

// ── ElevenLabs provider ──────────────────────────────────────────────
// Warm, human, empathetic neural voices — chosen to match Titiksha's tone:
// unhurried, gentle, a voice that sounds like it is sitting beside you.
//
// Everything below is configurable by environment variable so the voices can
// be tuned without touching code. Sensible warm defaults are baked in.

const API_BASE = "https://api.elevenlabs.io/v1/text-to-speech";

// Public ElevenLabs voice ids. Defaults picked for calm warmth — and, just as
// importantly, chosen from the "default" voice set that free-tier API keys are
// permitted to use (the older premade voices like Rachel/Adam are now treated
// as paid-only "library" voices and 402 on free keys):
//   Sarah  — soft, warm, gentle  (female)
//   George — mature, warm, calm  (male)
// Override with ELEVENLABS_VOICE_* once you're on a paid plan if you'd prefer
// a different voice from the Voice Library.
const DEFAULT_FEMALE_VOICE = "EXAVITQu4vr4xnSDxMaL"; // Sarah
const DEFAULT_MALE_VOICE = "JBFqnCBsd6RMkjVDRZzb"; // George

// eleven_multilingual_v2 is the most expressive/warm model. Override with
// ELEVENLABS_MODEL (e.g. eleven_turbo_v2_5) to trade some warmth for cost/speed.
const DEFAULT_MODEL = "eleven_multilingual_v2";

// ElevenLabs accepts large inputs, but we chunk well under the limit on
// paragraph boundaries so very long chapters synthesize reliably.
const MAX_CHARS_PER_REQUEST = 2400;

// Voice settings tuned for a calm, warm, unhurried delivery rather than a
// bright/announcer read. Higher stability = steadier; modest style = gentle.
const VOICE_SETTINGS = {
  stability: 0.5,
  similarity_boost: 0.8,
  style: 0.15,
  use_speaker_boost: true,
} as const;

function env() {
  const apiKey = process.env.ELEVENLABS_API_KEY?.trim();
  return {
    apiKey,
    model: process.env.ELEVENLABS_MODEL?.trim() || DEFAULT_MODEL,
    femaleVoice:
      process.env.ELEVENLABS_VOICE_FEMALE?.trim() || DEFAULT_FEMALE_VOICE,
    maleVoice: process.env.ELEVENLABS_VOICE_MALE?.trim() || DEFAULT_MALE_VOICE,
  };
}

/** Split text into provider-friendly chunks without cutting words/sentences. */
export function chunkText(text: string, max = MAX_CHARS_PER_REQUEST): string[] {
  // Prefer paragraph breaks, then sentences, never mid-word.
  const paragraphs = text.split(/\n{2,}/);
  const chunks: string[] = [];
  let current = "";

  const flush = () => {
    const t = current.trim();
    if (t) chunks.push(t);
    current = "";
  };

  for (const para of paragraphs) {
    if (para.length > max) {
      // Long paragraph: break on sentence boundaries.
      const sentences = para.match(/[^.!?]+[.!?]*\s*/g) ?? [para];
      for (const s of sentences) {
        if ((current + s).length > max) flush();
        current += s;
        if (current.length >= max) flush();
      }
      flush();
      continue;
    }
    if ((current + "\n\n" + para).length > max) flush();
    current += (current ? "\n\n" : "") + para;
  }
  flush();
  return chunks.length ? chunks : [text.trim()];
}

class ElevenLabsProvider implements TtsProvider {
  readonly id = "elevenlabs";

  voiceId(gender: VoiceGender): string {
    const { femaleVoice, maleVoice } = env();
    return gender === "male" ? maleVoice : femaleVoice;
  }

  get signature(): string {
    const { model, femaleVoice, maleVoice } = env();
    const raw = JSON.stringify({
      model,
      femaleVoice,
      maleVoice,
      settings: VOICE_SETTINGS,
    });
    return createHash("sha256").update(raw).digest("hex").slice(0, 12);
  }

  async synthesize(
    text: string,
    gender: VoiceGender,
  ): Promise<SynthesisResult> {
    const parts: Buffer[] = [];
    for await (const bytes of this.streamSpeech(text, gender)) {
      parts.push(Buffer.from(bytes));
    }
    return { audio: Buffer.concat(parts), contentType: "audio/mpeg" };
  }

  async *streamSpeech(
    text: string,
    gender: VoiceGender,
  ): AsyncGenerator<Uint8Array, void, unknown> {
    const { apiKey, model } = env();
    if (!apiKey) {
      throw new TtsError(
        "ELEVENLABS_API_KEY is not set",
        503,
        "The reading voice isn't set up yet.",
      );
    }

    const voiceId = this.voiceId(gender);
    const chunks = chunkText(text);

    // Stream each chunk in order. ElevenLabs' /stream endpoint emits audio as
    // it is generated, so the first bytes arrive in a few seconds even for a
    // long chapter. To keep the voice continuous across chunk boundaries, we
    // pass the previous/next text as context.
    for (let i = 0; i < chunks.length; i++) {
      const res = await this.streamRequest(
        chunks[i],
        voiceId,
        apiKey,
        model,
        chunks[i - 1],
        chunks[i + 1],
      );
      const reader = res.body?.getReader();
      if (!reader) continue;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) yield value;
      }
    }
  }

  private async streamRequest(
    text: string,
    voiceId: string,
    apiKey: string,
    model: string,
    previousText?: string,
    nextText?: string,
  ): Promise<Response> {
    let res: Response;
    try {
      res = await fetch(
        `${API_BASE}/${voiceId}/stream?output_format=mp3_44100_128`,
        {
          method: "POST",
          headers: {
            "xi-api-key": apiKey,
            "Content-Type": "application/json",
            Accept: "audio/mpeg",
          },
          body: JSON.stringify({
            text,
            model_id: model,
            voice_settings: VOICE_SETTINGS,
            // Keep prosody continuous across chunk seams.
            ...(previousText ? { previous_text: previousText } : {}),
            ...(nextText ? { next_text: nextText } : {}),
          }),
        },
      );
    } catch {
      throw new TtsError(
        "Network error reaching ElevenLabs",
        502,
        "We couldn't reach the voice service just now.",
      );
    }

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      // ElevenLabs nests a machine-readable code in the body; lean on it
      // rather than the HTTP status, which it overloads (quota arrives as 401).
      let code = "";
      try {
        code = JSON.parse(detail)?.detail?.code ?? "";
      } catch {
        /* fall back to status-based handling below */
      }

      if (code === "quota_exceeded") {
        throw new TtsError(
          `ElevenLabs quota exceeded: ${detail}`,
          502,
          "This month's voice allowance is used up. The voice will return next cycle.",
        );
      }
      if (code === "paid_plan_required") {
        throw new TtsError(
          `ElevenLabs paid plan required: ${detail}`,
          502,
          "This voice needs a paid ElevenLabs plan.",
        );
      }
      if (res.status === 401) {
        throw new TtsError(
          `ElevenLabs auth failed: ${detail}`,
          502,
          "The reading voice isn't set up correctly yet.",
        );
      }
      if (res.status === 429) {
        throw new TtsError(
          `ElevenLabs rate limited: ${detail}`,
          502,
          "The voice is resting — please try again in a little while.",
        );
      }
      throw new TtsError(
        `ElevenLabs error ${res.status}: ${detail}`,
        502,
        "The voice stumbled. Please try again.",
      );
    }

    return res;
  }
}

export const elevenLabs = new ElevenLabsProvider();
