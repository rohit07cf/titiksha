import type { Blog } from "@/lib/types";

// ── Sentence tokenization & the canonical "chapter unit" model ───────────
//
// THE SYNC INVARIANT: both the server (which builds the script sent to
// ElevenLabs and maps its timestamps) and the client (which wraps the rendered
// text in <span data-sentence-id>) derive their sentence numbering from the
// SAME functions here. So sentence ids can never drift between the audio and
// the DOM, no matter how (im)perfect the splitter is.
//
// Note on inline markup: the current chapter content is plain-text paragraphs
// (string[]), so we split strings. If rich inline markup (<strong>, <code>,
// links) is introduced later, splitSentences stays the boundary detector — the
// rendering layer would walk text nodes and wrap ranges instead of strings.

// Keep in sync with BlogReader's FREE_PARAGRAPHS and tts/index.
const FREE_PARAGRAPHS = 2;

// Lowercased tokens whose trailing period must NOT end a sentence.
const ABBREVIATIONS = new Set([
  "e.g", "i.e", "etc", "vs", "viz", "cf", "al", "approx", "dept", "est",
  "mr", "mrs", "ms", "dr", "prof", "sr", "jr", "st", "rev", "gen", "sen",
  "no", "vol", "fig", "p", "pp", "ch", "ed", "eds", "min", "max",
  "a.m", "p.m", "u.s", "u.k", "ph.d", "b.c", "a.d", "inc", "ltd", "co",
]);

/** True if the candidate sentence-ending punctuation is a real boundary. */
function isBoundary(text: string, punctStart: number, afterWs: number): boolean {
  // End of text is always a boundary.
  if (afterWs >= text.length) return true;

  // The next sentence should start with a capital, a digit, or an opening
  // quote/bracket. A lowercase next character means we're mid-sentence (an
  // abbreviation or stylistic period).
  const next = text[afterWs];
  if (!/[A-Z0-9"'“‘([]/.test(next)) return false;

  // Look at the word immediately before the punctuation.
  const before = text.slice(0, punctStart);
  const word = (before.match(/(\S+)$/)?.[1] ?? "")
    .replace(/[.!?]+$/, "")
    .toLowerCase();

  // Known abbreviation (e.g., i.e., vs., Dr., Ph.D) — not a boundary.
  if (ABBREVIATIONS.has(word)) return false;

  // A single capital letter is an initial ("J." in "J. K. Rowling").
  const original = before.match(/(\S+)$/)?.[1] ?? "";
  if (/^[A-Z]$/.test(original.replace(/[.!?]+$/, ""))) return false;

  return true;
}

/**
 * Split text into sentence segments that TILE the input losslessly: each
 * segment carries its own trailing whitespace, so segments.join("") === text.
 * Robust to abbreviations (e.g., i.e., vs., Node.js), decimals (3.5), and
 * dotted identifiers (Node.js) — none of which end a sentence.
 */
export function splitSentences(text: string): string[] {
  if (!text) return [];
  const segs: string[] = [];
  let start = 0;

  // A candidate end is sentence punctuation, optional closing quotes/brackets,
  // then whitespace (or end of text). "3.5" / "Node.js" never match: the period
  // there is followed by a non-space, non-quote character.
  const re = /[.!?]+["'”’)\]]*(\s+|$)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    const punctStart = m.index;
    const afterWs = re.lastIndex;
    if (isBoundary(text, punctStart, afterWs)) {
      segs.push(text.slice(start, afterWs));
      start = afterWs;
    }
    if (re.lastIndex === punctStart) re.lastIndex++; // avoid zero-width loops
  }
  if (start < text.length) segs.push(text.slice(start));
  return segs.filter((s) => s.length > 0);
}

/** The paragraphs a given access scope is allowed to hear/read. */
export function chapterParagraphs(blog: Blog, scope: "free" | "full"): string[] {
  return scope === "full"
    ? blog.paragraphs
    : blog.paragraphs.slice(0, FREE_PARAGRAPHS);
}

export interface RenderedSentence {
  id: number;
  text: string;
}

/**
 * The sentences of each visible paragraph, with their GLOBAL sentence ids.
 * Id 0 is the title (rendered in the header, not part of the body), so body
 * sentence ids begin at 1. Used by the reader to wrap each sentence in a span.
 */
export function paragraphSentences(
  blog: Blog,
  scope: "free" | "full",
): RenderedSentence[][] {
  let id = 1; // 0 is the title
  return chapterParagraphs(blog, scope).map((para) =>
    splitSentences(para).map((text) => ({ id: id++, text })),
  );
}

/**
 * Build the exact script sent to ElevenLabs AND the character range each
 * sentence id occupies within it. The script and the ranges are produced
 * together so the timestamp mapper can translate ElevenLabs' character times
 * straight into per-sentence times.
 */
export function buildScriptWithRanges(blog: Blog, scope: "free" | "full"): {
  script: string;
  ranges: { id: number; start: number; end: number }[];
} {
  const ranges: { id: number; start: number; end: number }[] = [];
  let script = "";
  let id = 0;

  const push = (text: string) => {
    const start = script.length;
    script += text;
    ranges.push({ id, start, end: script.length });
    id++;
  };

  // Title is spoken first (id 0), then each paragraph after a spoken pause.
  push(blog.title);
  for (const para of chapterParagraphs(blog, scope)) {
    script += "\n\n"; // paragraph break — a natural pause, not part of any unit
    for (const seg of splitSentences(para)) push(seg);
  }

  return { script, ranges };
}
