import type { PlanId } from "@/lib/types";

// Client-side Razorpay Checkout flow:
//   create order (server) -> open Checkout -> verify signature (server) -> grant.
// Keeping this in one module means PlanCards (or anywhere else) can start a
// purchase with a single call and a couple of callbacks.

const CHECKOUT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

interface RazorpayHandlerResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayFailure {
  error?: { description?: string };
}

interface RazorpayOptions {
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  name: string;
  description?: string;
  prefill?: { name?: string; email?: string };
  theme?: { color?: string };
  handler: (response: RazorpayHandlerResponse) => void;
  modal?: { ondismiss?: () => void };
}

interface RazorpayInstance {
  open(): void;
  on(event: "payment.failed", cb: (resp: RazorpayFailure) => void): void;
}

interface RazorpayConstructor {
  new (options: RazorpayOptions): RazorpayInstance;
}

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

let scriptPromise: Promise<void> | null = null;

function loadRazorpay(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Razorpay can only load in the browser."));
  }
  if (window.Razorpay) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = CHECKOUT_SRC;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      scriptPromise = null;
      reject(new Error("Couldn't load the payment window. Check your connection."));
    };
    document.body.appendChild(s);
  });
  return scriptPromise;
}

export interface CheckoutOptions {
  plan: PlanId;
  prefill?: { name?: string; email?: string };
  /** Called after the payment is verified server-side. */
  onSuccess: () => void;
  /** Called with a gentle, reader-facing message on any failure. */
  onError: (message: string) => void;
  /** Called if the reader closes the payment window without paying. */
  onDismiss?: () => void;
}

export async function startCheckout({
  plan,
  prefill,
  onSuccess,
  onError,
  onDismiss,
}: CheckoutOptions): Promise<void> {
  try {
    await loadRazorpay();

    const res = await fetch("/api/payments/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    const data = (await res.json()) as {
      orderId?: string;
      amount?: number;
      currency?: string;
      keyId?: string | null;
      error?: string;
    };

    if (!res.ok || !data.orderId || !data.amount || !data.currency) {
      onError(data.error ?? "We couldn't start checkout. Please try again.");
      return;
    }
    if (!data.keyId) {
      onError("Payments aren't set up yet.");
      return;
    }
    if (!window.Razorpay) {
      onError("The payment window didn't load. Please try again.");
      return;
    }

    const rzp = new window.Razorpay({
      key: data.keyId,
      order_id: data.orderId,
      amount: data.amount,
      currency: data.currency,
      name: "Titiksha",
      description: "Titiksha membership",
      prefill: { name: prefill?.name, email: prefill?.email },
      theme: { color: "#9A3327" }, // oxblood seal
      handler: async (response: RazorpayHandlerResponse) => {
        try {
          const v = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          const vd = (await v.json()) as { verified?: boolean; error?: string };
          if (v.ok && vd.verified) onSuccess();
          else onError(vd.error ?? "We couldn't verify the payment.");
        } catch {
          onError("Payment verification failed. If you were charged, contact us.");
        }
      },
      modal: { ondismiss: () => onDismiss?.() },
    });

    rzp.on("payment.failed", (resp: RazorpayFailure) => {
      onError(resp.error?.description ?? "The payment didn't go through.");
    });

    rzp.open();
  } catch (err) {
    onError(err instanceof Error ? err.message : "Checkout failed to start.");
  }
}
