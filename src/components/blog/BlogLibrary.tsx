"use client";

import { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { blogs } from "@/data/blogs";
import { categories } from "@/data/categories";
import { BlogCard } from "@/components/blog/BlogCard";
import { Reveal } from "@/components/ui/Reveal";
import { cx } from "@/lib/cx";
import type { CategorySlug } from "@/lib/types";

type Filter = "all" | CategorySlug;

// The library floor: a calm filter rail and a breathing grid of cards.
export function BlogLibrary() {
  const params = useSearchParams();
  const initial = (params.get("path") as Filter) || "all";
  const [filter, setFilter] = useState<Filter>(initial);

  // keep in sync if the reader arrives via a recovery-path link
  useEffect(() => {
    const p = (params.get("path") as Filter) || "all";
    setFilter(p);
  }, [params]);

  const filtered = useMemo(
    () => (filter === "all" ? blogs : blogs.filter((b) => b.category === filter)),
    [filter],
  );

  const chips: { value: Filter; label: string; glyph?: string }[] = [
    { value: "all", label: "Everything" },
    ...categories.map((c) => ({ value: c.slug as Filter, label: c.name, glyph: c.glyph })),
  ];

  return (
    <div>
      {/* Filter rail */}
      <div className="flex flex-wrap justify-center gap-2.5">
        {chips.map((chip) => {
          const on = filter === chip.value;
          return (
            <button
              key={chip.value}
              onClick={() => setFilter(chip.value)}
              className={cx(
                "flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-all duration-500 ease-out",
                on
                  ? "border-amber bg-amber text-cream shadow-soft"
                  : "border-amber-soft/50 bg-paper text-brown-soft hover:-translate-y-0.5 hover:border-amber/50 hover:text-brown",
              )}
              aria-pressed={on}
            >
              {chip.glyph && <span aria-hidden>{chip.glyph}</span>}
              {chip.label}
            </button>
          );
        })}
      </div>

      {/* Grid */}
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((blog, i) => (
          <Reveal key={blog.slug} delay={(i % 3) * 0.08} as="div">
            <BlogCard blog={blog} className="h-full" />
          </Reveal>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="mt-16 text-center text-brown-soft">
          This shelf is resting for now. Try another path.
        </p>
      )}
    </div>
  );
}
