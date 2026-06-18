import Link from "next/link";
import { categories, accentDot } from "@/data/categories";
import { blogsByCategory } from "@/data/blogs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { cx } from "@/lib/cx";

// The six recovery paths, set as a letterpress index: hairline-ruled cells,
// each numbered, with a small accent dot.
export function RecoveryPaths() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
      <SectionHeading
        eyebrow="Featured recovery paths"
        title="Six gentle ways forward"
        intro="Not categories so much as directions to walk when you're not sure where to go. Choose the one that meets you today."
        align="left"
      />

      <div className="mt-14 grid gap-px overflow-hidden rounded border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => {
          const n = blogsByCategory(c.slug).length;
          return (
            <Link
              key={c.slug}
              href={`/blog?path=${c.slug}`}
              className="group flex h-full flex-col bg-paper p-8 transition-colors duration-300 hover:bg-paper-warm"
            >
              <div className="flex items-start justify-between">
                <span className="font-mono text-sm tracking-[0.1em] text-brown-faint">
                  {c.num}
                </span>
                <span
                  aria-hidden
                  className={cx("mt-1.5 h-[7px] w-[7px] rounded-full", accentDot[c.accent])}
                />
              </div>
              <h3 className="mt-5 font-serif text-2xl text-brown transition-colors duration-300 group-hover:text-amber">
                {c.name}
              </h3>
              <p className="mt-2 flex-1 text-pretty leading-relaxed text-brown-soft">
                {c.blurb}
              </p>
              <span className="mt-6 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-brown-faint transition-colors duration-300 group-hover:text-amber">
                {n} {n === 1 ? "reading" : "readings"} · walk this path →
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
