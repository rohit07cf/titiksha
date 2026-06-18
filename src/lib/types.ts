// Shared shapes for Titiksha's content and reader state.

export type CategorySlug =
  | "resilience"
  | "neuroscience"
  | "underdog-stories"
  | "motivation"
  | "inspiration"
  | "reading";

export type MoodSlug =
  | "burned-out"
  | "rejected"
  | "lost"
  | "hopeful"
  | "starting-again";

export type PlanId = "free" | "monthly" | "premium";

export type Accent = "amber" | "forest" | "clay" | "brown";

export interface Category {
  slug: CategorySlug;
  name: string;
  /** A warm one-line blurb shown on the recovery-path cards. */
  blurb: string;
  /** Printer's numeral for the letterpress index, "01"–"06". */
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
  author: string;
  /** Approx. reading time in minutes. */
  readingMins: number;
  /** A short, gentle invitation shown on cards and at the top of the piece. */
  excerpt: string;
  /** Ordered paragraphs. The first two render free for everyone. */
  paragraphs: string[];
  /** A single line that lingers — pulled out as a soft epigraph. */
  pullQuote: string;
}

export interface Mood {
  slug: MoodSlug;
  label: string;
  /** A tender sentence acknowledging the feeling. */
  whisper: string;
  /** Where we gently point this mood. */
  suggests: CategorySlug;
}

export interface Plan {
  id: PlanId;
  name: string;
  price: string;
  cadence: string;
  /** A warm framing line, not a sales pitch. */
  tagline: string;
  features: string[];
  cta: string;
  featured?: boolean;
}

export interface User {
  name: string;
  email: string;
  plan: PlanId;
}
