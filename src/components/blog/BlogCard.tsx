"use client";

import Link from "next/link";
import type { Blog } from "@/lib/types";
import { categoryBySlug, accentDot } from "@/data/categories";
import { useApp } from "@/context/AppContext";
import { cx } from "@/lib/cx";

// A letterpress card — hairline border, mono marks, serif title.
export function BlogCard({
  blog,
  className,
}: {
  blog: Blog;
  className?: string;
}) {
  const category = categoryBySlug[blog.category];
  const { hasRead, isSaved, hydrated } = useApp();
  const read = hydrated && hasRead(blog.slug);
  const saved = hydrated && isSaved(blog.slug);

  return (
    <Link
      href={`/blog/${blog.slug}`}
      className={cx(
        "group relative flex flex-col rounded border border-line bg-paper p-7 transition-all duration-300 ease-out hover:-translate-y-[3px] hover:border-amber hover:shadow-lift",
        className,
      )}
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-brown-soft">
          <span aria-hidden className={cx("h-[7px] w-[7px] rounded-full", accentDot[category.accent])} />
          {category.name}
        </span>
        {(saved || read) && (
          <span
            className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-amber"
            aria-label={saved ? "Saved" : "Already read"}
          >
            {saved ? "Saved" : "Read"}
          </span>
        )}
      </div>

      <h3 className="text-balance font-serif text-[1.4rem] leading-snug text-brown transition-colors duration-300 group-hover:text-amber">
        {blog.title}
      </h3>

      <p className="mt-3 line-clamp-3 flex-1 text-pretty leading-relaxed text-brown-soft">
        {blog.excerpt}
      </p>

      <div className="mt-6 flex items-center justify-between font-mono text-[0.66rem] uppercase tracking-[0.12em] text-brown-faint">
        <span>{blog.author}</span>
        <span>{blog.readingMins} min read</span>
      </div>
    </Link>
  );
}
