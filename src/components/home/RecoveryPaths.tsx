import Link from "next/link";
import { categories } from "@/data/categories";
import { blogsByCategory } from "@/data/blogs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

// The six recovery paths, as warm doorways rather than a topic menu.
export function RecoveryPaths() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
      <SectionHeading
        eyebrow="Featured recovery paths"
        title="Six gentle ways forward"
        intro="Not categories so much as directions to walk when you're not sure where to go. Choose the one that meets you today."
      />

      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c, i) => (
          <Reveal key={c.slug} delay={i * 0.08} as="div">
            <Link
              href={`/blog?path=${c.slug}`}
              className="group flex h-full flex-col rounded-3xl border border-amber-soft/40 bg-paper p-8 shadow-soft transition-all duration-700 ease-out hover:-translate-y-1.5 hover:border-amber/50 hover:shadow-lift"
            >
              <span
                aria-hidden
                className="text-4xl transition-transform duration-1000 ease-out group-hover:scale-110 group-hover:-rotate-3"
              >
                {c.glyph}
              </span>
              <h3 className="mt-5 text-2xl text-brown transition-colors duration-500 group-hover:text-amber-deep">
                {c.name}
              </h3>
              <p className="mt-2 flex-1 text-pretty leading-relaxed text-brown-soft">
                {c.blurb}
              </p>
              <span className="mt-6 text-sm text-brown-faint transition-all duration-500 group-hover:text-amber-deep">
                {(() => {
                  const n = blogsByCategory(c.slug).length;
                  return `${n} ${n === 1 ? "reading" : "readings"} · step inside →`;
                })()}
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
