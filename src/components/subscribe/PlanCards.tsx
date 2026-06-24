"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { plans } from "@/data/plans";
import { useApp } from "@/context/AppContext";
import { startCheckout } from "@/lib/payments/checkout";
import { Button } from "@/components/ui/Button";
import { cx } from "@/lib/cx";
import type { PlanId } from "@/lib/types";

// The two plans, as warm cards. Choosing the paid one opens Razorpay Checkout;
// membership is granted only after the payment is verified server-side.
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
    <div className="mx-auto grid max-w-3xl items-stretch gap-6 sm:grid-cols-2">
      {plans.map((plan) => {
        const isCurrent = user?.plan === plan.id;
        const chosen = justChose === plan.id;
        return (
          <div
            key={plan.id}
            className={cx(
              "relative flex flex-col rounded border p-8 transition-colors duration-300",
              plan.featured
                ? "border-amber bg-paper-warm shadow-lift lg:-translate-y-3"
                : "border-line bg-paper shadow-soft",
            )}
          >
            {plan.featured && (
              <span className="absolute -top-3 left-8 bg-amber px-3 py-1 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-paper-warm">
                Most chosen
              </span>
            )}

            <h3 className="font-serif text-2xl text-brown">{plan.name}</h3>
            <p className="mt-1.5 text-sm text-brown-soft">{plan.tagline}</p>

            <div className="mt-6 flex items-end gap-2">
              <span className="font-serif text-4xl text-amber">{plan.price}</span>
              <span className="mb-1.5 font-mono text-[0.66rem] uppercase tracking-[0.12em] text-brown-faint">{plan.cadence}</span>
            </div>

            <ul className="mt-7 flex-1 space-y-3">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-3 text-[0.95rem] text-brown">
                  <span aria-hidden className="mt-1 text-brown-faint">
                    —
                  </span>
                  <span className="text-pretty">{f}</span>
                </li>
              ))}
            </ul>

            <Button
              variant={plan.featured ? "primary" : "soft"}
              size="lg"
              className="mt-8 w-full"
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

            {plan.id === "monthly" && (
              <>
                {error && loading === null && !chosen && (
                  <p className="mt-3 text-center font-serif text-sm italic text-amber-deep">
                    {error}
                  </p>
                )}
                <p className="mt-3 text-center font-mono text-[0.6rem] uppercase tracking-[0.12em] text-brown-faint">
                  Secure payment via Razorpay
                </p>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
