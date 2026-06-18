"use client";

import { useState } from "react";
import Link from "next/link";
import { moods } from "@/data/moods";
import { categoryBySlug } from "@/data/categories";
import { blogsByCategory } from "@/data/blogs";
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
  // Zip each step's framing onto a real read from the suggested path.
  const pathReads = active ? blogsByCategory(active.suggests).slice(0, 3) : [];

  function choose(slug: MoodSlug) {
    setSelected(slug);
    setMood(slug);
    const m = moods.find((x) => x.slug === slug);
    if (m) setPath(m.suggests);
  }

  return (
    <section id="mood" className="relative mx-auto max-w-5xl scroll-mt-24 px-5 py-20 sm:px-8">
      <div className="rounded border border-line bg-paper-warm p-8 shadow-soft sm:p-14">
        <div className="text-center">
          <span className="font-mono text-[0.72rem] uppercase tracking-[0.22em] text-amber">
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
                  "rounded border px-5 py-2.5 font-serif text-[0.95rem] transition-colors duration-300 ease-out",
                  isOn
                    ? "border-amber bg-amber text-paper-warm"
                    : "border-line bg-paper text-brown hover:border-amber hover:text-amber",
                )}
                aria-pressed={isOn}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        {/* The tender acknowledgement, then a small guided path to walk */}
        <div
          className={cx(
            "mx-auto mt-10 max-w-2xl overflow-hidden transition-all duration-700",
            active ? "max-h-[52rem] opacity-100" : "max-h-0 opacity-0",
          )}
        >
          {active && suggestion && (
            <div className="rounded border border-line bg-cream px-6 py-8 sm:px-9">
              <p className="text-center font-serif text-xl italic leading-relaxed text-brown">
                &ldquo;{active.whisper}&rdquo;
              </p>
              <p className="mx-auto mt-4 max-w-md text-center text-sm leading-relaxed text-brown-soft">
                {active.science}
              </p>

              {/* A three-step path, each leg a real read along the way */}
              <div className="mt-8 overflow-hidden rounded border border-line bg-line">
                <div className="grid gap-px">
                  {active.steps.map((step, i) => {
                    const blog = pathReads[i];
                    if (!blog) return null;
                    return (
                      <Link
                        key={step.title}
                        href={`/blog/${blog.slug}`}
                        className="group flex items-center gap-5 bg-paper px-5 py-5 text-left transition-colors duration-300 hover:bg-paper-warm"
                      >
                        <span className="font-mono text-sm text-amber">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="flex-1">
                          <span className="mark block">{step.title}</span>
                          <span className="mt-1.5 block font-serif text-lg leading-snug text-brown transition-colors duration-300 group-hover:text-amber">
                            {blog.title}
                          </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-2 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-brown-faint">
                          {blog.readingMins}m
                          <span
                            aria-hidden
                            className="transition-colors duration-300 group-hover:text-amber"
                          >
                            →
                          </span>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div className="mt-7 text-center">
                <ButtonLink
                  href={`/blog?path=${suggestion.slug}`}
                  variant="soft"
                  size="sm"
                >
                  See the whole {suggestion.name} path →
                </ButtonLink>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
