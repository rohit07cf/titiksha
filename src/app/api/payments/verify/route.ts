import { NextResponse } from "next/server";
import { verifySignature } from "@/lib/payments/razorpay";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/payments/verify
 *   { razorpay_order_id, razorpay_payment_id, razorpay_signature }
 * Confirms the payment is authentic by checking Razorpay's signature. Only on a
 * verified result should the caller grant membership.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }

  const orderId = body.razorpay_order_id;
  const paymentId = body.razorpay_payment_id;
  const signature = body.razorpay_signature;

  if (
    typeof orderId !== "string" ||
    typeof paymentId !== "string" ||
    typeof signature !== "string"
  ) {
    return NextResponse.json({ error: "Missing payment fields." }, {
      status: 400,
    });
  }

  const verified = verifySignature(orderId, paymentId, signature);
  if (!verified) {
    return NextResponse.json(
      { verified: false, error: "This payment could not be verified." },
      { status: 400 },
    );
  }

  return NextResponse.json({ verified: true });
}
