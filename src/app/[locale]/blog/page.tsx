import { Suspense } from "react";
import type { Metadata } from "next";
import { BlogLibrary } from "@/components/blog/BlogLibrary";
import { ReflectionBar } from "@/components/blog/ReflectionBar";

export const metadata: Metadata = {
  title: "The Library — Titiksha",
  description:
    "A quiet shelf of readings on resilience, neuroscience, underdog stories, motivation, inspiration, and the slow comfort of reading.",
};

export default function BlogIndexPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
      {/* Quiet header */}
      <div className="mx-auto max-w-2xl text-center">
        <span className="text-xs font-medium uppercase tracking-[0.28em] text-amber-deep">
          The Library
        </span>
        <h1 className="mt-4 text-balance text-4xl leading-tight sm:text-5xl">
          Find the words that find you.
        </h1>
        <p className="mt-5 text-pretty text-lg leading-relaxed text-brown-soft">
          No urgency here. Browse by recovery path, or simply scroll until
          something quietly asks to be read.
        </p>
      </div>

      {/* The Reflection Bar — emotion-first search, above the path filters */}
      <div className="mt-12">
        <ReflectionBar />
      </div>

      <div className="mt-14">
        <Suspense fallback={<div className="h-40" />}>
          <BlogLibrary />
        </Suspense>
      </div>
    </div>
  );
}
