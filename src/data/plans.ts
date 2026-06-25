import type { Plan } from "@/lib/types";

// Membership framed as continuing a journey, never as a transaction. Four
// gentle tiers: a free Reader to begin, then Monthly, Annual, and a one-time
// Lifetime. Every paid plan opens the whole sanctuary; longer commitments
// simply cost less and add a few quiet comforts.
export const plans: Plan[] = [
  {
    id: "free",
    name: "Reader",
    price: "Free",
    cadence: "always",
    access: "Always free",
    tagline: "Begin gently. Three full reads, on the house.",
    features: [
      "3 complete reads to begin — no account needed",
      "The mood check-in & every recovery path",
      "Save a piece or two to return to",
      "A taste of Listen Mode on your free reads",
    ],
    cta: "Start reading",
  },
  {
    id: "monthly",
    name: "Monthly",
    price: "₹299",
    cadence: "per month",
    access: "1 month of access",
    tagline: "The whole library, open whenever you need it.",
    features: [
      "The full library — every recovery path, always open",
      "Guided recovery paths for the season you're in",
      "Listen Mode — chapters read aloud, highlighting as they're spoken",
      "Both reading voices, at your own unhurried pace",
      "A personal shelf for the words you'll return to",
      "New letters, stories & science added regularly",
      "One-time payment — no auto-renewal",
    ],
    cta: "Get Monthly",
  },
  {
    id: "annual",
    name: "Annual",
    price: "₹1,999",
    cadence: "per year",
    originalPrice: "₹3,588",
    discount: "44% off",
    badge: "Most chosen",
    access: "1 year of access",
    tagline:
      "A full year in the sanctuary — for less than five months of monthly.",
    features: [
      "Everything in Monthly",
      "The full library — every recovery path, all year",
      "Listen Mode in both voices, on every chapter",
      "Guided recovery paths & the mood check-in",
      "Your personal shelf & quiet reading rhythm",
      "The Titiksha letter, gently in your inbox",
      "Save ₹1,589 over paying monthly",
      "One-time payment — no auto-renewal",
    ],
    cta: "Get Annual",
    featured: true,
  },
  {
    id: "lifetime",
    name: "Lifetime",
    price: "₹4,999",
    cadence: "one time",
    originalPrice: "₹7,499",
    discount: "33% off",
    badge: "Best value",
    access: "Forever access",
    tagline: "Pay once. The sanctuary stays open for good.",
    features: [
      "Everything in Annual — for good",
      "The full library, open forever",
      "Listen Mode in both voices, on every chapter",
      "The Titiksha letter, in your inbox",
      "Every future piece we write, included",
      "Your shelf & reading rhythm, kept for life",
      "Highest-priority support",
      "One payment — and never again",
    ],
    cta: "Get Lifetime",
  },
];

export const planById = Object.fromEntries(
  plans.map((p) => [p.id, p]),
) as Record<Plan["id"], Plan>;
