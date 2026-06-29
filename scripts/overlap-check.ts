/**
 * Titiksha Editorial Constitution — mechanical enforcement (Rule 5).
 *
 *   npm run curriculum:report
 *       Prints branch coverage, the metaphor ledger (Rule 3), declared
 *       overlaps (Rule 2), and drift between blogs.ts and curriculum.ts.
 *
 *   npm run curriculum:check -- \
 *       --concept "predictive processing" \
 *       --transformation "the mind predicts to survive, so an open question can't rest" \
 *       --metaphors "prediction-machine,gap" \
 *       --justification "the only article on why the mind can't rest on an open question"
 *       Scores a NEW brief against every existing reading and gives a verdict,
 *       then asks the existence gate: what does this teach that nothing else does?
 *       Add --file brief.json to read { primaryConcept, readerTransformation,
 *       metaphors } from a file instead.
 *
 * The similarity score is a deterministic LEXICAL proxy for the constitution's
 * "does the reader leave with a different understanding?" — it is a guardrail,
 * not an oracle. Anything it flags deserves a human read; anything it clears at
 * a high-but-sub-threshold score still deserves a glance.
 */
import { readFileSync } from "node:fs";
import {
  curriculum,
  CURRICULUM_VERSION,
  BRANCH_TARGETS,
  type CurriculumEntry,
  type Branch,
} from "../src/data/curriculum";
import { blogs } from "../src/data/blogs";

const THRESHOLD = 20; // Rule 5: overlap > 20% → don't write it.

// Multidimensional weights (Rule 2 made precise). Two readings can share a
// topic yet teach different mechanisms and transformations — score each
// dimension separately so the system doesn't conflate them. Weights are
// renormalized over the dimensions actually present on both sides, so a missing
// mechanism/keywords field doesn't silently deflate the score.
const WEIGHTS = {
  concept: 0.35,
  transformation: 0.3,
  mechanism: 0.2,
  metaphor: 0.1,
  keywords: 0.05,
};

const STOPWORDS = new Set(
  ("a an the and or but of to in on at for with without from by as is are was were be been being " +
    "it its this that these those you your yours we our us i my me they them their he she his her " +
    "not no nor so than then too very can could will would should may might must do does did done " +
    "have has had having what which who whom when where why how all any both each few more most " +
    "other some such only own same other into out up down over under again further once here there " +
    "about against between through during before after above below they're you're it's into onto " +
    "one two three because while still just like even much many own off per via")
    .split(" "),
);

function tokens(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, " ")
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w.replace(/(ing|ed|ly|s)$/, "")) // crude stem
      .filter((w) => w.length > 2 && !STOPWORDS.has(w)),
  );
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  const union = a.size + b.size - inter;
  return union === 0 ? 0 : inter / union;
}

interface Candidate {
  primaryConcept: string;
  mechanism?: string;
  readerTransformation: string;
  metaphors: string[];
  keywords?: string[];
}

function tagJaccard(a?: string[], b?: string[]): number {
  return jaccard(new Set((a ?? []).map((s) => s.toLowerCase())), new Set((b ?? []).map((s) => s.toLowerCase())));
}

/**
 * Multidimensional lexical similarity 0–100. Each dimension scores
 * independently; weights are renormalized over the dimensions present on both
 * sides (so missing optional fields neither help nor hurt).
 */
function score(cand: Candidate, e: CurriculumEntry): number {
  const dims: { w: number; sim: number; present: boolean }[] = [
    { w: WEIGHTS.concept, sim: jaccard(tokens(cand.primaryConcept), tokens(e.primaryConcept)), present: !!(cand.primaryConcept && e.primaryConcept) },
    { w: WEIGHTS.transformation, sim: jaccard(tokens(cand.readerTransformation), tokens(e.readerTransformation)), present: !!(cand.readerTransformation && e.readerTransformation) },
    { w: WEIGHTS.mechanism, sim: jaccard(tokens(cand.mechanism ?? ""), tokens(e.mechanism ?? "")), present: !!(cand.mechanism && e.mechanism) },
    { w: WEIGHTS.metaphor, sim: tagJaccard(cand.metaphors, e.metaphors), present: (cand.metaphors?.length ?? 0) > 0 && (e.metaphors?.length ?? 0) > 0 },
    { w: WEIGHTS.keywords, sim: tagJaccard(cand.keywords, e.keywords), present: (cand.keywords?.length ?? 0) > 0 && (e.keywords?.length ?? 0) > 0 },
  ];
  const active = dims.filter((d) => d.present);
  const wsum = active.reduce((s, d) => s + d.w, 0);
  if (wsum === 0) return 0;
  return Math.round((active.reduce((s, d) => s + d.w * d.sim, 0) / wsum) * 100);
}

function parseArgs(argv: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith("--")) {
      const key = argv[i].slice(2);
      const val = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : "true";
      out[key] = val;
    }
  }
  return out;
}

function bar(n: number, target: number, width = 10): string {
  const filled = Math.min(width, Math.round((n / target) * width));
  return "█".repeat(filled) + "░".repeat(width - filled);
}

function runReport(): void {
  console.log(`\nTitiksha curriculum ${CURRICULUM_VERSION} — ${curriculum.length} readings\n${"=".repeat(48)}`);

  // 1) Drift between blogs.ts and curriculum.ts
  const blogSlugs = new Set(blogs.map((b) => b.slug));
  const curSlugs = new Set(curriculum.map((e) => e.slug));
  const missing = [...blogSlugs].filter((s) => !curSlugs.has(s));
  const orphan = [...curSlugs].filter((s) => !blogSlugs.has(s));
  console.log("\n## Drift check");
  console.log(missing.length ? `  ⚠ blogs without a curriculum entry:\n    - ${missing.join("\n    - ")}` : "  ✓ every blog has a curriculum entry");
  console.log(orphan.length ? `  ⚠ curriculum entries with no blog:\n    - ${orphan.join("\n    - ")}` : "  ✓ every curriculum entry maps to a blog");

  // 2) Branch coverage
  const byBranch = new Map<Branch, string[]>();
  for (const e of curriculum) (byBranch.get(e.branch) ?? byBranch.set(e.branch, []).get(e.branch)!).push(e.slug);
  console.log("\n## Branch coverage — map of the mind (vs v1 targets)");
  const MIND: Branch[] = ["Memory", "Attention", "Prediction", "Emotion", "Identity", "Decision", "Social", "Meaning", "Awareness", "Learning"];
  for (const b of MIND) {
    const n = byBranch.get(b)?.length ?? 0;
    const target = BRANCH_TARGETS[b] ?? 8;
    const flag = n < target ? `  ← +${target - n} to target` : n > target ? "  ← over target" : "  ✓";
    console.log(`  ${b.padEnd(11)} ${bar(n, target)} ${String(n).padStart(2)}/${target}${flag}`);
  }
  console.log("  ── supporting genres ──");
  for (const [b, slugs] of byBranch) if (!MIND.includes(b)) console.log(`  ${b.padEnd(11)} ${String(slugs.length).padStart(2)}`);

  // 2b) Learning paths — leveled concepts within a branch (the curriculum)
  console.log("\n## Learning paths — leveled concepts (Phase 5 foundation)");
  const leveled = curriculum.filter((e) => e.level != null);
  if (!leveled.length) console.log("  (no levels assigned yet)");
  const pathBranches = [...new Set(leveled.map((e) => e.branch))];
  for (const b of pathBranches) {
    const steps = leveled.filter((e) => e.branch === b).sort((a, x) => a.level! - x.level!);
    console.log(`  ${b}:`);
    for (const s of steps) console.log(`    L${s.level}  [${(s.difficulty ?? "?").padEnd(12)}] ${s.slug}`);
  }
  const withAha = curriculum.filter((e) => e.aha).length;
  const withPromise = curriculum.filter((e) => e.promise).length;
  console.log(`\n  aha sentences stored: ${withAha}/${curriculum.length}   promises stored: ${withPromise}/${curriculum.length}   (Phase 3B backfill target: all)`);

  // 3) Metaphor ledger (Rule 3) — any metaphor used by >1 reading
  const metaUse = new Map<string, string[]>();
  for (const e of curriculum) for (const m of e.metaphors) (metaUse.get(m) ?? metaUse.set(m, []).get(m)!).push(e.slug);
  const repeated = [...metaUse.entries()].filter(([, v]) => v.length > 1).sort((a, b) => b[1].length - a[1].length);
  console.log("\n## Metaphor ledger — Rule 3 (metaphors used by >1 reading)");
  if (!repeated.length) console.log("  ✓ no repeated metaphor tags");
  for (const [m, slugs] of repeated) {
    const sev = slugs.length >= 4 ? "🔴" : slugs.length === 3 ? "🟠" : "🟡";
    console.log(`  ${sev} ${m.padEnd(22)} ×${slugs.length}  (${slugs.join(", ")})`);
  }

  // 4) Declared overlaps (Rule 2)
  console.log("\n## Declared overlaps — Rule 2 (score ≥ threshold of " + THRESHOLD + ")");
  const pairs: string[] = [];
  for (const e of curriculum) for (const o of e.overlapsWith ?? []) if (o.score >= THRESHOLD) pairs.push(`  ${String(o.score).padStart(3)}%  ${e.slug}  ↔  ${o.slug}${o.note ? `   — ${o.note}` : ""}`);
  console.log(pairs.length ? pairs.sort().reverse().join("\n") : "  ✓ no declared overlaps at or above threshold");
  console.log("");
}

function runCheck(args: Record<string, string>): void {
  let cand: Candidate;
  if (args.file) {
    cand = JSON.parse(readFileSync(args.file, "utf8"));
  } else {
    cand = {
      primaryConcept: args.concept ?? "",
      mechanism: args.mechanism,
      readerTransformation: args.transformation ?? "",
      metaphors: (args.metaphors ?? "").split(",").map((s) => s.trim()).filter(Boolean),
      keywords: (args.keywords ?? "").split(",").map((s) => s.trim()).filter(Boolean),
    };
  }
  if (!cand.readerTransformation && !cand.primaryConcept) {
    console.error("Provide --concept and --transformation (and optional --metaphors), or --file brief.json");
    process.exit(2);
  }
  const ranked = curriculum
    .map((e) => ({ slug: e.slug, branch: e.branch, s: score(cand, e) }))
    .sort((a, b) => b.s - a.s);
  const top = ranked.slice(0, 8);
  const max = ranked[0].s;

  console.log(`\nChecking new brief against ${curriculum.length} readings (threshold ${THRESHOLD}%)`);
  console.log(`  concept:        ${cand.primaryConcept}`);
  console.log(`  transformation: ${cand.readerTransformation}\n`);
  console.log("Nearest existing readings:");
  for (const r of top) {
    const flag = r.s >= THRESHOLD ? "  ⚠" : "";
    console.log(`  ${String(r.s).padStart(3)}%  [${r.branch}] ${r.slug}${flag}`);
  }
  let verdict: string;
  if (max >= THRESHOLD + 15) verdict = `🔴 LIKELY DUPLICATE (${max}%) — do not write; it overlaps an existing reading.`;
  else if (max >= THRESHOLD) verdict = `🟠 REVIEW NEEDED (${max}%) — above the ${THRESHOLD}% line. Sharpen the distinct model or fill a gap instead.`;
  else if (max >= THRESHOLD - 6) verdict = `🟡 BORDERLINE (${max}%) — close to the line. Make sure the transformation and metaphors are genuinely distinct.`;
  else verdict = `✅ CLEAR (${max}%) — no existing reading is close. Good to write.`;
  console.log(`\nVerdict: ${verdict}`);

  // The existence gate (Editorial Constitution): a low overlap score is
  // necessary but not sufficient. Every article must teach one thing no other
  // article teaches — state it in one sentence, or don't publish.
  console.log("\nWhy does this article deserve to exist?");
  if (args.justification) {
    console.log(`  → ${args.justification}`);
  } else {
    console.log("  → (unstated) — answer in one sentence with --justification, or it isn't ready.");
  }
  console.log("");
  process.exit(max >= THRESHOLD ? 1 : 0);
}

const argv = process.argv.slice(2);
const cmd = argv[0];
if (cmd === "report") runReport();
else if (cmd === "check") runCheck(parseArgs(argv.slice(1)));
else {
  console.log("Usage:\n  npm run curriculum:report\n  npm run curriculum:check -- --concept \"...\" --transformation \"...\" --metaphors \"a,b\" --justification \"the one thing only this article teaches\"\n  npm run curriculum:check -- --file brief.json");
  process.exit(2);
}
