import { plans } from "@/data/plans";
import { ButtonLink } from "@/components/ui/Button";
import { cx } from "@/lib/cx";

// A soft preview of membership — an invitation to stay, never a hard sell.
export function SubscriptionPreview() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
      <div className="relative overflow-hidden rounded border border-line bg-paper p-8 shadow-soft sm:p-14">
        <div className="relative grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <span className="font-mono text-[0.72rem] uppercase tracking-[0.22em] text-amber">
              When you&apos;re ready
            </span>
            <h2 className="mt-3 text-balance text-3xl sm:text-4xl">
              Stay as long as it helps.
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

          {/* A condensed, hairline-ruled peek at the plans */}
          <div className="overflow-hidden rounded border border-line">
            {plans.map((p) => (
              <div
                key={p.id}
                className={cx(
                  "flex items-center justify-between gap-4 border-b border-line px-5 py-4 last:border-b-0",
                  p.featured ? "bg-paper-warm" : "bg-cream",
                )}
              >
                <div>
                  <p className="font-serif text-lg text-brown">{p.name}</p>
                  <p className="text-sm text-brown-soft">{p.tagline}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-serif text-lg text-amber">{p.price}</p>
                  <p className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-brown-faint">{p.cadence}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
