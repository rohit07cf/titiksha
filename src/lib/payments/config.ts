import type { PlanId } from "@/lib/types";

// Authoritative, server-side plan prices in paise. The amount charged is always
// decided here — never taken from the client — so a tampered request can't
// change the price. Keep in step with the display prices in src/data/plans.ts.
// Only the currently-sold tiers are purchasable. Monthly and Lifetime are
// retired — omitting them here makes any order request for them fail validation.
export const PLAN_AMOUNTS_PAISE: Partial<Record<PlanId, number>> = {
  unlock: 9900, // ₹99 — one-time unlock of the current library
  annual: 199900, // ₹1,999
};
