import { ButtonLink } from "@/components/ui/Button";

// The first breath. Flat pressed paper, a printer's-mark eyebrow, and an
// unhurried, left-quiet invitation.
export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="relative mx-auto flex max-w-4xl flex-col items-center px-5 pb-20 pt-24 text-center sm:px-8 sm:pt-32">
        <span className="animate-fade-in inline-flex items-center gap-2.5 font-mono text-[0.72rem] uppercase tracking-[0.22em] text-amber">
          <span aria-hidden className="h-[7px] w-[7px] rounded-full bg-amber" />
          A quiet library for rebuilding
        </span>

        <h1 className="animate-fade-up mt-8 text-balance text-5xl leading-[1.05] sm:text-6xl md:text-7xl">
          Read your way back.
        </h1>

        <p className="animate-fade-up mt-6 max-w-xl text-balance text-lg leading-relaxed text-brown-soft [animation-delay:200ms] sm:text-xl">
          Letters, stories, and science for the days you feel burned out,
          rejected, lost, or ready to begin again. A private recovery library —
          not another feed.
        </p>

        <div className="animate-fade-up mt-10 flex flex-col items-center gap-4 [animation-delay:400ms] sm:flex-row">
          <ButtonLink href="/blog" variant="primary" size="lg">
            Start reading
          </ButtonLink>
          <ButtonLink href="#mood" variant="soft" size="lg">
            How are you feeling today?
          </ButtonLink>
        </div>

        <p className="animate-fade-in mt-8 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-brown-faint [animation-delay:700ms]">
          Three full reads, free — no account needed to begin.
        </p>
      </div>
    </section>
  );
}
