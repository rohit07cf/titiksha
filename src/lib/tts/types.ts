// Text-to-speech engine contract. The rest of the app speaks only to this
// interface, so the underlying provider (ElevenLabs today, anything tomorrow)
// can be swapped by editing a single module — see ./index.ts.

/** Which of the two reading voices a listener has chosen. */
export type VoiceGender = "female" | "male";

/** What a listener is permitted to hear, mirroring the on-page paywall. */
export type ListenScope = "free" | "full";

export interface SynthesisResult {
  /** Finished MP3 audio. */
  audio: Buffer;
  /** Always audio/mpeg for now; kept explicit for future formats. */
  contentType: string;
}

/**
 * Audio plus a character-level timing map: for each character of the input
 * text, when it is spoken (in ms from the start of the full audio). NaN marks
 * a character with no reported timing.
 */
export interface TimedSynthesis {
  audio: Buffer;
  /** Length === input text length. ms from audio start, or NaN. */
  charStartMs: number[];
  charEndMs: number[];
}

/** When a single tracked sentence is spoken, in ms from the audio start. */
export interface SentenceTiming {
  /** Matches the `data-sentence-id` on the rendered span. */
  id: number;
  startMs: number;
  endMs: number;
}

export interface TtsProvider {
  /** A stable id (e.g. "elevenlabs") used in cache keys. */
  readonly id: string;
  /** Resolve a chosen voice to a provider-specific voice id. */
  voiceId(gender: VoiceGender): string;
  /**
   * A short fingerprint of the *configuration* (model, voice ids, settings)
   * so cached audio is invalidated when the voice itself changes.
   */
  readonly signature: string;
  /** Turn text into spoken MP3 audio in the chosen voice (whole buffer). */
  synthesize(text: string, gender: VoiceGender): Promise<SynthesisResult>;
  /**
   * Turn text into spoken audio AND a per-character timing map, so callers can
   * synchronize on-screen text with the playhead. Throws TtsError on failure.
   */
  synthesizeTimed(text: string, gender: VoiceGender): Promise<TimedSynthesis>;
  /**
   * Stream spoken MP3 audio as it is generated, so playback can begin within
   * seconds instead of waiting for the whole chapter. Yields MP3 byte chunks
   * in order. Throws TtsError (before yielding anything) if the first request
   * fails, so callers can surface a clean error before any audio is sent.
   */
  streamSpeech(
    text: string,
    gender: VoiceGender,
  ): AsyncGenerator<Uint8Array, void, unknown>;
}

/** Thrown when the provider can't speak — surfaced gently to the listener. */
export class TtsError extends Error {
  constructor(
    message: string,
    readonly status: number,
    /** A calm, reader-facing line (no internal detail). */
    readonly userMessage: string,
  ) {
    super(message);
    this.name = "TtsError";
  }
}
