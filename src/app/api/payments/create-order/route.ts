import { NextResponse } from "next/server";
import { createOrder, publicKeyId, PaymentError } from "@/lib/payments/razorpay";
import { PLAN_AMOUNTS_PAISE } from "@/lib/payments/config";
import type { PlanId } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/payments/create-order  { plan: "monthly" }
 * Creates a Razorpay order for the plan's server-decided amount and returns the
 * details the browser needs to open Checkout (including the *public* key id).
 */
export async function POST(request: Request) {
  let plan: PlanId | undefined;
  try {
    const body = (await request.json()) as { plan?: PlanId };
    plan = body.plan;
  } catch {
    /* fall through to validation */
  }

  const amount = plan ? PLAN_AMOUNTS_PAISE[plan] : undefined;
  if (!plan || !amount) {
    return NextResponse.json({ error: "Unknown or unpriced plan." }, {
      status: 400,
    });
  }

  try {
    const receipt = `tk_${plan}_${Date.now()}`;
    const order = await createOrder(amount, receipt);
    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: publicKeyId(),
    });
  } catch (err) {
    if (err instanceof PaymentError) {
      return NextResponse.json({ error: err.userMessage }, {
        status: err.status,
      });
    }
    return NextResponse.json({ error: "Payments are unavailable right now." }, {
      status: 500,
    });
  }
}
