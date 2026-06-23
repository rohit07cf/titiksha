import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "About — Titiksha",
  description:
    "Titiksha (तितिक्षा) is a Sanskrit word for a quiet, steady strength. Learn what the word means, what the platform is, and why it exists — where ancient wisdom and modern understanding meet.",
};

// The About page — not a landing page, not a pitch. A quiet explanation of a
// word, a platform, and an intention. Pressed paper, generous silence.
export default function AboutPage() {
  return (
    <div className="relative overflow-hidden">
      {/* — Hero — */}
      <section className="relative mx-auto max-w-3xl px-5 pb-16 pt-24 text-center sm:px-8 sm:pt-32">
        <Reveal>
          <span className="inline-flex items-center gap-2.5 font-mono text-[0.72rem] uppercase tracking-[0.22em] text-amber">
            <span aria-hidden className="h-[7px] w-[7px] rounded-full bg-amber" />
            About
          </span>
        </Reveal>

        <Reveal delay={0.1}>
          <p
            lang="sa"
            className="mt-10 font-serif text-5xl leading-none text-amber sm:text-6xl"
          >
            तितिक्षा
          </p>
        </Reveal>

        <Reveal delay={0.2}>
          <h1 className="mt-6 text-balance text-5xl leading-[1.05] sm:text-6xl">
            Titiksha
          </h1>
        </Reveal>

        <Reveal delay={0.3}>
          <p className="mx-auto mt-7 max-w-xl text-pretty text-lg leading-relaxed text-brown-soft sm:text-xl">
            An old word for a quiet kind of strength — and a place built around
            it.
          </p>
        </Reveal>
      </section>

      <Divider />

      {/* — The meaning of the word — */}
      <Section eyebrow="The word" title="What Titiksha means">
        <p>
          Titiksha (तितिक्षा) is a Sanskrit word that doesn&apos;t translate
          cleanly into English. It points to something most languages gesture at
          but rarely name:
        </p>

        <div className="my-9 border-l-2 border-amber pl-6 font-serif text-2xl leading-snug text-brown sm:text-[1.7rem]">
          <p>Forbearance.</p>
          <p className="mt-1">Patient endurance.</p>
          <p className="mt-1">Inner steadiness.</p>
          <p className="mt-1 text-brown-soft">
            The balance to meet life as it comes.
          </p>
        </div>

        <p>
          In Indian philosophy, Titiksha is the capacity to endure hardship and
          uncertainty, pleasure and pain, praise and criticism, success and
          failure — without losing one&apos;s center.
        </p>

        <p className="mt-6 font-serif text-xl italic leading-relaxed text-amber">
          It is not passive suffering. It is active strength — the ability to see
          reality clearly, and keep moving through it with patience, wisdom, and
          courage.
        </p>
      </Section>

      <Divider />

      {/* — What the platform is — */}
      <Section eyebrow="The platform" title="A place to understand yourself">
        <p>
          Titiksha is a modern platform for understanding the mind and meeting
          life with greater perspective. It gathers what usually lives apart —
          ancient wisdom and modern neuroscience, psychology and human stories,
          reflection and reason — and brings them into one quiet place.
        </p>
        <p className="mt-6">
          Not to give you more to consume, but to help you see further: into
          adversity, growth, meaning, and the ordinary difficulty of being human.
        </p>
      </Section>

      <Divider />

      {/* — Why it exists — */}
      <Section
        eyebrow="Why it exists"
        title="Wisdom is harder to find than information"
      >
        <p>
          The modern world offers endless information and very little wisdom. We
          are flooded with content, pulled in every direction by noise, and often
          left feeling alone inside our own struggles.
        </p>
        <p className="mt-6">
          Titiksha was made as a counterweight — a place for thoughtful learning
          and honest reflection, where timeless ideas and modern understanding
          meet. A place to pause, think slowly, and come away seeing your own
          life a little more clearly.
        </p>
      </Section>

      {/* — Mission — set apart on a warm panel — */}
      <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-20">
        <Reveal>
          <div className="rounded border border-line bg-paper-warm px-7 py-12 text-center sm:px-12 sm:py-16">
            <span className="font-mono text-[0.72rem] uppercase tracking-[0.22em] text-amber">
              Our mission
            </span>
            <p className="mx-auto mt-6 max-w-2xl text-balance font-serif text-2xl leading-snug text-brown sm:text-[1.9rem]">
              To make timeless wisdom, scientific understanding, and meaningful
              human stories accessible to anyone seeking a wiser, calmer, more
              meaningful life.
            </p>
          </div>
        </Reveal>
      </section>

      <Divider />

      {/* — Closing — */}
      <section className="mx-auto max-w-2xl px-5 py-20 text-center sm:px-8 sm:py-28">
        <Reveal>
          <p className="text-pretty text-lg leading-relaxed text-brown-soft">
            However you arrived here, and whatever you are carrying, you are
            welcome to set it down for a while.
          </p>
        </Reveal>
        <Reveal delay={0.15}>
          <p className="mt-6 font-serif text-2xl italic text-amber sm:text-[1.7rem]">
            Pause. Read slowly. Begin again.
          </p>
        </Reveal>
        <Reveal delay={0.3}>
          <Link
            href="/blog"
            className="mt-10 inline-flex items-center gap-2 font-mono text-[0.72rem] uppercase tracking-[0.16em] text-brown-soft transition-colors hover:text-amber"
          >
            Enter the library
            <span aria-hidden>→</span>
          </Link>
        </Reveal>
      </section>
    </div>
  );
}

// A hairline rule, centered on the reading measure.
function Divider() {
  return <div className="mx-auto h-px max-w-2xl bg-line" />;
}

// One quiet section: an amber eyebrow, a serif title, and a calm reading column.
function Section({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mx-auto max-w-2xl px-5 py-16 sm:px-8 sm:py-20">
      <Reveal>
        <span className="inline-flex items-center gap-2.5 font-mono text-[0.72rem] uppercase tracking-[0.22em] text-amber">
          <span className="h-px w-6 bg-amber/50" />
          {eyebrow}
        </span>
        <h2 className="mt-5 text-balance text-3xl leading-tight sm:text-4xl">
          {title}
        </h2>
      </Reveal>
      <Reveal
        delay={0.12}
        className="mt-7 text-pretty text-[1.12rem] leading-[1.8] text-brown-soft [&_p]:text-brown-soft"
      >
        {children}
      </Reveal>
    </section>
  );
}
