"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useApp } from "@/context/AppContext";
import { blogs, blogBySlug, blogsByCategory } from "@/data/blogs";
import { categoryBySlug, categories } from "@/data/categories";
import { BlogCard } from "@/components/blog/BlogCard";
import { ButtonLink } from "@/components/ui/Button";
import { cx } from "@/lib/cx";

// "Your nook" — a soft, personal room. Stats are framed as encouragement,
// never as metrics to optimise.
export function Dashboard() {
  const {
    user,
    hydrated,
    readSlugs,
    savedSlugs,
    streak,
    path,
    freeReadsLeft,
    isSubscribed,
  } = useApp();

  const currentPath = path ? categoryBySlug[path] : null;

  const savedBlogs = useMemo(
    () => savedSlugs.map((s) => blogBySlug[s]).filter(Boolean),
    [savedSlugs],
  );

  // Suggest the next unread piece — favour the reader's current path.
  const suggestion = useMemo(() => {
    const pool = path ? blogsByCategory(path) : blogs;
    const unread = pool.find((b) => !readSlugs.includes(b.slug));
    return unread ?? blogs.find((b) => !readSlugs.includes(b.slug)) ?? null;
  }, [path, readSlugs]);

  // Avoid a hydration flash — show a calm placeholder until state settles.
  if (!hydrated) {
    return <div className="mx-auto max-w-6xl px-5 py-28 sm:px-8" />;
  }

  // A warm gate when no one's signed in — an invitation, not a wall.
  if (!user) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-5 py-28 text-center sm:py-36">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-amber/15 text-3xl animate-breathe">
          🪑
        </span>
        <h1 className="mt-7 text-balance text-3xl sm:text-4xl">
          Your nook is waiting.
        </h1>
        <p className="mt-4 text-pretty text-lg leading-relaxed text-brown-soft">
          Sign in to see your reading trail, the pieces you&apos;ve saved, and a
          quiet suggestion for what to read next.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/login" variant="primary" size="lg">
            Sign in
          </ButtonLink>
          <ButtonLink href="/signup" variant="soft" size="lg">
            Make a corner
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
      {/* Greeting */}
      <div className="flex flex-col gap-3">
        <span className="text-xs font-medium uppercase tracking-[0.28em] text-amber-deep">
          Your nook
        </span>
        <h1 className="text-balance text-4xl leading-tight sm:text-5xl">
          {greeting()}, {user?.name?.split(" ")[0] ?? "friend"}.
        </h1>
        <p className="max-w-xl text-pretty text-lg leading-relaxed text-brown-soft">
          A quiet record of where you&apos;ve been. No streak to protect, no
          numbers to chase — just a soft trail of the reading that&apos;s carrying
          you forward.
        </p>
      </div>

      {/* Stat cards */}
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          glyph="📖"
          label="Blogs read"
          value={String(readSlugs.length)}
          note={
            isSubscribed
              ? "Read as many as you like."
              : `${freeReadsLeft} free ${freeReadsLeft === 1 ? "read" : "reads"} left`
          }
        />
        <StatCard
          glyph="🕯️"
          label="Reading streak"
          value={`${streak} ${streak === 1 ? "day" : "days"}`}
          note={
            streak > 0
              ? "You kept the lamp lit. No pressure to keep it."
              : "Whenever you're ready. There's no rush here."
          }
        />
        <StatCard
          glyph={currentPath?.glyph ?? "🧭"}
          label="Current recovery path"
          value={currentPath?.name ?? "Not chosen yet"}
          note={
            currentPath
              ? currentPath.blurb
              : "Pick a mood on the home page to set one."
          }
        />
      </div>

      {/* Membership nudge — only if not yet a member, and warm */}
      {!isSubscribed && (
        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-3xl border border-amber-soft/40 bg-amber-soft/15 px-7 py-6 sm:flex-row sm:items-center">
          <p className="text-pretty text-brown">
            <span className="font-serif text-lg">A gentle note:</span>{" "}
            you have {freeReadsLeft} free{" "}
            {freeReadsLeft === 1 ? "read" : "reads"} remaining. Membership keeps the
            whole library open.
          </p>
          <ButtonLink href="/subscribe" variant="primary" size="md" className="shrink-0">
            Become a Member
          </ButtonLink>
        </div>
      )}

      {/* Two columns: suggested + saved */}
      <div className="mt-16 grid gap-12 lg:grid-cols-[1fr_1.1fr]">
        {/* Suggested next */}
        <section>
          <h2 className="text-2xl text-brown">Suggested next read</h2>
          <p className="mt-1.5 text-brown-soft">
            Chosen quietly, to meet you where you are.
          </p>
          <div className="mt-6">
            {suggestion ? (
              <BlogCard blog={suggestion} />
            ) : (
              <EmptyNote>
                You&apos;ve read everything on your path — beautifully done. Wander
                the library for something new.
              </EmptyNote>
            )}
          </div>
        </section>

        {/* Saved */}
        <section>
          <h2 className="text-2xl text-brown">Saved to return to</h2>
          <p className="mt-1.5 text-brown-soft">
            The pieces you weren&apos;t quite finished with.
          </p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {savedBlogs.length > 0 ? (
              savedBlogs.map((b) => <BlogCard key={b.slug} blog={b} className="h-full" />)
            ) : (
              <EmptyNote className="sm:col-span-2">
                Nothing saved yet. When a piece stays with you, tap{" "}
                <span className="text-amber-deep">✧ Save to return</span> while
                reading — it&apos;ll wait for you here.
              </EmptyNote>
            )}
          </div>
        </section>
      </div>

      {/* Explore paths footer */}
      <section className="mt-20">
        <h2 className="text-2xl text-brown">Wander a different path</h2>
        <div className="mt-6 flex flex-wrap gap-3">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/blog?path=${c.slug}`}
              className="flex items-center gap-2 rounded-full border border-amber-soft/50 bg-paper px-4 py-2 text-sm text-brown-soft transition-all duration-500 hover:-translate-y-0.5 hover:border-amber/50 hover:text-brown"
            >
              <span aria-hidden>{c.glyph}</span>
              {c.name}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function StatCard({
  glyph,
  label,
  value,
  note,
}: {
  glyph: string;
  label: string;
  value: string;
  note: string;
}) {
  return (
    <div className="group relative overflow-hidden rounded-3xl border border-amber-soft/40 bg-paper p-7 shadow-soft transition-all duration-700 hover:-translate-y-1 hover:shadow-lift">
      <span
        aria-hidden
        className="pointer-events-none absolute -right-2 -top-2 text-6xl opacity-[0.08] transition-transform duration-1000 group-hover:scale-110"
      >
        {glyph}
      </span>
      <p className="text-sm font-medium uppercase tracking-[0.2em] text-brown-faint">
        {label}
      </p>
      <p className="mt-3 font-serif text-3xl text-brown">{value}</p>
      <p className="mt-2 text-sm text-brown-soft">{note}</p>
    </div>
  );
}

function EmptyNote({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cx(
        "rounded-3xl border border-dashed border-amber-soft/60 bg-paper-warm/50 px-7 py-9 text-pretty leading-relaxed text-brown-soft",
        className,
      )}
    >
      {children}
    </div>
  );
}

function greeting(): string {
  const h = new Date().getHours();
  if (h < 5) return "Still up";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  if (h < 21) return "Good evening";
  return "Winding down";
}
