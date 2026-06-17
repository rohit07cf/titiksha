"use client";

import Link from "next/link";
import type { Blog } from "@/lib/types";
import { categoryBySlug } from "@/data/categories";
import { Tag } from "@/components/ui/Tag";
import { useApp } from "@/context/AppContext";
import { cx } from "@/lib/cx";

// A warm, rounded card — like a card tucked into a library catalogue.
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
        "group relative flex flex-col overflow-hidden rounded-3xl border border-amber-soft/40 bg-paper p-7 shadow-soft transition-all duration-700 ease-out hover:-translate-y-1.5 hover:border-amber/50 hover:shadow-lift",
        className,
      )}
    >
      {/* soft glyph wash in the corner */}
      <span
        aria-hidden
        className="pointer-events-none absolute -right-3 -top-3 select-none text-7xl opacity-[0.07] transition-transform duration-1000 group-hover:scale-110 group-hover:opacity-[0.12]"
      >
        {category.glyph}
      </span>

      <div className="mb-5 flex items-center justify-between gap-3">
        <Tag accent={category.accent}>
          <span aria-hidden>{category.glyph}</span>
          {category.name}
        </Tag>
        <div className="flex items-center gap-2">
          {saved && (
            <span title="Saved" className="text-amber-deep" aria-label="Saved">
              ✦
            </span>
          )}
          {read && (
            <span className="text-xs italic text-forest" aria-label="Already read">
              read
            </span>
          )}
        </div>
      </div>

      <h3 className="text-balance text-[1.4rem] leading-snug text-brown transition-colors duration-500 group-hover:text-amber-deep">
        {blog.title}
      </h3>

      <p className="mt-3 line-clamp-3 flex-1 text-pretty leading-relaxed text-brown-soft">
        {blog.excerpt}
      </p>

      <div className="mt-6 flex items-center justify-between text-sm text-brown-faint">
        <span>{blog.author}</span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden>☕</span> {blog.readingMins} min
        </span>
      </div>

      {/* the gentle "read on" affordance — warmer still for a return visit */}
      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-amber-deep opacity-0 transition-all duration-500 group-hover:gap-3 group-hover:opacity-100">
        {read ? "Read it again →" : "Read this one →"}
      </span>
    </Link>
  );
}
