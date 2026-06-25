import type { PlanId } from "@/lib/types";

// Authoritative, server-side plan prices in paise. The amount charged is always
// decided here — never taken from the client — so a tampered request can't
// change the price. Keep in step with the display prices in src/data/plans.ts.
export const PLAN_AMOUNTS_PAISE: Partial<Record<PlanId, number>> = {
  monthly: 29900, // ₹299
  annual: 199900, // ₹1,999
  lifetime: 499900, // ₹4,999
};
