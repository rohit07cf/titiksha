import Link from "next/link";
import { featuredBlogs } from "@/data/blogs";
import { BlogCard } from "@/components/blog/BlogCard";
import { Reveal } from "@/components/ui/Reveal";

// A small, hand-picked shelf to begin with.
export function FeaturedBlogs() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      {/* Header — title left, a quiet link to the whole library on the right */}
      <div className="mb-9 flex flex-wrap items-end justify-between gap-5">
        <div>
          <span className="font-mono text-[0.72rem] uppercase tracking-[0.22em] text-amber">
            From the library
          </span>
          <h2 className="mt-3.5 text-balance text-3xl leading-tight sm:text-4xl md:text-[2.6rem]">
            A few to begin with.
          </h2>
        </div>
        <Link
          href="/blog"
          className="font-mono text-[0.72rem] uppercase tracking-[0.1em] text-amber transition-colors duration-300 hover:text-amber-deep"
        >
          See the whole library →
        </Link>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {featuredBlogs.map((blog, i) => (
          <Reveal key={blog.slug} delay={i * 0.08} as="div">
            <BlogCard blog={blog} className="h-full" />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
