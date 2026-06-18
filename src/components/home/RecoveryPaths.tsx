import Link from "next/link";
import { categories, accentDot } from "@/data/categories";
import { cx } from "@/lib/cx";

// The six recovery paths, set as a letterpress index: hairline-ruled cells,
// each numbered, with a small accent dot.
export function RecoveryPaths() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
      {/* Header — eyebrow + title on the left, a quiet aside on the right */}
      <div className="mb-11 flex flex-wrap items-end justify-between gap-6">
        <div>
          <span className="font-mono text-[0.72rem] uppercase tracking-[0.22em] text-amber">
            Six recovery paths
          </span>
          <h2 className="mt-3.5 text-balance text-3xl leading-tight sm:text-4xl md:text-[2.6rem]">
            Choose a direction to walk.
          </h2>
        </div>
        <p className="max-w-[19rem] text-pretty leading-relaxed text-brown-soft">
          Each is a way to head, not a topic to finish. Pick the one that meets
          where you are.
        </p>
      </div>

      <div className="grid gap-px overflow-hidden rounded border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/blog?path=${c.slug}`}
            className="group flex h-full flex-col gap-3.5 bg-paper p-8 transition-colors duration-300 hover:bg-paper-warm"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-sm tracking-[0.16em] text-brown-faint">
                {c.num}
              </span>
              <span
                aria-hidden
                className={cx("h-[9px] w-[9px] rounded-full", accentDot[c.accent])}
              />
            </div>
            <h3 className="font-serif text-2xl text-brown transition-colors duration-300 group-hover:text-amber">
              {c.name}
            </h3>
            <p className="flex-1 text-pretty leading-relaxed text-brown-soft">
              {c.blurb}
            </p>
            <span className="font-mono text-[0.7rem] uppercase tracking-[0.1em] text-amber">
              Walk this path →
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
