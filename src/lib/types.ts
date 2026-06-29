// Shared shapes for Titiksha's content and reader state.

export type CategorySlug =
  | "resilience"
  | "neuroscience"
  | "underdog-stories"
  | "motivation"
  | "inspiration"
  | "reading"
  | "ancient-wisdom";

export type MoodSlug =
  | "burned-out"
  | "rejected"
  | "lost"
  | "hopeful"
  | "starting-again";

export type PlanId = "free" | "unlock" | "monthly" | "annual" | "lifetime";

export type Accent = "amber" | "forest" | "clay" | "brown";

export interface Category {
  slug: CategorySlug;
  name: string;
  /** A warm one-line blurb shown on the recovery-path cards. */
  blurb: string;
  /** Printer's numeral for the letterpress index, "01"–"07". */
  num: string;
  /** A small emoji glyph — kept for data compatibility, no longer rendered. */
  glyph?: string;
  /** Accent color token name used for the small accent dot, e.g. "forest". */
  accent: Accent;
}

export interface Blog {
  slug: string;
  title: string;
  category: CategorySlug;
  /** Mood tags this piece tends to meet the reader in. */
  moods: MoodSlug[];
  /** Approx. reading time in minutes. */
  readingMins: number;
  /** A short, gentle invitation shown on cards and at the top of the piece. */
  excerpt: string;
  /** Ordered paragraphs. The first two render free for everyone. */
  paragraphs: string[];
  /** A single line that lingers — pulled out as a soft epigraph. */
  pullQuote: string;
  /** If this piece belongs to a series, its name and place within it. */
  series?: BlogSeries;
  /**
   * The reader's shift in state of mind — what they carry in (`before`) versus
   * the calmer clarity they leave with (`after`). Surfaced as the "why read
   * this" page-curl reveal on Library cards. Optional; cards without it render
   * no dog-ear.
   */
  transformation?: { before: string; after: string };
}

/** A multi-part series a blog can belong to, e.g. "The Upanishads for Modern Life". */
export interface BlogSeries {
  name: string;
  /** This piece's position in the series (1-based). */
  part: number;
  /** Total planned parts in the series. */
  total: number;
}

/** One leg of a mood's guided recovery path — a framing paired with a real read. */
export interface MoodStep {
  /** An outcome-framing for this leg, e.g. "Understand what's happening". */
  title: string;
}

export interface Mood {
  slug: MoodSlug;
  label: string;
  /** A tender sentence acknowledging the feeling. */
  whisper: string;
  /** Where we gently point this mood. */
  suggests: CategorySlug;
  /** An emotionally precise, kind explanation of why this feeling works as it does. */
  science: string;
  /** A small arc — three framings, zipped onto the first reads of the suggested path. */
  steps: MoodStep[];
}

export interface Plan {
  id: PlanId;
  name: string;
  price: string;
  cadence: string;
  /** A struck-through "before" price, when the plan is discounted. */
  originalPrice?: string;
  /** A small discount flag, e.g. "44% off". */
  discount?: string;
  /** A corner ribbon, e.g. "Most chosen" / "Best value". */
  badge?: string;
  /** The access term, shown beside the name, e.g. "Forever access". */
  access?: string;
  /** A warm framing line, not a sales pitch. */
  tagline: string;
  features: string[];
  cta: string;
  featured?: boolean;
}

export type AuthProvider = "email" | "google";
export type MembershipStatus = "active" | "cancelled";

export interface User {
  name: string;
  email: string;
  plan: PlanId;
  /** How they signed in — shapes the profile label. */
  provider?: AuthProvider;
  /** Whether a paid membership is active or set to lapse at period end. */
  membershipStatus?: MembershipStatus;
  /** epoch ms when the paid membership began — used for billing-period math. */
  memberSince?: number;
}

/** A way a finished read can leave you feeling — a quiet, private check-in. */
export interface ReactionOption {
  key: string;
  label: string;
  accent: Accent;
}

/** A category for the "send a note" feedback form. */
export interface FeedbackType {
  key: string;
  label: string;
}

/** A line on the payments/receipts ledger. */
export interface Payment {
  id: string;
  amount: string;
  currency: string;
  date: string;
  plan: string;
  status: "Paid" | "Failed" | "Refunded";
  /** A receipt link, when one exists. */
  invoice?: string;
}
