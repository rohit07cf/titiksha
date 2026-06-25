"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { plans } from "@/data/plans";
import { useApp } from "@/context/AppContext";
import { startCheckout } from "@/lib/payments/checkout";
import { Button } from "@/components/ui/Button";
import { cx } from "@/lib/cx";
import type { PlanId } from "@/lib/types";

// Four warm cards — Reader, Monthly, Annual, Lifetime. Choosing a paid plan
// opens Razorpay Checkout; membership is granted only after the payment is
// verified server-side.
export function PlanCards() {
  const router = useRouter();
  const { subscribe, user } = useApp();
  const [justChose, setJustChose] = useState<PlanId | null>(null);
  const [loading, setLoading] = useState<PlanId | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function choose(id: PlanId) {
    if (id === "free") {
      router.push("/blog");
      return;
    }
    setError(null);
    setLoading(id);
    await startCheckout({
      plan: id,
      prefill: user ? { name: user.name, email: user.email } : undefined,
      onSuccess: () => {
        // Verified payment — grant membership and settle the reader in.
        subscribe(id);
        setJustChose(id);
        setLoading(null);
        setTimeout(() => router.push("/dashboard"), 1400);
      },
      onError: (msg) => {
        setError(msg);
        setLoading(null);
      },
      onDismiss: () => setLoading(null),
    });
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {plans.map((plan) => {
          const isCurrent = user?.plan === plan.id;
          const chosen = justChose === plan.id;
          return (
            <div
              key={plan.id}
              className={cx(
                "relative flex flex-col rounded p-7 transition-colors duration-300",
                plan.featured
                  ? "border-2 border-amber bg-paper-warm shadow-lift lg:-translate-y-2"
                  : plan.badge
                    ? "border border-forest/50 bg-paper shadow-soft"
                    : "border border-line bg-paper shadow-soft",
              )}
            >
              {plan.badge && (
                <span
                  className={cx(
                    "absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-3 py-1 font-mono text-[0.6rem] uppercase tracking-[0.14em]",
                    plan.featured
                      ? "bg-amber text-paper-warm"
                      : "border border-forest/50 bg-paper text-forest-deep",
                  )}
                >
                  {plan.badge}
                </span>
              )}

              {/* Name + access term */}
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-serif text-2xl text-brown">{plan.name}</h3>
                {plan.access && (
                  <span className="font-mono text-[0.6rem] uppercase tracking-[0.1em] text-brown-faint">
                    {plan.access}
                  </span>
                )}
              </div>

              {/* Price, struck-through original, discount */}
              <div className="mt-4 flex flex-wrap items-end gap-x-2 gap-y-1">
                <span className="font-serif text-[2.6rem] leading-none text-amber">
                  {plan.price}
                </span>
                {plan.originalPrice && (
                  <span className="mb-1 font-serif text-lg text-brown-faint line-through">
                    {plan.originalPrice}
                  </span>
                )}
                {plan.discount && (
                  <span className="mb-1.5 font-mono text-[0.62rem] font-medium uppercase tracking-[0.1em] text-forest-deep">
                    {plan.discount}
                  </span>
                )}
              </div>
              <p className="mt-1 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-brown-faint">
                {plan.cadence}
              </p>

              <p className="mt-4 text-pretty text-[0.9rem] leading-relaxed text-brown-soft">
                {plan.tagline}
              </p>

              <ul className="mt-6 flex-1 space-y-2.5">
                {plan.features.map((f) => (
                  <li
                    key={f}
                    className="flex items-start gap-2.5 text-[0.9rem] text-brown"
                  >
                    <Check />
                    <span className="text-pretty">{f}</span>
                  </li>
                ))}
              </ul>

              <Button
                variant={plan.featured ? "primary" : "soft"}
                size="lg"
                className="mt-7 w-full"
                onClick={() => choose(plan.id)}
                disabled={isCurrent || chosen || loading === plan.id}
              >
                {isCurrent
                  ? "Your current plan"
                  : chosen
                    ? "Welcome in — settling you in…"
                    : loading === plan.id
                      ? "Opening secure checkout…"
                      : plan.cta}
              </Button>
            </div>
          );
        })}
      </div>

      {/* A single, quiet footer — error (if any) + the trust line */}
      <div className="mt-6 text-center">
        {error && loading === null && !justChose && (
          <p className="mb-2 font-serif text-sm italic text-amber-deep">
            {error}
          </p>
        )}
        <p className="font-mono text-[0.6rem] uppercase tracking-[0.12em] text-brown-faint">
          Secure payment via Razorpay · UPI, cards & netbanking
        </p>
      </div>
    </div>
  );
}

// A small forest-green tick, matching the brand's sage accent.
function Check() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="mt-0.5 flex-none text-forest"
    >
      <path d="M13.5 4.5 6.5 12 2.5 8" />
    </svg>
  );
}
