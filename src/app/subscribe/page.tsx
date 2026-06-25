import type { Metadata } from "next";
import { PlanCards } from "@/components/subscribe/PlanCards";

export const metadata: Metadata = {
  title: "Membership — Titiksha",
  description:
    "Continue your recovery journey. Open the whole library — monthly, annual, or a one-time lifetime membership.",
};

export default function SubscribePage() {
  return (
    <div className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 left-[12%] h-80 w-80 rounded-full bg-amber-soft/30 blur-3xl animate-breathe" />
        <div className="absolute bottom-0 right-[8%] h-72 w-72 rounded-full bg-forest-soft/40 blur-3xl animate-float" />
      </div>

      <div className="relative mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-medium uppercase tracking-[0.28em] text-amber-deep">
            Membership
          </span>
          <h1 className="mt-4 text-balance text-4xl leading-tight sm:text-5xl">
            Continue your recovery journey.
          </h1>
          <p className="mt-5 text-pretty text-lg leading-relaxed text-brown-soft">
            Your first three reads are always free. When you&apos;re ready to keep
            going, membership keeps the whole library open — and adds a few small
            comforts for the road.
          </p>
        </div>

        <div className="mt-16">
          <PlanCards />
        </div>

        {/* a soft reassurance band */}
        <div className="mx-auto mt-16 max-w-2xl rounded-3xl border border-amber-soft/40 bg-paper/70 px-7 py-8 text-center">
          <p className="font-serif text-xl italic text-brown">
            &ldquo;Take what you need. Leave when you must. Come back whenever.&rdquo;
          </p>
          <p className="mt-3 text-sm text-brown-soft">
            Cancel anytime, in two clicks, no guilt. This is a sanctuary, not a trap.
          </p>
        </div>
      </div>
    </div>
  );
}
