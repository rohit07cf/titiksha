import type { Blog, Category, CategorySlug } from "@/lib/types";

/**
 * The Reflection Bar's retrieval layer.
 *
 * Right now this is a deterministic, fully offline matcher: a hand-tuned map of
 * emotional phrase-signals onto recovery paths, plus light literal word overlap
 * against each piece. It is intentionally small and legible so the *feel* of the
 * two-tier result (an immediate balm + another lens) can be tuned by hand.
 *
 * TODO(backend swap): once the API exists, replace the BODY of
 * `reflectionSearch` with a vector query:
 *
 *     const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/library/reflect`, {
 *       method: "POST",
 *       headers: { "content-type": "application/json" },
 *       body: JSON.stringify({ query }),
 *     });
 *     // server embeds `query`, runs cosine similarity over per-article
 *     // embeddings, returns { cat, balm, lens }
 *     return { ...(await res.json()), matched: true };
 *
 * The component and the two-tier UI stay identical — only this function changes.
 * Keep the deterministic version below as the offline / no-key fallback, gated
 * on `process.env.NEXT_PUBLIC_API_URL`. For real semantic search the articles
 * also need embeddings + light metadata (emotional_state, tone, intensity,
 * stage) — see the summary for the content/DB work this implies.
 */

/** The gentle "another lens" note shown per recovery path. */
export const reflectionLenses: Record<CategorySlug, string> = {
  resilience:
    "When the ground feels unsteady, resilience isn't about gripping harder — it's the slow, stubborn art of standing back up. You might find your footing here.",
  neuroscience:
    "Sometimes the kindest thing is to understand what your mind is actually doing. This path explains the ache gently, without jargon — so it stops feeling like a flaw.",
  "underdog-stories":
    "Being counted out is not the end of the story. These are quiet accounts of people the world wrote off too soon — and what they did with the page that was left.",
  motivation:
    "Not hype, and not a push. Just a hand on your back for the days when beginning feels heavier than it should.",
  inspiration:
    "On the days you forget how far you've come, these letters remember it for you. A different way back to yourself.",
  reading:
    "When words are too much to make, it can help to borrow someone else's. This is the slow, reliable comfort of reading as a way home.",
  "ancient-wisdom":
    "The overwhelmed modern mind is not a new thing. Old teachings have sat with this exact weight before — and left directions.",
};

/** Multi-word phrases score higher than single words. */
interface PhraseSignal {
  terms: string[];
  cat: CategorySlug;
  weight: number;
}

// Hand-tuned emotional phrase-signals. Multi-word phrases are more specific and
// carry more weight than the single-word fallbacks beneath them.
const PHRASE_SIGNALS: PhraseSignal[] = [
  // — Rejection / being turned down → underdog stories —
  { terms: ["rejected"], cat: "underdog-stories", weight: 5 },
  { terms: ["rejection"], cat: "underdog-stories", weight: 5 },
  { terms: ["turned", "down"], cat: "underdog-stories", weight: 6 },
  { terms: ["got", "the", "no"], cat: "underdog-stories", weight: 5 },
  { terms: ["didn't", "get", "it"], cat: "underdog-stories", weight: 5 },
  { terms: ["passed", "over"], cat: "underdog-stories", weight: 5 },
  { terms: ["counted", "out"], cat: "underdog-stories", weight: 6 },
  { terms: ["not", "good", "enough"], cat: "underdog-stories", weight: 6 },
  { terms: ["failed"], cat: "underdog-stories", weight: 3 },
  { terms: ["failure"], cat: "underdog-stories", weight: 3 },

  // — Exhaustion / burnout → neuroscience —
  { terms: ["burned", "out"], cat: "neuroscience", weight: 6 },
  { terms: ["burnt", "out"], cat: "neuroscience", weight: 6 },
  { terms: ["burnout"], cat: "neuroscience", weight: 6 },
  { terms: ["exhausted"], cat: "neuroscience", weight: 4 },
  { terms: ["so", "tired"], cat: "neuroscience", weight: 4 },
  { terms: ["drained"], cat: "neuroscience", weight: 4 },
  { terms: ["overwhelmed"], cat: "neuroscience", weight: 4 },
  { terms: ["can't", "focus"], cat: "neuroscience", weight: 4 },
  { terms: ["my", "brain"], cat: "neuroscience", weight: 3 },
  { terms: ["anxious"], cat: "neuroscience", weight: 3 },
  { terms: ["anxiety"], cat: "neuroscience", weight: 3 },

  // — Lost / stuck → resilience —
  { terms: ["lost"], cat: "resilience", weight: 5 },
  { terms: ["stuck"], cat: "resilience", weight: 5 },
  { terms: ["directionless"], cat: "resilience", weight: 5 },
  { terms: ["don't", "know", "what"], cat: "resilience", weight: 4 },
  { terms: ["fell", "apart"], cat: "resilience", weight: 5 },
  { terms: ["falling", "apart"], cat: "resilience", weight: 5 },
  { terms: ["can't", "get", "up"], cat: "resilience", weight: 5 },
  { terms: ["broken"], cat: "resilience", weight: 3 },
  { terms: ["recover"], cat: "resilience", weight: 4 },
  { terms: ["bounce", "back"], cat: "resilience", weight: 5 },

  // — Falling behind / comparison → inspiration —
  { terms: ["falling", "behind"], cat: "inspiration", weight: 6 },
  { terms: ["behind", "everyone"], cat: "inspiration", weight: 5 },
  { terms: ["everyone", "else"], cat: "inspiration", weight: 4 },
  { terms: ["not", "far", "enough"], cat: "inspiration", weight: 5 },
  { terms: ["wasted"], cat: "inspiration", weight: 3 },
  { terms: ["forgotten", "how", "far"], cat: "inspiration", weight: 5 },
  { terms: ["hopeless"], cat: "inspiration", weight: 4 },
  { terms: ["lost", "hope"], cat: "inspiration", weight: 5 },

  // — Starting over → motivation —
  { terms: ["starting", "over"], cat: "motivation", weight: 6 },
  { terms: ["start", "over"], cat: "motivation", weight: 6 },
  { terms: ["start", "again"], cat: "motivation", weight: 6 },
  { terms: ["starting", "again"], cat: "motivation", weight: 6 },
  { terms: ["begin", "again"], cat: "motivation", weight: 6 },
  { terms: ["from", "scratch"], cat: "motivation", weight: 5 },
  { terms: ["can't", "begin"], cat: "motivation", weight: 4 },
  { terms: ["no", "motivation"], cat: "motivation", weight: 5 },
  { terms: ["procrastinating"], cat: "motivation", weight: 4 },

  // — Reading / quiet comfort → reading —
  { terms: ["want", "to", "read"], cat: "reading", weight: 4 },
  { terms: ["a", "book"], cat: "reading", weight: 3 },
  { terms: ["escape"], cat: "reading", weight: 3 },
  { terms: ["quiet"], cat: "reading", weight: 2 },

  // — Meaning / overwhelm → ancient wisdom —
  { terms: ["what's", "the", "point"], cat: "ancient-wisdom", weight: 5 },
  { terms: ["meaning"], cat: "ancient-wisdom", weight: 3 },
  { terms: ["meaningless"], cat: "ancient-wisdom", weight: 4 },
  { terms: ["letting", "go"], cat: "ancient-wisdom", weight: 4 },
  { terms: ["let", "go"], cat: "ancient-wisdom", weight: 3 },
  { terms: ["control"], cat: "ancient-wisdom", weight: 2 },
  { terms: ["calm"], cat: "ancient-wisdom", weight: 2 },
];

// Tiny stopword set so literal overlap rewards meaningful words, not "the".
const STOPWORDS = new Set([
  "the", "a", "an", "and", "or", "but", "of", "to", "in", "on", "at", "for",
  "with", "is", "am", "are", "was", "were", "be", "been", "i", "im", "my", "me",
  "you", "it", "its", "this", "that", "so", "just", "really", "very", "feel",
  "feeling", "felt", "like", "about", "from", "as", "have", "has", "had",
]);

/** Lowercase, strip punctuation, collapse whitespace, pad with spaces. */
function normalize(text: string): string {
  const cleaned = text
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return ` ${cleaned} `;
}

export interface ReflectionResult {
  cat: CategorySlug | null;
  /** The immediate balm — up to 2 specific readings. */
  balm: Blog[];
  /** Another lens — up to 3 more from the chosen path, excluding the balm. */
  lens: Blog[];
  /** True only when a real signal hit AND we found at least one balm read. */
  matched: boolean;
}

/**
 * Map a raw, plainly-said thought to a recovery path and a two-tier result.
 *
 * Deterministic / offline. See the file header for the embeddings swap.
 */
export function reflectionSearch(
  query: string,
  blogs: Blog[],
  _categoryBySlug: Record<CategorySlug, Category>,
): ReflectionResult {
  const norm = normalize(query);
  const empty: ReflectionResult = { cat: null, balm: [], lens: [], matched: false };

  if (norm.trim().length === 0) return empty;

  // 1) Accumulate per-category scores from phrase-signals. Multi-word phrases
  //    must match as a contiguous run; single words match anywhere.
  const catScores = new Map<CategorySlug, number>();
  let signalHit = false;

  for (const sig of PHRASE_SIGNALS) {
    const phrase = ` ${sig.terms.join(" ")} `;
    if (norm.includes(phrase)) {
      catScores.set(sig.cat, (catScores.get(sig.cat) ?? 0) + sig.weight);
      signalHit = true;
    }
  }

  // 2) Light per-blog literal overlap against title + excerpt + pullQuote.
  const queryWords = new Set(
    norm.split(" ").filter((w) => w.length > 2 && !STOPWORDS.has(w)),
  );

  const blogScores = new Map<string, number>();
  for (const blog of blogs) {
    const hay = normalize(`${blog.title} ${blog.excerpt} ${blog.pullQuote}`);
    let score = 0;
    for (const w of queryWords) {
      if (hay.includes(` ${w} `)) score += 1;
    }
    if (score > 0) {
      blogScores.set(blog.slug, score);
      // a literal hit also nudges that blog's category
      catScores.set(blog.category, (catScores.get(blog.category) ?? 0) + score * 0.5);
    }
  }

  // 3) Pick the top category.
  let cat: CategorySlug | null = null;
  let best = 0;
  for (const [c, s] of catScores) {
    if (s > best) {
      best = s;
      cat = c;
    }
  }

  if (!cat) return empty;

  // 4) Rank the chosen path's blogs by (literal overlap) then reading length.
  const inCat = blogs.filter((b) => b.category === cat);
  const ranked = [...inCat].sort((a, b) => {
    const sa = blogScores.get(a.slug) ?? 0;
    const sb = blogScores.get(b.slug) ?? 0;
    if (sb !== sa) return sb - sa;
    return a.readingMins - b.readingMins;
  });

  // balm = up to 2 reads with a literal score > 0; if none scored (signal-only
  // match), fall back to the path's gentlest two so we still offer something.
  const scored = ranked.filter((b) => (blogScores.get(b.slug) ?? 0) > 0);
  const balm = (scored.length > 0 ? scored : ranked).slice(0, 2);

  const balmSlugs = new Set(balm.map((b) => b.slug));
  const lens = ranked.filter((b) => !balmSlugs.has(b.slug)).slice(0, 3);

  const matched = signalHit && balm.length > 0;

  return { cat, balm, lens, matched };
}
