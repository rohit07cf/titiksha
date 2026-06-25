"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import type { ListenScope, VoiceGender } from "@/lib/tts";
import type { SentenceTiming } from "@/lib/tts/types";
import { SentenceHighlighter } from "./sentenceHighlighter";

// "Listen to this chapter" — a warm, unhurried player. The voice is meant to
// feel like someone reading to you, so the controls stay quiet and few:
// a single press to begin, a choice of two voices, an easy pace, and stillness
// (mute) when you need it.
//
// Audio streams from /api/tts as it is synthesized, so playback begins within
// a few seconds even on a chapter's very first listen.

const SPEEDS = [0.75, 1, 1.25, 1.5] as const;

type PlayerState = "idle" | "loading" | "ready" | "error";

export function ListenToChapter({
  slug,
  scope,
}: {
  slug: string;
  scope: ListenScope;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // Which voice the element's current src belongs to (null = nothing loaded).
  const loadedVoice = useRef<VoiceGender | null>(null);

  // Sentence highlighting: the controller, the rAF loop handle, and a per-voice
  // cache of timing maps so toggling voices back is instant.
  const highlighterRef = useRef<SentenceHighlighter | null>(null);
  const rafRef = useRef<number | null>(null);
  const timingsCache = useRef<Map<VoiceGender, SentenceTiming[]>>(new Map());

  const [voice, setVoice] = useState<VoiceGender>("female");
  const [speed, setSpeed] = useState<number>(1);
  const [muted, setMuted] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const [state, setState] = useState<PlayerState>("idle");
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0); // 0..1
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0); // 0 if not yet known/streaming

  const srcFor = (v: VoiceGender) =>
    `/api/tts?slug=${encodeURIComponent(slug)}&voice=${v}&scope=${scope}`;

  // Keep the audio element's live settings in step with the controls.
  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = speed;
  }, [speed]);
  useEffect(() => {
    if (audioRef.current) audioRef.current.muted = muted;
  }, [muted]);

  // If the chapter's access scope changes (paywall settles), what was loaded
  // no longer matches — reset so the next play fetches the right reading.
  useEffect(() => {
    const el = audioRef.current;
    if (el) {
      el.pause();
      el.removeAttribute("src");
      el.load();
    }
    loadedVoice.current = null;
    timingsCache.current.clear();
    highlighterRef.current?.clear();
    stopLoop();
    setPlaying(false);
    setState("idle");
    setError(null);
    setProgress(0);
    setElapsed(0);
    setDuration(0);
  }, [scope]);

  // Create the sentence highlighter once, on mount; tear it down on unmount.
  useEffect(() => {
    highlighterRef.current = new SentenceHighlighter();
    return () => {
      highlighterRef.current?.clear();
      stopLoop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function stopLoop() {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }

  // A high-frequency loop (≈60fps) that nudges the highlighter with the live
  // playhead. Far smoother than the ~4Hz `timeupdate` event, and it touches the
  // DOM only when the active sentence actually changes.
  function startLoop() {
    stopLoop();
    const step = () => {
      const el = audioRef.current;
      if (el && !el.paused && !el.ended) {
        highlighterRef.current?.tick(el.currentTime * 1000);
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(step);
  }

  // The timing map for a voice — cached so replays/toggles don't refetch. On a
  // cold chapter this request also generates and caches the audio, so the
  // audio <source> set just after is a cache hit.
  async function fetchTimings(
    v: VoiceGender,
  ): Promise<{ sentences?: SentenceTiming[]; error?: string }> {
    const cached = timingsCache.current.get(v);
    if (cached) return { sentences: cached };
    try {
      const res = await fetch(
        `/api/tts/timings?slug=${encodeURIComponent(slug)}&voice=${v}&scope=${scope}`,
      );
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        return { error: body?.error ?? "We couldn't prepare the reading." };
      }
      const sentences: SentenceTiming[] = body?.sentences ?? [];
      timingsCache.current.set(v, sentences);
      return { sentences };
    } catch {
      return { error: "We couldn't reach the voice service just now." };
    }
  }

  async function loadVoice(v: VoiceGender, resumeAt = 0) {
    const el = audioRef.current;
    if (!el) return;
    highlighterRef.current?.clear();
    setError(null);
    setState("loading");

    // Prepare the timing map first; on a cold chapter this generates and caches
    // both the timings and the audio, so the src assignment below is instant.
    const timings = await fetchTimings(v);
    if (timings.error) {
      setState("error");
      setError(timings.error);
      setPlaying(false);
      return;
    }
    highlighterRef.current?.setTimings(timings.sentences ?? []);

    el.src = srcFor(v);
    loadedVoice.current = v;
    el.playbackRate = speed;
    el.muted = muted;
    el.load();
    if (resumeAt > 0) {
      const seek = () => {
        try {
          if (Number.isFinite(el.duration) && resumeAt < el.duration) {
            el.currentTime = resumeAt;
          }
        } catch {
          /* seeking a still-loading source may not be possible yet */
        }
        el.removeEventListener("canplay", seek);
      };
      el.addEventListener("canplay", seek);
    }
    void el.play().catch(() => {
      /* the error event handler reports a reason */
    });
  }

  // When the element errors, read the endpoint's JSON to show a kind reason.
  async function explainError(v: VoiceGender) {
    try {
      const res = await fetch(srcFor(v));
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setError(body?.error ?? "The voice stumbled. Please try again.");
        return;
      }
    } catch {
      setError("We couldn't reach the voice service just now.");
      return;
    }
    setError("The voice stumbled. Please try again.");
  }

  function togglePlay() {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      return;
    }
    if (loadedVoice.current === voice && el.src) {
      void el.play().catch(() => {});
    } else {
      loadVoice(voice);
    }
  }

  function chooseVoice(v: VoiceGender) {
    if (v === voice) return;
    const el = audioRef.current;
    const wasActive = playing || !!el?.src;
    const resumeAt = el?.currentTime ?? 0;
    setVoice(v);
    if (wasActive) loadVoice(v, resumeAt);
  }

  function cycleSpeed() {
    const i = SPEEDS.indexOf(speed as (typeof SPEEDS)[number]);
    setSpeed(SPEEDS[(i + 1) % SPEEDS.length]);
  }

  const loading = state === "loading";
  const knowDuration = duration > 0 && Number.isFinite(duration);

  return (
    <div className="mx-auto max-w-2xl px-5 sm:px-8">
      <div className="relative overflow-hidden rounded-md border border-line bg-paper-warm shadow-[var(--shadow-soft)]">
        <div className="flex items-center gap-3 px-4 py-3 sm:gap-4 sm:px-5">
          {/* Play / pause — a single quiet press to begin */}
          <button
            type="button"
            onClick={togglePlay}
            disabled={loading}
            aria-label={playing ? "Pause" : "Listen to this chapter"}
            aria-pressed={playing}
            className={cx(
              "flex h-11 w-11 flex-none items-center justify-center rounded-full",
              "bg-amber text-paper-warm transition-colors hover:bg-amber-deep",
              "disabled:opacity-70",
            )}
          >
            {loading ? <Spinner /> : playing ? <PauseIcon /> : <PlayIcon />}
          </button>

          {/* Label + state */}
          <div className="min-w-0 flex-1">
            <p className="font-serif text-[1.05rem] leading-tight text-brown">
              Listen to this chapter
            </p>
            <p className="mt-0.5 font-mono text-[0.64rem] uppercase tracking-[0.14em] text-brown-faint">
              {error
                ? error
                : loading
                  ? "Warming the voice…"
                  : knowDuration
                    ? `${fmt(elapsed)} / ${fmt(duration)}`
                    : elapsed > 0
                      ? fmt(elapsed)
                      : "Read aloud, gently"}
            </p>
          </div>

          {/* Controls cluster */}
          {!collapsed && (
            <div className="flex items-center gap-2 sm:gap-2.5">
              <div
                className="hidden items-center rounded border border-line p-0.5 sm:flex"
                role="group"
                aria-label="Reading voice"
              >
                <VoiceButton
                  active={voice === "female"}
                  onClick={() => chooseVoice("female")}
                >
                  Female
                </VoiceButton>
                <VoiceButton
                  active={voice === "male"}
                  onClick={() => chooseVoice("male")}
                >
                  Male
                </VoiceButton>
              </div>

              <button
                type="button"
                onClick={cycleSpeed}
                aria-label={`Reading pace ${speed}×`}
                className="rounded border border-line px-2.5 py-1.5 font-mono text-[0.68rem] tabular-nums text-brown-soft transition-colors hover:border-amber hover:text-amber"
              >
                {speed.toFixed(speed % 1 === 0 ? 0 : 2).replace(/0$/, "")}×
              </button>

              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? "Unmute" : "Mute"}
                aria-pressed={muted}
                className={cx(
                  "flex h-8 w-8 items-center justify-center rounded border border-line transition-colors hover:border-amber",
                  muted ? "text-brown-faint" : "text-brown-soft hover:text-amber",
                )}
              >
                {muted ? <MuteIcon /> : <SpeakerIcon />}
              </button>
            </div>
          )}

          {/* Collapse / expand the controls */}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Show voice options" : "Hide voice options"}
            aria-expanded={!collapsed}
            className="flex h-8 w-8 flex-none items-center justify-center rounded text-brown-faint transition-colors hover:text-amber"
          >
            <Chevron flipped={collapsed} />
          </button>
        </div>

        {/* A slim, seekable progress hairline along the foot of the bar */}
        <button
          type="button"
          aria-label="Seek"
          disabled={!knowDuration}
          className="group block h-2 w-full cursor-pointer disabled:cursor-default"
          onClick={(e) => {
            const el = audioRef.current;
            if (!el || !knowDuration) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = (e.clientX - rect.left) / rect.width;
            el.currentTime = Math.max(0, Math.min(1, ratio)) * duration;
          }}
        >
          <span className="block h-px w-full bg-line group-hover:bg-amber-soft">
            <span
              className="block h-px bg-amber transition-[width] duration-150"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </span>
        </button>
      </div>

      <audio
        ref={audioRef}
        preload="none"
        onPlay={() => {
          setPlaying(true);
          startLoop();
        }}
        onPause={() => {
          setPlaying(false);
          stopLoop();
          highlighterRef.current?.clear();
        }}
        onWaiting={() => setState("loading")}
        onCanPlay={() => setState((s) => (s === "loading" ? "ready" : s))}
        onPlaying={() => setState("ready")}
        onEnded={() => {
          setPlaying(false);
          stopLoop();
          highlighterRef.current?.clear();
          setProgress(0);
          setElapsed(0);
        }}
        onError={() => {
          setPlaying(false);
          stopLoop();
          highlighterRef.current?.clear();
          setState("error");
          if (loadedVoice.current) void explainError(loadedVoice.current);
        }}
        onDurationChange={(e) => {
          const d = e.currentTarget.duration;
          setDuration(Number.isFinite(d) ? d : 0);
        }}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          setDuration(Number.isFinite(d) ? d : 0);
        }}
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          setElapsed(el.currentTime);
          if (Number.isFinite(el.duration) && el.duration > 0) {
            setProgress(el.currentTime / el.duration);
          }
        }}
      />
    </div>
  );
}

function VoiceButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cx(
        "rounded-[3px] px-2.5 py-1 font-mono text-[0.62rem] uppercase tracking-[0.12em] transition-colors",
        active ? "bg-amber text-paper-warm" : "text-brown-faint hover:text-amber",
      )}
    >
      {children}
    </button>
  );
}

function fmt(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) seconds = 0;
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

// ── Icons — crisp, hairline, no glow — ───────────────────────────────
function PlayIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M4.5 3.2v9.6a.6.6 0 0 0 .92.5l7.4-4.8a.6.6 0 0 0 0-1l-7.4-4.8a.6.6 0 0 0-.92.5Z" />
    </svg>
  );
}
function PauseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <rect x="4" y="3" width="3" height="10" rx="1" />
      <rect x="9" y="3" width="3" height="10" rx="1" />
    </svg>
  );
}
function SpeakerIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden>
      <path d="M3 6v4h2.2L9 13V3L5.2 6H3Z" />
      <path d="M11 6.2c.7.5 1.1 1.1 1.1 1.8s-.4 1.3-1.1 1.8" strokeLinecap="round" />
    </svg>
  );
}
function MuteIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden>
      <path d="M3 6v4h2.2L9 13V3L5.2 6H3Z" />
      <path d="M11.5 6.5l3 3M14.5 6.5l-3 3" strokeLinecap="round" />
    </svg>
  );
}
function Chevron({ flipped }: { flipped: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={cx("transition-transform", flipped && "rotate-180")}
    >
      <path d="M4 6l4 4 4-4" />
    </svg>
  );
}
function Spinner() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className="animate-spin">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" />
      <path d="M8 2a6 6 0 0 1 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
