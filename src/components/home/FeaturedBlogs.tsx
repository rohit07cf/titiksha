import { featuredBlogs } from "@/data/blogs";
import { BlogCard } from "@/components/blog/BlogCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { ButtonLink } from "@/components/ui/Button";

// A small, hand-picked shelf to begin with.
export function FeaturedBlogs() {
  return (
    <section className="relative border-y border-line bg-sand py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="From the shelf"
          title="A few to start with"
          intro="Hand-picked, unhurried reads. Open one and let the rest of the day wait."
          align="left"
        />

        <div className="mt-14 grid gap-6 sm:grid-cols-2">
          {featuredBlogs.map((blog, i) => (
            <Reveal key={blog.slug} delay={i * 0.08} as="div">
              <BlogCard blog={blog} className="h-full" />
            </Reveal>
          ))}
        </div>

        <div className="mt-12 flex justify-center">
          <ButtonLink href="/blog" variant="soft" size="lg">
            Wander the whole library →
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
