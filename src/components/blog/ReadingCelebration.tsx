"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

// A reading-complete celebration: a wax seal pressed onto the finished letter.
// Calm but generous — it fills the screen, runs ~6.8s, and dismisses on tap.

const PALETTE = [
  "var(--color-seal)",
  "var(--color-gold)",
  "var(--color-sage)",
  "rgba(34, 30, 23, 0.45)", // ink-faint
];

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

export function ReadingCelebration({
  streak,
  onDone,
}: {
  streak: number;
  onDone: () => void;
}) {
  const [opacity, setOpacity] = useState(0);
  const dismissedRef = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Build the petal + burst style sets ONCE, so the veil-opacity re-render
  // never reshuffles them. Reads window size for the burst reach.
  const { petals, motes } = useMemo(() => {
    const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
    const vh = typeof window !== "undefined" ? window.innerHeight : 800;
    const reach = Math.max(vw, vh) * 0.46;

    const PETAL_COUNT = 30;
    const petals: CSSProperties[] = Array.from({ length: PETAL_COUNT }, () => {
      const w = rand(4, 12);
      const elongated = Math.random() < 0.5;
      const h = elongated ? w * rand(1.6, 2.6) : w;
      const round = Math.random() < 0.5;
      return {
        position: "absolute",
        top: 0,
        left: `${rand(0, 100)}vw`,
        width: `${w}px`,
        height: `${h}px`,
        background: pick(PALETTE),
        borderRadius: elongated
          ? "60% 60% 60% 60% / 80% 80% 40% 40%"
          : round
            ? "50%"
            : "0",
        ["--sway" as string]: `${rand(-65, 65)}px`,
        ["--spin" as string]: `${rand(-240, 240)}deg`,
        animation: `tkFall ${rand(3.8, 6.2)}s cubic-bezier(.4,.1,.5,1) ${rand(0, 2.1)}s forwards`,
      } as CSSProperties;
    });

    const MOTE_COUNT = 30;
    const motes: CSSProperties[] = Array.from({ length: MOTE_COUNT }, (_, i) => {
      const angle = (2 * Math.PI * i) / MOTE_COUNT + rand(-0.21, 0.21);
      const dist = 150 + Math.random() * reach;
      const size = rand(4, 12);
      const round = Math.random() < 0.5;
      return {
        position: "absolute",
        left: "50%",
        top: "50%",
        width: `${size}px`,
        height: `${size}px`,
        background: pick(PALETTE),
        borderRadius: round ? "50%" : "1px",
        ["--dx" as string]: `${Math.cos(angle) * dist}px`,
        ["--dy" as string]: `${Math.sin(angle) * dist - 40}px`,
        ["--rot" as string]: `${rand(-160, 160)}deg`,
        animation: `tkMote ${rand(1.9, 3.4)}s cubic-bezier(.22,.7,.3,1) ${rand(0, 0.4)}s forwards`,
      } as CSSProperties;
    });

    return { petals, motes };
  }, []);

  // Fade the veil in after mount (double rAF so the transition takes hold).
  useEffect(() => {
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setOpacity(1));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, []);

  const dismiss = () => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    setOpacity(0);
    timers.current.push(setTimeout(onDone, 540));
  };

  // Auto-dismiss after the moment has played out.
  useEffect(() => {
    timers.current.push(setTimeout(dismiss, 6800));
    const captured = timers.current;
    return () => captured.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ring = (
    ringMax: number,
    duration: number,
    delay: number,
    color: string,
    width: number,
  ): CSSProperties =>
    ({
      position: "absolute",
      left: "50%",
      top: "50%",
      height: "200px",
      width: "200px",
      borderRadius: "9999px",
      border: `${width}px solid ${color}`,
      opacity: 0,
      ["--ringMax" as string]: ringMax,
      animation: `tkRing ${duration}s ease-out ${delay}s forwards`,
    }) as CSSProperties;

  return (
    <div
      onClick={dismiss}
      className="fixed inset-0 z-[80] grid cursor-pointer place-items-center overflow-hidden bg-cream/70 backdrop-blur-md"
      style={{ opacity, transition: "opacity .55s ease" }}
    >
      {/* — Full-screen petal drift — */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {petals.map((style, i) => (
          <span key={i} style={style} />
        ))}
      </div>

      {/* — Center medallion — */}
      <div className="relative grid h-[200px] w-[200px] place-items-center">
        {/* rings */}
        <div style={ring(7.5, 1.5, 0.04, "var(--color-seal)", 2)} />
        <div style={ring(6, 1.7, 0.22, "var(--color-gold)", 1)} />
        <div style={ring(9, 2.0, 0.42, "var(--color-sage)", 1)} />

        {/* glow */}
        <div
          className="absolute left-1/2 top-1/2 h-[240px] w-[240px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(154,51,39,.32), transparent 68%)",
            opacity: 0,
            animation: "tkGlow 1.8s ease-out forwards",
          }}
        />

        {/* burst */}
        {motes.map((style, i) => (
          <span key={i} style={style} />
        ))}

        {/* the seal */}
        <div
          className="relative grid h-[110px] w-[110px] place-items-center rounded-full bg-amber font-serif text-[52px] leading-none text-paper-warm"
          style={{
            boxShadow: "0 18px 42px -12px rgba(122,40,30,.66)",
            animation: "tkSeal 1.05s cubic-bezier(.34,1.56,.64,1)",
          }}
        >
          <div className="absolute h-[90px] w-[90px] rounded-full border border-paper-warm/40" />
          T
        </div>
      </div>

      {/* — Copy — */}
      <div
        className="mt-6 flex flex-col items-center gap-2 text-center"
        style={{ animation: "tkSealRise .8s ease .2s" }}
      >
        <p className="font-serif text-[2.1rem] font-medium tracking-tight text-brown">
          Sealed.
        </p>
        <p className="max-w-xs font-serif text-lg italic text-brown-soft">
          You read every word, unhurried. That counts for something.
        </p>
        <p className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-amber">
          Reading streak · {streak} {streak === 1 ? "day" : "days"}
        </p>
        <p className="font-mono text-[0.62rem] uppercase tracking-[0.1em] text-brown-faint">
          Tap anywhere to continue
        </p>
      </div>
    </div>
  );
}
