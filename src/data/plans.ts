import type { Plan } from "@/lib/types";

// Membership framed as continuing a journey, never as a transaction.
export const plans: Plan[] = [
  {
    id: "free",
    name: "Reader",
    price: "Free",
    cadence: "always",
    tagline: "Begin gently. Three full reads, on the house.",
    features: [
      "3 complete blogs to start with",
      "The mood check-in & all six recovery paths",
      "No account needed to begin",
    ],
    cta: "Start reading",
  },
  {
    id: "monthly",
    name: "Monthly Member",
    price: "₹299",
    cadence: "per month",
    tagline: "The whole library, open whenever you need it.",
    features: [
      "The full recovery library — every path, always open",
      "A personal shelf for the words you may need again",
      "Your quiet reading rhythm, kept gently — no streaks to protect",
      "A monthly recovery path, chosen for the season you're in",
      "Audio letters, for the nights reading feels like too much (coming soon)",
    ],
    cta: "Become a Member",
    featured: true,
  },
];

export const planById = Object.fromEntries(
  plans.map((p) => [p.id, p]),
) as Record<Plan["id"], Plan>;
