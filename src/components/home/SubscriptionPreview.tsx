import { ButtonLink } from "@/components/ui/Button";

// The membership band — a full-width invitation to stay, never a hard sell.
export function SubscriptionPreview() {
  return (
    <section className="border-y border-line bg-paper">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-8 px-5 py-14 sm:px-8">
        <div className="max-w-xl">
          <span className="font-mono text-[0.72rem] uppercase tracking-[0.22em] text-amber">
            Membership
          </span>
          <h2 className="mt-3.5 text-balance text-2xl leading-tight sm:text-3xl md:text-[2.4rem]">
            Three reads free. Then, if it helps, stay.
          </h2>
          <p className="mt-3.5 text-pretty leading-relaxed text-brown-soft">
            Never a hard wall — only a warm invitation to keep the whole library
            open whenever you need it.
          </p>
        </div>
        <ButtonLink href="/subscribe" variant="primary" size="lg" className="shrink-0">
          See membership
        </ButtonLink>
      </div>
    </section>
  );
}
