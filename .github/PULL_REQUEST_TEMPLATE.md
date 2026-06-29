<!--
  Titiksha — Editorial Constitution PR gate.
  For content PRs (new or revised articles), the first question is not optional.
  If the answer to it is not crystal clear, do not publish — fill a gap instead.
-->

## Why does this article deserve to exist?

> It teaches one thing that **no other article teaches**.
> If that isn't crystal clear in one sentence, don't publish.

**One sentence:** <!-- e.g. "It's the only article explaining why forgetting is a mechanism of learning, not a failure of it." -->

---

## Constitution checklist (Rules 1–5)

- [ ] **One core idea** — teaches exactly one mechanism (Rule 1)
- [ ] **Distinct transformation** — the reader leaves with an understanding no other article gives (Rule 2)
- [ ] **No repeated metaphors** — checked against the ledger in `npm run curriculum:report` (Rule 3)
- [ ] **New question** — answers a question no published article answers (Rule 4)
- [ ] **Overlap < 20%** — `npm run curriculum:check` verdict pasted below (Rule 5)

## Knowledge-graph wiring

- [ ] Entry added to `src/data/curriculum.ts` (branch, primaryConcept, mechanism, readerTransformation, promise, question, aha, misconception, correction, difficulty, level, metaphors, prerequisites, keywords)
- [ ] `promise` and `aha` both stored
- [ ] `npm run curriculum:report` shows **no drift** and no new red metaphor collisions
- [ ] `npx tsc --noEmit` passes

## Overlap-check verdict

```
<!-- paste the output of: npm run curriculum:check -- --concept "..." --transformation "..." --metaphors "..." -->
```
