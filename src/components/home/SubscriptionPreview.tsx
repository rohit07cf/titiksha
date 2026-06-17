import { plans } from "@/data/plans";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";

// A soft preview of membership — an invitation to stay, never a hard sell.
export function SubscriptionPreview() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
      <div className="relative overflow-hidden rounded-[2.5rem] border border-amber-soft/40 bg-paper p-8 shadow-soft sm:p-14">
        <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-amber-soft/30 blur-3xl animate-breathe" />

        <div className="relative grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <span className="text-xs font-medium uppercase tracking-[0.28em] text-amber-deep">
              When you&apos;re ready
            </span>
            <h2 className="mt-3 text-balance text-3xl sm:text-4xl">
              Stay as long as you need.
            </h2>
            <p className="mt-4 max-w-md text-pretty leading-relaxed text-brown-soft">
              Your first three reads are always free. When they&apos;ve done their
              quiet work and you want to keep going, membership opens the whole
              library — and a few small comforts besides.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/subscribe" variant="primary" size="lg">
                Become a Member
              </ButtonLink>
              <ButtonLink href="/blog" variant="ghost" size="lg">
                Keep reading free
              </ButtonLink>
            </div>
          </div>

          {/* A condensed peek at the plans */}
          <div className="grid gap-3">
            {plans.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.1} as="div">
                <div
                  className={
                    "flex items-center justify-between gap-4 rounded-2xl border px-5 py-4 " +
                    (p.featured
                      ? "border-amber/50 bg-amber-soft/15"
                      : "border-amber-soft/40 bg-cream/60")
                  }
                >
                  <div>
                    <p className="font-serif text-lg text-brown">{p.name}</p>
                    <p className="text-sm text-brown-soft">{p.tagline}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-serif text-lg text-amber-deep">{p.price}</p>
                    <p className="text-xs text-brown-faint">{p.cadence}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
