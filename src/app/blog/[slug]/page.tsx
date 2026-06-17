import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { blogs, blogBySlug } from "@/data/blogs";
import { BlogReader } from "@/components/blog/BlogReader";

// Pre-render every blog at build time (static, fast, lightweight).
export function generateStaticParams() {
  return blogs.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const blog = blogBySlug[slug];
  if (!blog) return { title: "Not found — Titiksha" };
  return {
    title: `${blog.title} — Titiksha`,
    description: blog.excerpt,
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const blog = blogBySlug[slug];
  if (!blog) notFound();

  return <BlogReader blog={blog} />;
}
