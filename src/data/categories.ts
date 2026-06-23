import type { Category } from "@/lib/types";

// The six recovery paths. Each is framed as a gentle direction to walk,
// not a topic to consume.
export const categories: Category[] = [
  {
    slug: "resilience",
    name: "Resilience",
    blurb: "For the slow, stubborn art of standing back up.",
    num: "01",
    accent: "forest",
  },
  {
    slug: "neuroscience",
    name: "Neuroscience",
    blurb: "Why your mind aches — explained kindly, without jargon.",
    num: "02",
    accent: "amber",
  },
  {
    slug: "underdog-stories",
    name: "Underdog Stories",
    blurb: "Quiet proof that being counted out is not the end.",
    num: "03",
    accent: "clay",
  },
  {
    slug: "motivation",
    name: "Motivation",
    blurb: "Not hype — just a hand on your back when it's heavy.",
    num: "04",
    accent: "amber",
  },
  {
    slug: "inspiration",
    name: "Inspiration",
    blurb: "Letters for the days you forget how far you've come.",
    num: "05",
    accent: "clay",
  },
  {
    slug: "reading",
    name: "Reading",
    blurb: "On books as a quiet, reliable way home.",
    num: "06",
    accent: "forest",
  },
  {
    slug: "ancient-wisdom",
    name: "Ancient Wisdom",
    blurb: "Old teachings for the modern, overwhelmed mind.",
    num: "07",
    accent: "brown",
  },
];

export const categoryBySlug = Object.fromEntries(
  categories.map((c) => [c.slug, c]),
) as Record<Category["slug"], Category>;

// A small accent dot, colored by the category's accent token.
export const accentDot: Record<Category["accent"], string> = {
  amber: "bg-amber",
  forest: "bg-forest",
  clay: "bg-clay",
  brown: "bg-brown-faint",
};
