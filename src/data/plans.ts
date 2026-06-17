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
      "The mood selector & recovery paths",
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
      "Unlimited blogs, forever",
      "All six recovery paths",
      "Save blogs to return to",
      "Reading progress & streaks",
    ],
    cta: "Become a Member",
    featured: true,
  },
  {
    id: "premium",
    name: "Premium Member",
    price: "₹599",
    cadence: "per month",
    tagline: "A little more care, delivered each month.",
    features: [
      "Everything in Monthly",
      "A monthly curated reading list",
      "Audio essays — read to you (coming soon)",
      "A small physical gift each month (coming soon)",
    ],
    cta: "Become a Premium Member",
  },
];

export const planById = Object.fromEntries(
  plans.map((p) => [p.id, p]),
) as Record<Plan["id"], Plan>;
