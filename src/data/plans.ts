import type { Plan } from "@/lib/types";

// Membership framed as continuing a journey, never as a transaction. Three
// gentle tiers: a free Reader to begin, a one-time Unlock as the easy front
// door, and an Annual membership for those who want every new piece too. The
// Unlock keeps today's library for good with no subscription; the membership
// also carries the pieces we publish later.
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
    id: "unlock",
    name: "Unlock",
    price: "₹99",
    cadence: "one time",
    badge: "Start here",
    access: "Yours for good",
    tagline: "Open the whole library as it stands — once, and for good.",
    features: [
      "The full library, open for good — every recovery path",
      "One payment, yours forever — no subscription, ever",
      "Listen Mode — every piece read aloud, at your pace",
      "The mood check-in & a personal shelf",
      "New pieces we publish later live in membership",
    ],
    cta: "Unlock the library",
    featured: true,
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
    tagline: "A full year in the sanctuary — and every new piece, as it lands.",
    features: [
      "The full library — every recovery path, all year",
      "Every new piece we publish, as it lands",
      "Listen Mode in both voices, on every chapter",
      "Guided recovery paths & the mood check-in",
      "Your personal shelf & quiet reading rhythm",
      "The Titiksha letter, gently in your inbox",
      "One-time payment — no auto-renewal",
    ],
    cta: "Get Annual",
  },
];

// No longer sold, but kept so a member who joined on an older tier still has a
// name, price, and cadence to show in their account. Not rendered on the
// pricing page and not purchasable (see PLAN_AMOUNTS_PAISE).
const legacyPlans: Plan[] = [
  {
    id: "monthly",
    name: "Monthly",
    price: "₹299",
    cadence: "per month",
    access: "1 month of access",
    tagline: "The whole library, open whenever you need it.",
    features: [
      "The full library — every recovery path, always open",
      "Listen Mode — chapters read aloud, highlighting as they're spoken",
      "Both reading voices, at your own unhurried pace",
      "A personal shelf for the words you'll return to",
    ],
    cta: "Get Monthly",
  },
  {
    id: "lifetime",
    name: "Lifetime",
    price: "₹4,999",
    cadence: "one time",
    access: "Forever access",
    tagline: "Pay once. The sanctuary stays open for good.",
    features: [
      "The full library, open forever",
      "Listen Mode in both voices, on every chapter",
      "Every future piece we write, included",
      "The Titiksha letter, in your inbox",
    ],
    cta: "Get Lifetime",
  },
];

export const planById = Object.fromEntries(
  [...plans, ...legacyPlans].map((p) => [p.id, p]),
) as Record<Plan["id"], Plan>;
