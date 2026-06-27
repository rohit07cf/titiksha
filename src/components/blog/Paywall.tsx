"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { useApp } from "@/context/AppContext";
import { startCheckout } from "@/lib/payments/checkout";

// The gentle gate. After three free reads, we don't slam a door — we offer a
// soft landing and the lowest-friction way in: a one-time ₹99 unlock that
// opens Razorpay Checkout right here, no page hop. Membership is granted only
// after the payment is verified server-side. The other tiers live on /subscribe.
export function Paywall() {
  const router = useRouter();
  const { subscribe, user } = useApp();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function unlock() {
    setError(null);
    setLoading(true);
    await startCheckout({
      plan: "unlock",
      prefill: user ? { name: user.name, email: user.email } : undefined,
      onSuccess: () => {
        // Verified payment — grant access and settle the reader in.
        subscribe("unlock");
        setDone(true);
        setLoading(false);
        setTimeout(() => router.push("/dashboard"), 1400);
      },
      onError: (msg) => {
        setError(msg);
        setLoading(false);
      },
      onDismiss: () => setLoading(false),
    });
  }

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
            words three times over. Unlock the whole library for ₹99 — one
            payment, yours for good, no subscription.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              variant="primary"
              size="lg"
              onClick={unlock}
              disabled={loading || done}
            >
              {done
                ? "Welcome in — settling you in…"
                : loading
                  ? "Opening secure checkout…"
                  : "Unlock everything — ₹99"}
            </Button>
            <ButtonLink href="/blog" variant="soft" size="lg">
              Back to the library
            </ButtonLink>
          </div>

          {error && !done && (
            <p className="mt-5 font-serif text-sm italic text-amber-deep">
              {error}
            </p>
          )}

          <p className="mt-8 font-serif text-sm italic text-brown-faint">
            One payment, and it&apos;s yours — no subscription, nothing to cancel.{" "}
            <Link
              href="/subscribe"
              className="underline decoration-line underline-offset-4 transition-colors hover:text-amber"
            >
              See all membership options
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
