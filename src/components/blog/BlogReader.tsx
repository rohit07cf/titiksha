"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Blog } from "@/lib/types";
import { categoryBySlug, accentDot } from "@/data/categories";
import { blogsByCategory } from "@/data/blogs";
import { reactionOptions } from "@/data/account";
import { useApp } from "@/context/AppContext";
import { Tag } from "@/components/ui/Tag";
import { ReadingProgress } from "@/components/blog/ReadingProgress";
import { ListenToChapter } from "@/components/blog/ListenToChapter";
import { Paywall } from "@/components/blog/Paywall";
import { paragraphSentences } from "@/lib/tts/sentences";
import { BlogCard } from "@/components/blog/BlogCard";
import { ReadingCelebration } from "@/components/blog/ReadingCelebration";
import { cx } from "@/lib/cx";

export function BlogReader({ blog }: { blog: Blog }) {
  const category = categoryBySlug[blog.category];
  const {
    canRead,
    markRead,
    toggleSave,
    isSaved,
    hydrated,
    freeReadsLeft,
    streak,
    getReaction,
    setReaction,
  } = useApp();

  const [allowed, setAllowed] = useState<boolean | null>(null);
  const saved = hydrated && isSaved(blog.slug);
  const reaction = hydrated ? getReaction(blog.slug) : null;

  const finishRef = useRef<HTMLDivElement | null>(null);
  const [celebrating, setCelebrating] = useState(false);
  const celebratedRef = useRef(false);

  // Decide access once state has hydrated, then record the read if allowed.
  useEffect(() => {
    if (!hydrated) return;
    const ok = canRead(blog.slug);
    setAllowed(ok);
    if (ok) markRead(blog.slug);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, blog.slug]);

  // Let each new article celebrate exactly once.
  useEffect(() => {
    celebratedRef.current = false;
    setCelebrating(false);
  }, [blog.slug]);

  // When a full reader reaches the closing card, press the seal.
  useEffect(() => {
    if (allowed !== true) return;
    const el = finishRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !celebratedRef.current) {
          celebratedRef.current = true;
          setCelebrating(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [allowed, blog.slug]);

  const moreInPath = blogsByCategory(blog.category)
    .filter((b) => b.slug !== blog.slug)
    .slice(0, 2);

  // Start with only the free opening, then gently expand once access is known.
  // This never flashes gated content to a paywalled visitor — the rest fades in.
  const showFull = allowed === true;
  // Each visible paragraph, pre-split into sentences carrying GLOBAL sentence
  // ids — the same numbering the audio's timing map uses, so Listen Mode can
  // highlight the exact sentence being spoken.
  const sentenceParas = paragraphSentences(blog, showFull ? "full" : "free");

  return (
    <article className="relative">
      <ReadingProgress />

      {/* — Header — */}
      <header className="mx-auto max-w-2xl px-5 pt-16 sm:px-8 sm:pt-24">
        <Link
          href="/blog"
          className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-brown-soft transition-colors hover:text-amber"
        >
          ← The library
        </Link>

        <div className="mt-7">
          <Link
            href={`/blog?path=${category.slug}`}
            className="inline-block transition-colors hover:text-amber"
          >
            <Tag accent={category.accent}>{category.name}</Tag>
          </Link>
        </div>

        {blog.series && (
          <p className="mt-5 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-amber">
            {blog.series.name}
            <span className="text-brown-faint">
              {"  ·  "}Part {blog.series.part} of {blog.series.total}
            </span>
          </p>
        )}

        <h1 className="mt-4 text-balance text-4xl leading-[1.12] sm:text-5xl">
          {blog.title}
        </h1>

        <p className="mt-6 text-pretty text-lg italic leading-relaxed text-brown-soft">
          {blog.excerpt}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-brown-faint">
          <span>{blog.author}</span>
          <span aria-hidden>·</span>
          <span>{blog.readingMins} min, unhurried</span>
          {hydrated && (
            <>
              <span aria-hidden>·</span>
              <button
                onClick={() => toggleSave(blog.slug)}
                className={cx(
                  "transition-colors",
                  saved ? "text-amber" : "text-brown-faint hover:text-amber",
                )}
                aria-pressed={saved}
              >
                {saved ? "Saved" : "Save to return"}
              </button>
            </>
          )}
        </div>
      </header>

      {/* a hairline divider */}
      <div className="mx-auto mt-10 h-px max-w-2xl bg-line" />

      {/* — Listen: the chapter, read aloud in a warm voice — */}
      {allowed !== null && (
        <div className="mt-8">
          <ListenToChapter
            slug={blog.slug}
            scope={showFull ? "full" : "free"}
          />
        </div>
      )}

      {/* — Body — */}
      <div className="prose-letter mx-auto max-w-[42rem] px-5 py-12 sm:px-8">
        {sentenceParas.map((sentences, i) => (
          <p key={i}>
            {sentences.map((s) => (
              <span
                key={s.id}
                className="tts-sentence"
                data-sentence-id={s.id}
              >
                {s.text}
              </span>
            ))}
          </p>
        ))}

        {/* a lingering pull-quote, shown to full readers about midway */}
        {showFull && (
          <blockquote className="my-12 border-l-2 border-amber pl-6 font-serif text-2xl italic leading-relaxed text-amber">
            {blog.pullQuote}
          </blockquote>
        )}
      </div>

      {/* — The gate, or a warm closing (only once access is settled) — */}
      <div className="mx-auto max-w-[44rem] px-5 sm:px-8">
        {allowed === null ? null : allowed === false ? (
          <Paywall />
        ) : (
          <>
            <div
              ref={finishRef}
              className="rounded border border-line bg-sand px-7 py-10 text-center"
            >
              <p className="font-serif text-xl italic text-brown">
                Thank you for reading slowly.
              </p>
              {hydrated && freeReadsLeft > 0 && (
                <p className="mt-3 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-brown-soft">
                  {freeReadsLeft} free {freeReadsLeft === 1 ? "read" : "reads"} still waiting for you
                </p>
              )}
            </div>

            {/* A quiet, private check-in — how did this leave you feeling? */}
            <div className="mt-5 rounded border border-line bg-paper-warm px-7 py-9 text-center">
              <span className="mark text-amber">A quiet check-in</span>
              <p className="mt-3 font-serif text-2xl text-brown">
                How did this leave you feeling?
              </p>
              <p className="mt-2 text-sm text-brown-soft">
                No counts, no scores — just for you, and to help us choose what to
                write next.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                {reactionOptions.map((r) => {
                  const on = reaction === r.key;
                  return (
                    <button
                      key={r.key}
                      onClick={() => setReaction(blog.slug, r.key)}
                      aria-pressed={on}
                      className={cx(
                        "inline-flex items-center gap-2 rounded border px-4 py-2 font-serif text-[0.95rem] transition-colors duration-300",
                        on
                          ? "border-amber bg-amber text-paper-warm"
                          : "border-line bg-paper text-brown hover:border-amber",
                      )}
                    >
                      <span
                        className={cx(
                          "h-[7px] w-[7px] rounded-full",
                          on ? "bg-paper-warm/70" : accentDot[r.accent],
                        )}
                      />
                      {r.label}
                    </button>
                  );
                })}
              </div>
              {reaction && (
                <p className="mt-5 font-serif text-sm italic text-brown-soft">
                  Noted — thank you for telling us.
                </p>
              )}
            </div>
          </>
        )}
      </div>

      {/* — Stay a little longer — */}
      {moreInPath.length > 0 && (
        <section className="mx-auto max-w-5xl px-5 py-20 sm:px-8">
          <span className="font-mono text-[0.72rem] uppercase tracking-[0.22em] text-amber">
            More along this path
          </span>
          <h2 className="mt-3 font-serif text-2xl text-brown">
            If this stayed with you
          </h2>
          <p className="mt-1.5 text-brown-soft">
            A couple more along the {category.name} path.
          </p>
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {moreInPath.map((b) => (
              <BlogCard key={b.slug} blog={b} className="h-full" />
            ))}
          </div>
        </section>
      )}

      {celebrating && (
        <ReadingCelebration
          streak={streak}
          onDone={() => setCelebrating(false)}
        />
      )}
    </article>
  );
}
