"use client";

import { useState } from "react";
import { moods } from "@/data/moods";
import { categoryBySlug } from "@/data/categories";
import { useApp } from "@/context/AppContext";
import { cx } from "@/lib/cx";
import { ButtonLink } from "@/components/ui/Button";
import type { MoodSlug } from "@/lib/types";

// "How are you feeling today?" — we name the feeling, then gently point a way.
export function MoodSelector() {
  const { setMood, setPath, mood } = useApp();
  const [selected, setSelected] = useState<MoodSlug | null>(mood);

  const active = selected ? moods.find((m) => m.slug === selected) ?? null : null;
  const suggestion = active ? categoryBySlug[active.suggests] : null;

  function choose(slug: MoodSlug) {
    setSelected(slug);
    setMood(slug);
    const m = moods.find((x) => x.slug === slug);
    if (m) setPath(m.suggests);
  }

  return (
    <section id="mood" className="relative mx-auto max-w-5xl scroll-mt-24 px-5 py-20 sm:px-8">
      <div className="rounded-[2.5rem] border border-amber-soft/40 bg-paper/70 p-8 shadow-soft backdrop-blur-sm sm:p-14">
        <div className="text-center">
          <span className="text-xs font-medium uppercase tracking-[0.28em] text-amber-deep">
            Begin where you are
          </span>
          <h2 className="mt-3 text-balance text-3xl sm:text-4xl">
            How are you feeling today?
          </h2>
          <p className="mt-3 text-brown-soft">
            There&apos;s no wrong answer. Tell us, and we&apos;ll find you somewhere soft to land.
          </p>
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          {moods.map((m) => {
            const isOn = selected === m.slug;
            return (
              <button
                key={m.slug}
                onClick={() => choose(m.slug)}
                className={cx(
                  "group flex items-center gap-2.5 rounded-full border px-5 py-3 text-[0.95rem] transition-all duration-500 ease-out",
                  isOn
                    ? "border-amber bg-amber text-cream shadow-soft -translate-y-0.5"
                    : "border-amber-soft/60 bg-paper text-brown hover:-translate-y-0.5 hover:border-amber/60 hover:shadow-soft",
                )}
                aria-pressed={isOn}
              >
                <span aria-hidden className="text-lg transition-transform duration-500 group-hover:scale-110">
                  {m.glyph}
                </span>
                {m.label}
              </button>
            );
          })}
        </div>

        {/* The tender acknowledgement + a gentle door */}
        <div
          className={cx(
            "mx-auto mt-10 max-w-xl overflow-hidden text-center transition-all duration-700",
            active ? "max-h-60 opacity-100" : "max-h-0 opacity-0",
          )}
        >
          {active && suggestion && (
            <div className="rounded-3xl bg-cream/70 px-6 py-7">
              <p className="font-serif text-xl italic leading-relaxed text-brown">
                &ldquo;{active.whisper}&rdquo;
              </p>
              <p className="mt-4 text-sm text-brown-soft">
                When you&apos;re ready, the{" "}
                <span className="font-medium text-amber-deep">{suggestion.name}</span>{" "}
                path might be a kind place to start.
              </p>
              <ButtonLink
                href={`/blog?path=${suggestion.slug}`}
                variant="soft"
                size="sm"
                className="mt-5"
              >
                Walk the {suggestion.name} path →
              </ButtonLink>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
