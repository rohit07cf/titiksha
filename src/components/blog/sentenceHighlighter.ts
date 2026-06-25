import type { SentenceTiming } from "@/lib/tts/types";

// Drives the sentence highlight in the rendered chapter. Given the playhead
// position (in ms), it finds the active sentence, marks exactly one span with
// `.is-reading-active`, scrolls it gently into view, and tears everything down
// on demand. It touches the DOM only when the active sentence actually changes,
// so the per-frame cost of the rAF loop driving it stays negligible.

const ACTIVE_CLASS = "is-reading-active";

export class SentenceHighlighter {
  private sentences: SentenceTiming[] = [];
  private activeId: number | null = null;
  private readonly root: ParentNode;

  constructor(root: ParentNode = document) {
    this.root = root;
  }

  /** Load (or replace) the timing map. Sentences are sorted by start time. */
  setTimings(sentences: SentenceTiming[]): void {
    this.clear();
    this.sentences = [...sentences].sort((a, b) => a.startMs - b.startMs);
  }

  hasTimings(): boolean {
    return this.sentences.length > 0;
  }

  /**
   * Update the highlight for the current playhead. Returns the active id (or
   * null). Cheap to call every animation frame — it no-ops unless the active
   * sentence has changed.
   */
  tick(currentMs: number): number | null {
    const id = this.findActive(currentMs);
    if (id !== this.activeId) this.setActive(id);
    return this.activeId;
  }

  /** Remove every highlight marker and forget the active sentence. */
  clear(): void {
    this.root
      .querySelectorAll?.(`.${ACTIVE_CLASS}`)
      .forEach((el) => el.classList.remove(ACTIVE_CLASS));
    this.activeId = null;
  }

  // The active sentence is the last one whose start has passed. During the
  // small gap after a sentence ends (before the next begins) it stays lit,
  // which reads as a steady underline rather than a flicker.
  private findActive(t: number): number | null {
    const s = this.sentences;
    if (!s.length || t < s[0].startMs) return null;
    let lo = 0;
    let hi = s.length - 1;
    let idx = 0;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (s[mid].startMs <= t) {
        idx = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return s[idx].id;
  }

  private setActive(id: number | null): void {
    if (this.activeId !== null) {
      this.el(this.activeId)?.classList.remove(ACTIVE_CLASS);
    }
    this.activeId = id;
    if (id !== null) {
      const el = this.el(id);
      if (el) {
        el.classList.add(ACTIVE_CLASS);
        el.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }
  }

  private el(id: number): HTMLElement | null {
    return (this.root.querySelector?.(
      `[data-sentence-id="${id}"]`,
    ) ?? null) as HTMLElement | null;
  }
}
