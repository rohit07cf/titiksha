import type { FeedbackType, Payment, ReactionOption } from "@/lib/types";

// Reflective reactions for the end-of-article check-in. No public counts, no
// scores — just a private, changeable note of how a piece landed.
export const reactionOptions: ReactionOption[] = [
  { key: "seen", label: "Felt seen", accent: "amber" },
  { key: "lighter", label: "A little lighter", accent: "forest" },
  { key: "steadier", label: "Steadier", accent: "clay" },
  { key: "hopeful", label: "More hopeful", accent: "amber" },
  { key: "tender", label: "Tender", accent: "brown" },
  { key: "thinking", label: "Still thinking", accent: "forest" },
];

// What a "send a note" message is about — a note to the makers, not a ticket.
export const feedbackTypes: FeedbackType[] = [
  { key: "loved", label: "Something I loved" },
  { key: "idea", label: "An idea" },
  { key: "request", label: "A piece I'd like" },
  { key: "broke", label: "Something broke" },
  { key: "billing", label: "Billing" },
  { key: "other", label: "Other" },
];

// Gentle, non-interrogating reasons offered when someone cancels.
export const cancelReasons: string[] = [
  "It's a money thing right now",
  "I didn't read as much as I hoped",
  "I found what I needed",
  "I'd like more new pieces",
  "Just taking a break",
  "Something else",
];

// A small, plausible receipt history shown to paying members in the prototype.
// TODO(payments): Replace with real invoices from Stripe/Razorpay once wired.
export const mockPayments: Payment[] = [
  {
    id: "pay_3",
    amount: "₹299",
    currency: "INR",
    date: "01 Jun 2026",
    plan: "Monthly Member",
    status: "Paid",
    invoice: "#",
  },
  {
    id: "pay_2",
    amount: "₹299",
    currency: "INR",
    date: "01 May 2026",
    plan: "Monthly Member",
    status: "Paid",
    invoice: "#",
  },
  {
    id: "pay_1",
    amount: "₹299",
    currency: "INR",
    date: "01 Apr 2026",
    plan: "Monthly Member",
    status: "Paid",
    invoice: "#",
  },
];
