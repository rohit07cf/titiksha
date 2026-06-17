"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Blog } from "@/lib/types";
import { categoryBySlug } from "@/data/categories";
import { blogsByCategory } from "@/data/blogs";
import { useApp } from "@/context/AppContext";
import { Tag } from "@/components/ui/Tag";
import { ReadingProgress } from "@/components/blog/ReadingProgress";
import { Paywall } from "@/components/blog/Paywall";
import { BlogCard } from "@/components/blog/BlogCard";
import { cx } from "@/lib/cx";

// How many opening paragraphs everyone may read before the gentle gate.
const FREE_PARAGRAPHS = 2;

export function BlogReader({ blog }: { blog: Blog }) {
  const category = categoryBySlug[blog.category];
  const { canRead, markRead, toggleSave, isSaved, hydrated, freeReadsLeft } = useApp();

  const [allowed, setAllowed] = useState<boolean | null>(null);
  const saved = hydrated && isSaved(blog.slug);

  // Decide access once state has hydrated, then record the read if allowed.
  useEffect(() => {
    if (!hydrated) return;
    const ok = canRead(blog.slug);
    setAllowed(ok);
    if (ok) markRead(blog.slug);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, blog.slug]);

  const moreInPath = blogsByCategory(blog.category)
    .filter((b) => b.slug !== blog.slug)
    .slice(0, 2);

  // Start with only the free opening, then gently expand once access is known.
  // This never flashes gated content to a paywalled visitor — the rest fades in.
  const showFull = allowed === true;
  const visibleParagraphs = showFull
    ? blog.paragraphs
    : blog.paragraphs.slice(0, FREE_PARAGRAPHS);

  return (
    <article className="relative">
      <ReadingProgress />

      {/* — Header — */}
      <header className="mx-auto max-w-2xl px-5 pt-16 text-center sm:px-8 sm:pt-24">
        <Link
          href={`/blog?path=${category.slug}`}
          className="inline-block transition-transform hover:-translate-y-0.5"
        >
          <Tag accent={category.accent}>
            <span aria-hidden>{category.glyph}</span>
            {category.name}
          </Tag>
        </Link>

        <h1 className="mt-6 text-balance text-4xl leading-[1.1] sm:text-5xl">
          {blog.title}
        </h1>

        <p className="mt-6 text-pretty text-lg italic leading-relaxed text-brown-soft">
          {blog.excerpt}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-brown-faint">
          <span>By {blog.author}</span>
          <span aria-hidden>·</span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden>☕</span> {blog.readingMins} min, unhurried
          </span>
          {hydrated && (
            <>
              <span aria-hidden>·</span>
              <button
                onClick={() => toggleSave(blog.slug)}
                className={cx(
                  "flex items-center gap-1.5 rounded-full px-2 py-0.5 transition-colors",
                  saved ? "text-amber-deep" : "text-brown-faint hover:text-amber-deep",
                )}
                aria-pressed={saved}
              >
                <span aria-hidden>{saved ? "✦" : "✧"}</span>
                {saved ? "Saved" : "Save to return"}
              </button>
            </>
          )}
        </div>
      </header>

      {/* a soft divider */}
      <div className="mx-auto mt-12 h-px max-w-xs bg-gradient-to-r from-transparent via-amber-soft to-transparent" />

      {/* — Body — */}
      <div className="prose-letter mx-auto max-w-[42rem] px-5 py-12 sm:px-8">
        {visibleParagraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}

        {/* a lingering pull-quote, shown to full readers about midway */}
        {showFull && (
          <blockquote className="my-12 border-l-2 border-amber pl-6 font-serif text-2xl italic leading-relaxed text-amber-deep">
            {blog.pullQuote}
          </blockquote>
        )}
      </div>

      {/* — The gate, or a warm closing (only once access is settled) — */}
      <div className="mx-auto max-w-[44rem] px-5 sm:px-8">
        {allowed === null ? null : allowed === false ? (
          <Paywall />
        ) : (
          <div className="rounded-3xl border border-amber-soft/40 bg-sand/30 px-7 py-10 text-center">
            <p className="font-serif text-xl italic text-brown">
              Thank you for reading slowly.
            </p>
            {hydrated && freeReadsLeft > 0 && (
              <p className="mt-2 text-sm text-brown-soft">
                {freeReadsLeft} free {freeReadsLeft === 1 ? "read" : "reads"} still waiting for you.
              </p>
            )}
          </div>
        )}
      </div>

      {/* — Stay a little longer — */}
      {moreInPath.length > 0 && (
        <section className="mx-auto max-w-5xl px-5 py-20 sm:px-8">
          <h2 className="text-center text-2xl text-brown">
            If this stayed with you
          </h2>
          <p className="mt-2 text-center text-brown-soft">
            A couple more along the {category.name} path.
          </p>
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {moreInPath.map((b) => (
              <BlogCard key={b.slug} blog={b} className="h-full" />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
