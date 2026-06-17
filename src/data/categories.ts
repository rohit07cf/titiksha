import type { Category } from "@/lib/types";

// The six recovery paths. Each is framed as a gentle direction to walk,
// not a topic to consume.
export const categories: Category[] = [
  {
    slug: "resilience",
    name: "Resilience",
    blurb: "For the slow, stubborn art of standing back up.",
    glyph: "🌱",
    accent: "forest",
  },
  {
    slug: "neuroscience",
    name: "Neuroscience",
    blurb: "Why your mind aches — explained kindly, without jargon.",
    glyph: "🧠",
    accent: "amber",
  },
  {
    slug: "underdog-stories",
    name: "Underdog Stories",
    blurb: "Quiet proof that being counted out is not the end.",
    glyph: "🕯️",
    accent: "clay",
  },
  {
    slug: "motivation",
    name: "Motivation",
    blurb: "Not hype — just a hand on your back when it's heavy.",
    glyph: "☀️",
    accent: "amber",
  },
  {
    slug: "inspiration",
    name: "Inspiration",
    blurb: "Letters for the days you forget how far you've come.",
    glyph: "✉️",
    accent: "clay",
  },
  {
    slug: "reading",
    name: "Reading",
    blurb: "On books as a quiet, reliable way home.",
    glyph: "📖",
    accent: "forest",
  },
];

export const categoryBySlug = Object.fromEntries(
  categories.map((c) => [c.slug, c]),
) as Record<Category["slug"], Category>;
