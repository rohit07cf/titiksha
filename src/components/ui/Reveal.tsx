"use client";

// Slow, breathing entrance. Content fades gently up as it enters view —
// never a snap, always a settle. Respects prefers-reduced-motion via CSS.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/lib/cx";

export function Reveal({
  children,
  delay = 0,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  /** seconds */
  delay?: number;
  className?: string;
  as?: "div" | "section" | "li" | "article";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Fail-safe: never leave content stuck invisible. If IntersectionObserver
    // is unavailable, reveal at once.
    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);

    // Safety net: if the observer hasn't fired shortly after mount (e.g. an
    // element already in view that the initial callback missed), reveal anyway.
    const fallback = setTimeout(() => setShown(true), 700);

    return () => {
      io.disconnect();
      clearTimeout(fallback);
    };
  }, []);

  return (
    <Tag
      // @ts-expect-error — ref type narrows fine across the small tag union
      ref={ref}
      className={cx(
        "transition-all duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform]",
        shown ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0",
        className,
      )}
      style={{ transitionDelay: `${delay}s` }}
    >
      {children}
    </Tag>
  );
}
