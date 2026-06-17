import { ButtonLink } from "@/components/ui/Button";

// The first breath. Warm light, a soft promise, and an unhurried invitation.
export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* slow, breathing light pools behind the words */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 right-[8%] h-[28rem] w-[28rem] rounded-full bg-amber-soft/40 blur-3xl animate-breathe" />
        <div className="absolute bottom-[-8rem] left-[2%] h-[24rem] w-[24rem] rounded-full bg-forest-soft/50 blur-3xl animate-float" />
      </div>

      <div className="relative mx-auto flex max-w-4xl flex-col items-center px-5 pb-20 pt-24 text-center sm:px-8 sm:pt-32">
        <span className="animate-fade-in inline-flex items-center gap-2 rounded-full border border-amber-soft/60 bg-paper/70 px-4 py-1.5 text-xs font-medium tracking-wide text-amber-deep backdrop-blur-sm">
          <span aria-hidden className="animate-breathe">🕯️</span>
          A quiet library for rebuilding
        </span>

        <h1 className="animate-fade-up mt-8 text-balance text-5xl leading-[1.05] sm:text-6xl md:text-7xl">
          Read your way back.
        </h1>

        <p className="animate-fade-up mt-6 max-w-xl text-balance text-lg leading-relaxed text-brown-soft [animation-delay:200ms] sm:text-xl">
          Stories and science for people rebuilding themselves. Settle in, slow
          your breathing, and stay a while.
        </p>

        <div className="animate-fade-up mt-10 flex flex-col items-center gap-4 [animation-delay:400ms] sm:flex-row">
          <ButtonLink href="/blog" variant="primary" size="lg">
            Start Reading
          </ButtonLink>
          <ButtonLink href="#mood" variant="ghost" size="lg">
            How are you feeling today?
          </ButtonLink>
        </div>

        <p className="animate-fade-in mt-8 text-sm text-brown-faint [animation-delay:700ms]">
          Three full reads, free — no account needed to begin.
        </p>
      </div>
    </section>
  );
}
