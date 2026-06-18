import type { Mood } from "@/lib/types";

// "How are you feeling today?" — we meet the feeling before we suggest anything.
export const moods: Mood[] = [
  {
    slug: "burned-out",
    label: "Burned out",
    whisper: "You've been carrying a lot. Set it down here for a while.",
    suggests: "neuroscience",
    science:
      "Burnout isn't weakness — it's a nervous system that's been on alert too long. Start by understanding what's happening inside.",
    steps: [
      { title: "Understand what's happening" },
      { title: "See why rest isn't failure" },
      { title: "Find your way back slowly" },
    ],
  },
  {
    slug: "rejected",
    label: "Rejected",
    whisper: "A no can sting like the truth. It isn't.",
    suggests: "underdog-stories",
    science:
      "Rejection lights up the same brain regions as physical pain. The ache is real — which is exactly why it isn't a verdict on your worth.",
    steps: [
      { title: "See it isn't a verdict" },
      { title: "Understand the sting" },
      { title: "Rebuild your footing" },
    ],
  },
  {
    slug: "lost",
    label: "Lost",
    whisper: "Not all who wander have lost the way. Some are just resting.",
    suggests: "resilience",
    science:
      "Feeling directionless isn't failure. It's often the pause before a turn your mind hasn't found the words for yet.",
    steps: [
      { title: "Name where you are" },
      { title: "Steady yourself" },
      { title: "Take one small step" },
    ],
  },
  {
    slug: "hopeful",
    label: "Hopeful",
    whisper: "Hold onto that. We'll help you keep it lit.",
    suggests: "inspiration",
    science:
      "Hope isn't naïve. It's your brain rehearsing a future worth walking toward — and that rehearsal is what makes the walking possible.",
    steps: [
      { title: "Remember how far you've come" },
      { title: "Keep it lit" },
      { title: "Carry it forward" },
    ],
  },
  {
    slug: "starting-again",
    label: "Starting Again",
    whisper: "Beginnings are brave. Welcome back.",
    suggests: "motivation",
    science:
      "Beginning again is harder than beginning. Your mind remembers the last fall — that caution is wisdom, not weakness.",
    steps: [
      { title: "Take the first step" },
      { title: "Lower the bar, kindly" },
      { title: "Begin, small" },
    ],
  },
];

export const moodBySlug = Object.fromEntries(
  moods.map((m) => [m.slug, m]),
) as Record<Mood["slug"], Mood>;
