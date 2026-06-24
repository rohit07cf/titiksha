import { Buffer } from "node:buffer";
import { createHmac, timingSafeEqual } from "node:crypto";

// Razorpay integration, server-side. We talk to the REST API directly (no SDK
// dependency) and verify payment signatures with node:crypto. The secret key
// never leaves the server; only the public key id is ever sent to the browser.

const API_BASE = "https://api.razorpay.com/v1";

/** Thrown when a payment can't be started/verified — surfaced gently. */
export class PaymentError extends Error {
  constructor(
    message: string,
    readonly status: number,
    /** A calm, reader-facing line (no internal detail). */
    readonly userMessage: string,
  ) {
    super(message);
    this.name = "PaymentError";
  }
}

function creds() {
  return {
    keyId: process.env.RAZORPAY_KEY_ID?.trim(),
    keySecret: process.env.RAZORPAY_KEY_SECRET?.trim(),
  };
}

/** The public key id, safe to expose to the browser (used by Checkout). */
export function publicKeyId(): string | null {
  return creds().keyId ?? null;
}

export interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
}

/** Create a Razorpay order for a fixed, server-decided amount (in paise). */
export async function createOrder(
  amountPaise: number,
  receipt: string,
): Promise<RazorpayOrder> {
  const { keyId, keySecret } = creds();
  if (!keyId || !keySecret) {
    throw new PaymentError(
      "RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET not set",
      503,
      "Payments aren't set up yet.",
    );
  }

  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/orders`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt,
        payment_capture: 1,
      }),
    });
  } catch {
    throw new PaymentError(
      "Network error reaching Razorpay",
      502,
      "We couldn't reach the payment service just now.",
    );
  }

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    if (res.status === 401) {
      throw new PaymentError(
        `Razorpay auth failed: ${detail}`,
        502,
        "Payments aren't configured correctly yet.",
      );
    }
    throw new PaymentError(
      `Razorpay order failed ${res.status}: ${detail}`,
      502,
      "We couldn't start the payment. Please try again.",
    );
  }

  const order = (await res.json()) as RazorpayOrder;
  return { id: order.id, amount: order.amount, currency: order.currency };
}

/**
 * Verify a completed payment. Razorpay signs `${order_id}|${payment_id}` with
 * the key secret; we recompute it and compare in constant time. A valid match
 * means the payment is authentic and was not tampered with.
 */
export function verifySignature(
  orderId: string,
  paymentId: string,
  signature: string,
): boolean {
  const { keySecret } = creds();
  if (!keySecret) return false;

  const expected = createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
