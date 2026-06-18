import { ButtonLink } from "@/components/ui/Button";

// The gentle gate. After three free reads, we don't slam a door — we offer a
// soft landing and an honest, warm invitation to continue.
export function Paywall() {
  return (
    <div className="relative mt-4">
      {/* a tender fade from the free text into the gate, like dimming a lamp */}
      <div className="pointer-events-none absolute -top-40 left-0 right-0 h-40 bg-gradient-to-b from-transparent to-cream" />

      <div className="relative overflow-hidden rounded border border-line bg-paper-warm p-8 text-center shadow-soft sm:p-14">
        <div className="relative mx-auto max-w-lg">
          <span className="mark">A gentle gate</span>

          <h2 className="mt-5 text-balance text-3xl leading-snug sm:text-4xl">
            You&apos;ve completed your free reads.
          </h2>

          <p className="mt-5 text-pretty text-lg leading-relaxed text-brown-soft">
            That&apos;s no small thing — you made time to sit with hard, hopeful
            words three times over. Continue your recovery journey with Titiksha,
            and the whole library stays open whenever you need it.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <ButtonLink href="/subscribe" variant="primary" size="lg">
              Become a Member
            </ButtonLink>
            <ButtonLink href="/blog" variant="soft" size="lg">
              Back to the library
            </ButtonLink>
          </div>

          <p className="mt-8 font-serif text-sm italic text-brown-faint">
            No pressure, and no rush. The words will still be here when you&apos;re ready.
          </p>
        </div>
      </div>
    </div>
  );
}
