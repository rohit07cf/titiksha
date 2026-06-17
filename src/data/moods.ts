import type { Mood } from "@/lib/types";

// "How are you feeling today?" — we meet the feeling before we suggest anything.
export const moods: Mood[] = [
  {
    slug: "burned-out",
    label: "Burned out",
    whisper: "You've been carrying a lot. Set it down here for a while.",
    glyph: "🫖",
    suggests: "neuroscience",
  },
  {
    slug: "rejected",
    label: "Rejected",
    whisper: "A no can sting like the truth. It isn't.",
    glyph: "🍂",
    suggests: "underdog-stories",
  },
  {
    slug: "lost",
    label: "Lost",
    whisper: "Not all who wander have lost the way. Some are just resting.",
    glyph: "🌫️",
    suggests: "resilience",
  },
  {
    slug: "hopeful",
    label: "Hopeful",
    whisper: "Hold onto that. We'll help you keep it lit.",
    glyph: "🌤️",
    suggests: "inspiration",
  },
  {
    slug: "starting-again",
    label: "Starting Again",
    whisper: "Beginnings are brave. Welcome back.",
    glyph: "🌅",
    suggests: "motivation",
  },
];

export const moodBySlug = Object.fromEntries(
  moods.map((m) => [m.slug, m]),
) as Record<Mood["slug"], Mood>;
