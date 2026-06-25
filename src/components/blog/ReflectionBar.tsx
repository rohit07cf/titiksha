"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { blogs } from "@/data/blogs";
import { categoryBySlug, accentDot } from "@/data/categories";
import {
  reflectionSearch,
  reflectionLenses,
  type ReflectionResult,
} from "@/lib/reflectionSearch";
import { cx } from "@/lib/cx";

interface Surprise {
  slug: string;
  quote: string;
  title: string;
}

// The Reflection Bar — emotion-first, conversational entry to the Library.
// A raw thought maps to a two-tier recovery path: an immediate balm, then
// another lens the reader may not have considered. No keyword box; no urgency.
export function ReflectionBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<ReflectionResult | null>(null);
  const [surprise, setSurprise] = useState<Surprise | null>(null);

  // Running a search and "letting the words find you" are mutually exclusive —
  // only one result area is ever shown at a time.
  function runSearch(e?: FormEvent) {
    e?.preventDefault();
    const q = query.trim();
    if (!q) return;
    setSurprise(null);
    setResult(reflectionSearch(q, blogs, categoryBySlug));
  }

  function letTheWordsFindYou() {
    setResult(null);
    const pick = blogs[Math.floor(Math.random() * blogs.length)];
    setSurprise({ slug: pick.slug, quote: pick.pullQuote, title: pick.title });
  }

  function clear() {
    setQuery("");
    setResult(null);
    setSurprise(null);
  }

  const lensCat = result?.cat ? categoryBySlug[result.cat] : null;

  return (
    <section className="mx-auto max-w-2xl">
      <div className="rounded-[16px] border border-seal/50 bg-paper-warm p-8 shadow-soft sm:p-10">
        <span className="font-mono text-[0.64rem] uppercase tracking-[0.22em] text-amber">
          The reflection bar
        </span>

        <form onSubmit={runSearch} className="mt-5">
          <label
            htmlFor="reflection-input"
            className="block text-balance font-serif text-2xl leading-snug text-brown sm:text-[1.7rem]"
          >
            What is weighing on your mind today?
          </label>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <input
              id="reflection-input"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={'Say it plainly — "I just got rejected from a job I really wanted."'}
              className="min-w-0 flex-1 rounded-[10px] border border-line bg-sand px-5 py-4 font-serif text-lg text-brown outline-none transition-colors placeholder:text-brown-faint focus:border-amber"
            />
            <button
              type="submit"
              className="shrink-0 rounded-[10px] border border-amber bg-amber px-8 py-4 font-serif text-lg text-cream transition-colors duration-300 hover:border-amber-deep hover:bg-amber-deep"
            >
              Find the words
            </button>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-2">
            <button
              type="button"
              onClick={letTheWordsFindYou}
              className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-amber transition-colors hover:text-amber-deep"
            >
              ✦ Let the words find you
            </button>
            <button
              type="button"
              onClick={clear}
              className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-brown-soft transition-colors hover:text-brown"
            >
              Clear
            </button>
            <span className="font-mono text-[0.7rem] tracking-[0.05em] text-brown-faint">
              No urgency here. Take your time.
            </span>
          </div>
        </form>

        {/* — Result: a found path — */}
        {result && (
          <div className="animate-fade-up mt-8 border-t border-line pt-7">
            {result.matched ? (
              <>
                {/* Tier 1 — The Immediate Balm */}
                <span className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-brown-soft">
                  The Immediate Balm
                </span>
                <ul className="mt-4">
                  {result.balm.map((blog) => {
                    const c = categoryBySlug[blog.category];
                    return (
                      <li key={blog.slug} className="border-t border-line/70 first:border-t-0">
                        <Link
                          href={`/blog/${blog.slug}`}
                          className="group flex gap-3.5 py-4"
                        >
                          <span
                            aria-hidden
                            className={cx(
                              "mt-2 h-[7px] w-[7px] shrink-0 rounded-full",
                              accentDot[c.accent],
                            )}
                          />
                          <span className="min-w-0">
                            <span className="block text-balance font-serif text-[1.15rem] leading-snug text-brown transition-colors group-hover:text-amber">
                              {blog.title}
                            </span>
                            <span className="mt-1 block text-pretty leading-relaxed text-brown-soft">
                              {blog.excerpt}
                            </span>
                            <span className="mt-1.5 block font-mono text-[0.62rem] uppercase tracking-[0.12em] text-brown-faint">
                              {blog.readingMins} min read
                            </span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>

                {/* Tier 2 — Another lens */}
                {lensCat && (
                  <div className="mt-7 rounded border border-line bg-paper p-6">
                    <span className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-brown-soft">
                      Another lens · the {lensCat.name} path
                    </span>
                    <p className="mt-3 text-pretty leading-relaxed text-brown-soft">
                      {reflectionLenses[result.cat!]}
                    </p>
                    <Link
                      href={`/blog?path=${result.cat}`}
                      className="mt-4 inline-block font-mono text-[0.68rem] uppercase tracking-[0.12em] text-amber transition-colors hover:text-amber-deep"
                    >
                      Walk the {lensCat.name} path →
                    </Link>
                  </div>
                )}
              </>
            ) : (
              <p className="text-pretty font-serif text-lg italic leading-relaxed text-brown-soft">
                We couldn&rsquo;t quite place that one — and that&rsquo;s alright.
                Try a few plain words for how today feels, or let the words find
                you.
              </p>
            )}
          </div>
        )}

        {/* — Result: let the words find you — */}
        {surprise && (
          <div className="animate-fade-up mt-8 border-t border-line pt-7">
            <blockquote className="text-balance font-serif text-2xl italic leading-snug text-brown sm:text-[1.7rem]">
              &ldquo;{surprise.quote}&rdquo;
            </blockquote>
            <Link
              href={`/blog/${surprise.slug}`}
              className="mt-5 inline-block font-mono text-[0.68rem] uppercase tracking-[0.12em] text-amber transition-colors hover:text-amber-deep"
            >
              Read &ldquo;{surprise.title}&rdquo; →
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
