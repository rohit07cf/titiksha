"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { plans } from "@/data/plans";
import { useApp } from "@/context/AppContext";
import { Button } from "@/components/ui/Button";
import { cx } from "@/lib/cx";
import type { PlanId } from "@/lib/types";

// The three plans, as warm cards. Choosing one is a soft, reassuring moment —
// not a checkout funnel.
export function PlanCards() {
  const router = useRouter();
  const { subscribe, user } = useApp();
  const [justChose, setJustChose] = useState<PlanId | null>(null);

  function choose(id: PlanId) {
    if (id === "free") {
      router.push("/blog");
      return;
    }
    // TODO(payments): Send the reader to Stripe/Razorpay checkout here and only
    // flip the plan after a verified payment webhook. For the prototype we
    // simply mark them as a member locally.
    subscribe(id);
    setJustChose(id);
    setTimeout(() => router.push("/dashboard"), 1400);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {plans.map((plan) => {
        const isCurrent = user?.plan === plan.id;
        const chosen = justChose === plan.id;
        return (
          <div
            key={plan.id}
            className={cx(
              "relative flex flex-col rounded-[2rem] border p-8 transition-all duration-700",
              plan.featured
                ? "border-amber/50 bg-paper shadow-lift lg:-translate-y-3"
                : "border-amber-soft/40 bg-paper/80 shadow-soft",
            )}
          >
            {plan.featured && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-amber px-4 py-1 text-xs font-medium tracking-wide text-cream shadow-soft">
                Most chosen
              </span>
            )}

            <h3 className="font-serif text-2xl text-brown">{plan.name}</h3>
            <p className="mt-1.5 text-sm text-brown-soft">{plan.tagline}</p>

            <div className="mt-6 flex items-end gap-1.5">
              <span className="font-serif text-4xl text-amber-deep">{plan.price}</span>
              <span className="mb-1.5 text-sm text-brown-faint">{plan.cadence}</span>
            </div>

            <ul className="mt-7 flex-1 space-y-3">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-3 text-[0.95rem] text-brown">
                  <span aria-hidden className="mt-1 text-forest">
                    ❧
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
              disabled={isCurrent || chosen}
            >
              {isCurrent
                ? "Your current plan"
                : chosen
                  ? "Welcome in — settling you in…"
                  : plan.cta}
            </Button>
          </div>
        );
      })}
    </div>
  );
}
