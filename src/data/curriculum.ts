// Titiksha Knowledge Graph — the Editorial Constitution, made into data.
//
// One entry per published reading. This is the source of truth for Rule 5:
// before writing a new article, score its (primaryConcept + readerTransformation
// + metaphors) against every entry here. If overlap > THRESHOLD, don't write it —
// fill a gap instead. See scripts/overlap-check.ts.
//
// Keep this in lockstep with src/data/blogs.ts: every blog slug should have
// exactly one entry here, and vice versa. `npm run curriculum:report` checks the
// drift and surfaces branch coverage, repeated metaphors (Rule 3), and the
// declared overlaps (Rule 2).

/**
 * A branch of the curriculum. The first nine are the "map of the mind" the
 * psychology/wisdom essays assemble; the last five are the supporting genres.
 */
export type Branch =
  | "Memory"
  | "Attention"
  | "Prediction"
  | "Emotion"
  | "Identity"
  | "Decision"
  | "Social"
  | "Meaning"
  | "Awareness"
  | "Learning"
  | "Recovery"
  | "Biography"
  | "Drive"
  | "Encouragement"
  | "Reading";

/** A declared, known overlap with another reading (0–100, symmetric). */
export interface Overlap {
  slug: string;
  score: number;
  note?: string;
}

/** Reading depth — gates a reader from jumping to deep philosophy too early. */
export type Difficulty = "Beginner" | "Intermediate" | "Advanced";

/** Not all prerequisites are equal — this enables multiple learning paths. */
export type PrereqType = "required" | "recommended" | "related";
export interface Prereq {
  slug: string;
  type: PrereqType;
}

export interface CurriculumEntry {
  slug: string;
  branch: Branch;
  /** The single principle/idea taught — Rule 1. */
  primaryConcept: string;
  /**
   * The underlying psychological/biological mechanism, named distinctly. Two
   * readings can share a topic ("memory") yet teach different mechanisms
   * (consolidation vs reconstruction) — the checker scores this separately so
   * it doesn't conflate them.
   */
  mechanism?: string;
  /** What the reader understands after that they didn't before — Rule 2. */
  readerTransformation: string;
  /**
   * The Intellectual Promise — the reader-facing sentence of what they will
   * walk away understanding. This is what the reader actually buys.
   */
  promise?: string;
  /** The unique question this reading answers — Rule 4. */
  question: string;
  /**
   * The single sentence that should make the reader stop and think "I've never
   * thought of it that way." The heart of the article — stored, not implied.
   */
  aha?: string;
  /** The mistaken belief this reading replaces. */
  misconception?: string;
  /** The truer mental model it replaces the misconception with. */
  correction?: string;
  /** Reading depth, so readers build a foundation before the deep end. */
  difficulty?: Difficulty;
  /** Depth within this branch (1 = foundational) — the concept's "level". */
  level?: number;
  /** Canonical metaphor tags used (the metaphor ledger — Rule 3). */
  metaphors: string[];
  /** Typed prerequisites — required / recommended / related — for learning paths. */
  prerequisites?: Prereq[];
  /** A few precise content keywords (lowest-weight overlap signal). */
  keywords?: string[];
  /** Known overlaps to watch; listed once per pair. */
  overlapsWith?: Overlap[];
}

/** Bump when the curriculum's shape or coverage targets change. */
export const CURRICULUM_VERSION = "v1";

/**
 * Target depth per mind branch — drives the coverage bars in the report.
 * Breadth before overlap-rewrites: the reader perceives diversity, not your
 * internal overlap score.
 */
export const BRANCH_TARGETS: Partial<Record<Branch, number>> = {
  Memory: 8,
  Attention: 6,
  Prediction: 5,
  Emotion: 7,
  Identity: 6,
  Decision: 6,
  Social: 8,
  Meaning: 7,
  Awareness: 8,
  Learning: 6,
};

export const curriculum: CurriculumEntry[] = [
  // ───────────────────────── Neuroscience (the mind, mechanistically) ──────
  {
    slug: "what-rejection-does-to-the-brain",
    branch: "Emotion",
    primaryConcept: "Social rejection routed through physical-pain circuitry",
    readerTransformation:
      "Rejection hurts in the body because the brain processes it through injury circuits — so the pain is real, but it is not a verdict on your worth.",
    question: "Why does rejection hurt physically, and why does it feel like a statement about all of me?",
    mechanism: "Social rejection is processed by the brain's physical-pain network, so it registers as genuine bodily hurt",
    promise: "You will understand why rejection hurts physically — and why that pain is a fact about your wiring, not a verdict on your worth.",
    aha: "Rejection runs through the same circuits as a physical wound — so the ache is real, but it is not a ruling on your worth.",
    misconception: "If rejection hurts this much, it must mean something is wrong with me.",
    correction: "The brain routes social rejection through its physical-pain system, so it genuinely hurts — the hurt is a wiring fact, not evidence about your value.",
    difficulty: "Beginner",
    metaphors: ["broken-bone/wound", "ledger"],
    overlapsWith: [
      { slug: "what-rejection-really-takes-away", score: 30, note: "same topic (rejection), different lens: neural vs identity" },
    ],
  },
  {
    slug: "the-neuroscience-of-persistence",
    branch: "Drive",
    primaryConcept: "Persistence as a trainable neural pathway",
    readerTransformation:
      "Tenacity is not a fixed trait but a circuit that strengthens each time you do the hard thing you'd rather avoid.",
    question: "How do we build the capacity to keep going when motivation is gone?",
    mechanism: "Persistence strengthens a neural pathway with use — doing hard things you would rather avoid thickens the circuit for next time",
    promise: "You will understand that the will to keep going is not a fixed trait but a circuit you can strengthen.",
    aha: "Persistence isn't a trait you're born with — it's a circuit that thickens every time you do the hard thing anyway.",
    misconception: "Some people are just born with grit, and I'm not one of them.",
    correction: "Persistence is a trainable neural pathway — each difficult thing you push through builds the capacity for the next.",
    difficulty: "Beginner",
    metaphors: ["deposit/account", "circuit-thickens", "trained-path"],
  },
  {
    slug: "the-voice-that-questions-everything",
    branch: "Decision",
    primaryConcept: "Self-doubt as signal of caring, not verdict of inadequacy",
    readerTransformation:
      "Doubt measures how much something matters to you, not whether you're capable; confidence is acting while the voice still speaks.",
    question: "What is the doubting voice actually trying to do, and how do we act despite it?",
    mechanism: "The brain's error-monitoring runs a caution bias; doubt rises with the stakes, not with incompetence",
    promise: "You will understand what the doubting voice is really measuring — and how to act while it is still talking.",
    aha: "Confidence is not the absence of the doubting voice — it is the capacity to act while the voice is still talking.",
    misconception: "Self-doubt is evidence that I'm not good enough or not ready.",
    correction: "Doubt measures how much you care about an uncertain outcome, not your competence — so you can act while it speaks.",
    difficulty: "Beginner",
    metaphors: ["voice", "cage", "companion/seat-in-room"],
  },
  {
    slug: "why-certain-memories-return-without-warning",
    branch: "Memory",
    primaryConcept: "Emotional memory / consolidation by significance",
    readerTransformation:
      "Memories return unbidden because the mind stores by emotional weight and is still weaving the past into who you're becoming — not to trap you.",
    question: "Why do certain memories resurface unexpectedly, and what are they really asking?",
    mechanism: "Memory stores by emotional significance; sensory cues, especially scent, reopen high-weight memories unbidden",
    promise: "You will understand why old memories surface unbidden — and why most are asking to be understood, not erased.",
    aha: "A returning memory is usually the mind making meaning, not a wound reopening.",
    misconception: "When a memory keeps returning, something is wrong — it must be unresolved.",
    correction: "The mind revisits significant experiences to weave them into who you're becoming; most returning memories ask to be understood, not erased.",
    difficulty: "Beginner",
    level: 1,
    metaphors: ["scent-shortcut", "web/threads", "letters-vs-anchor", "weaving/fabric"],
  },
  {
    slug: "why-the-mind-replays-unfinished-conversations",
    branch: "Prediction",
    primaryConcept: "Rumination / open loops (Zeigarnik) carrying an unmet need",
    readerTransformation:
      "The mind replays unfinished exchanges because the story stays 'open' — and what it's really seeking (recognition, fairness, safety) won't be met by more replaying.",
    question: "Why does the mind keep returning to conversations that can never be reopened?",
    mechanism: "The Zeigarnik effect — unresolved open loops keep demanding attention until the story is closed",
    promise: "You will understand why your mind circles unfinished conversations — and what it is actually searching for underneath them.",
    aha: "The mind rarely replays a conversation because it enjoys the ache — it returns believing something important is still left to understand.",
    misconception: "I replay conversations because I'm weak or obsessive.",
    correction: "An unfinished exchange stays an open loop; the mind circles it seeking an unmet need — recognition, fairness, safety — not because you are failing.",
    difficulty: "Intermediate",
    metaphors: ["open-loop", "unfinished-book/half-film/interrupted-melody", "letters", "need-beneath"],
  },
  {
    slug: "where-attention-goes-experience-follows",
    branch: "Attention",
    primaryConcept: "Attentional filtering / attentional bias",
    readerTransformation:
      "Attention is a filter that, practiced toward worry or scarcity, gradually shapes which version of reality you actually inhabit.",
    question: "What shapes which version of the world we come to believe we live in?",
    mechanism: "Selective attention filters experience, and the brain strengthens whatever pattern of noticing it practices",
    promise: "You will understand how attention quietly edits reality — and shapes the world you come to believe you live in.",
    aha: "Attention rarely announces itself, yet day by day it decides which version of the world you come to know.",
    misconception: "I see the world as it objectively is.",
    correction: "Attention selects which slice of reality reaches you, and practiced patterns — worry, scarcity, threat — become the world you inhabit.",
    difficulty: "Beginner",
    metaphors: ["garden", "filter-not-camera", "lens", "worn-path"],
    overlapsWith: [
      { slug: "the-problem-was-never-the-mirror", score: 45, note: "selection vs interpretation; share lens/filter family" },
      { slug: "why-waiting-feels-longer-than-it-is", score: 25, note: "both attention-driven experience" },
    ],
  },
  {
    slug: "why-one-difficult-moment-can-overshadow-an-entire-day",
    branch: "Emotion",
    primaryConcept: "Negativity bias (evolutionary threat-weighting)",
    readerTransformation:
      "The mind weights one bad moment over ten good ones because ancient threat-detection kept us alive — the loud moment is not the day's truth.",
    question: "Why does a single harsh remark outweigh a whole good day?",
    mechanism: "Negativity bias — the brain weights threats and losses far more heavily than equivalent goods",
    promise: "You will understand why one bad moment can outweigh a good day — and how to see a day for what it actually held.",
    aha: "The mind remembers the loudest moment; wisdom asks a second question — was that really the only moment?",
    misconception: "If one bad moment ruins my day, I'm being dramatic or ungrateful.",
    correction: "Negativity bias is ancient threat-wiring weighting the bad over the good — the loud moment is not the whole truth of the day.",
    difficulty: "Beginner",
    metaphors: ["ledger", "loud-vs-quiet", "frame/edges", "sunset-vs-danger"],
    overlapsWith: [
      { slug: "why-the-mind-creates-stress", score: 30, note: "shared ancient-wiring-in-modern-life frame" },
      { slug: "what-rejection-does-to-the-brain", score: 25 },
    ],
  },
  {
    slug: "why-the-mind-prefers-certainty",
    branch: "Prediction",
    primaryConcept: "Predictive processing / intolerance of the unresolved",
    readerTransformation:
      "The mind predicts to survive, so an open question can't rest — and life has never required certainty before it begins.",
    question: "Why does not-knowing feel heavier than bad news, and how do we live in it?",
    mechanism: "Predictive processing — the mind runs on prediction and cannot rest on a question it can't yet resolve",
    promise: "You will understand why not-knowing feels heavier than bad news — and how to live and act before the answers arrive.",
    aha: "The mind is sure certainty will bring peace — yet nearly everything you have built or loved unfolded long before it arrived.",
    misconception: "I can't rest or act until I know how this turns out.",
    correction: "The predictive brain treats an open question as an unresolved alarm — but life has always unfolded before certainty, and you can act into the not-knowing.",
    difficulty: "Intermediate",
    metaphors: ["prediction-machine", "open-question/gap", "weather/air", "contract"],
    overlapsWith: [
      { slug: "the-courage-to-not-know", score: 35, note: "uncertainty; mechanism vs existential courage" },
    ],
  },
  {
    slug: "the-stories-we-tell-about-ourselves",
    branch: "Identity",
    primaryConcept: "Narrative identity / self-schemas",
    readerTransformation:
      "A story about yourself is a map of past terrain, not a permanent law — and the part of you that can see the story is larger than it.",
    question: "How do the self-definitions we've accepted quietly limit us?",
    mechanism: "Narrative identity — the mind compresses life into self-stories that then become self-fulfilling",
    promise: "You will understand how the stories you tell about yourself quietly become prisons — and how to revise them.",
    aha: "A story about yourself becomes a prison only when you mistake it for where you must always remain.",
    misconception: "The story I tell about myself — I've always been this way — is simply a fact.",
    correction: "Self-narratives are useful maps of past terrain, not permanent definitions — and the self that can observe the story is larger than it.",
    difficulty: "Intermediate",
    metaphors: ["story", "map-vs-cage", "narrator-vs-tale", "pen-in-hand"],
  },
  {
    slug: "why-the-mind-takes-shortcuts",
    branch: "Decision",
    primaryConcept: "Heuristics / cognitive efficiency (satisficing)",
    readerTransformation:
      "Mental shortcuts are genius, not laziness — the brain trading perfect accuracy for speed — and wisdom is sensing when a quick judgment needs a second look.",
    question: "What are heuristics doing for us, and when should we slow past them?",
    mechanism: "Heuristics and satisficing — the mind trades perfect accuracy for the speed it needs to function",
    promise: "You will understand why the mind takes shortcuts — and when a quick judgment deserves a second look.",
    aha: "The mind was never built to examine everything — its genius is knowing when to simplify, and wisdom is knowing when not to.",
    misconception: "Snap judgments are lazy thinking I should always override.",
    correction: "Heuristics are an efficient, necessary feature; the skill is sensing the few moments a quick judgment needs a second look.",
    difficulty: "Beginner",
    metaphors: ["camera-vs-filter", "autopilot", "threshold/first-glance", "second-look"],
  },
  {
    slug: "why-the-mind-creates-stress",
    branch: "Emotion",
    primaryConcept: "Stress response as protection (acute vs chronic activation)",
    readerTransformation:
      "Stress is the body protecting what matters; the exhaustion comes from never reaching the rest the system was built to return to.",
    question: "Why does the body brace for psychological threats, and what is it protecting?",
    mechanism: "The acute stress response (fight-or-flight) mobilizing for importance, misapplied chronically to modern non-physical threats",
    promise: "You will understand that stress is a protective system, not a weakness — and what it is really trying to guard.",
    aha: "Stress is often the body's way of saying this matters — the question is only whether its size still matches the danger.",
    misconception: "Stress means I'm weak or not coping.",
    correction: "Stress is a protective system mobilizing for what it deems important; the exhaustion comes from chronic activation, not from weakness.",
    difficulty: "Beginner",
    metaphors: ["alarm/off-switch", "burst-and-subside", "weather", "bracing"],
  },
  {
    slug: "why-waiting-feels-longer-than-it-is",
    branch: "Attention",
    primaryConcept: "Subjective time perception",
    readerTransformation:
      "Time is built from attention — watching it pass stretches it — so the unbearable slowness of waiting was the mind, not the clock.",
    question: "Why does the same span of minutes feel endless one moment and vanish the next?",
    mechanism: "Subjective time perception — attention and anticipation, not a clock, build our sense of duration",
    promise: "You will understand why waiting warps time — and why the slowness was never in the clock.",
    aha: "The clock measures seconds; the mind measures significance — which is why a minute can feel both endless and fleeting.",
    misconception: "When waiting drags, time itself is moving more slowly.",
    correction: "Duration is built from attention — watching time pass stretches it, so the slowness belongs to the mind, not the clock.",
    difficulty: "Beginner",
    metaphors: ["clock-vs-mind", "watched-pot", "sky/weather", "forward-lean"],
  },

  // ───────────────────────── Ancient Wisdom — Upanishads (Parts 1–26) ──────
  {
    slug: "neti-neti-you-are-not-every-thought-you-think",
    branch: "Awareness",
    primaryConcept: "Neti neti / disidentifying from thoughts",
    readerTransformation: "You are the awareness in which thoughts appear, not the thoughts themselves — weather passing through a sky.",
    question: "Am I obligated to believe every thought my mind produces?",
    mechanism: "Disidentification — the awareness that observes a thought is not the thought, which loosens its claim to define you",
    promise: "You will understand why you are not obligated to believe every thought your mind produces.",
    aha: "A thought can visit without becoming who you are.",
    misconception: "The thoughts my mind produces about me are simply true.",
    correction: "Thoughts appear in awareness like weather in a sky; you are the one noticing them, not the verdicts they deliver.",
    difficulty: "Intermediate",
    metaphors: ["weather/sky/storm", "notification/spam"],
    overlapsWith: [
      { slug: "your-mind-is-a-tool-not-your-master", score: 40, note: "same observer-self model" },
      { slug: "why-pain-hurts-more-when-we-resist-it", score: 25 },
    ],
  },
  {
    slug: "when-life-doesnt-go-your-way",
    branch: "Awareness",
    primaryConcept: "Titiksha / steadiness amid uncontrollable outcomes",
    readerTransformation: "Resilience is not controlling outcomes but staying grounded when life refuses your plans.",
    question: "How do I stay intact when circumstances betray my effort?",
    mechanism: "Equanimity (titiksha) — steadiness comes from releasing the demand that outcomes match the plan, not from controlling them",
    promise: "You will understand how to stay intact when circumstances betray your effort.",
    aha: "Steadiness was never control of what happens — it is staying grounded while it happens.",
    misconception: "If I plan and try hard enough, life will go the way it should.",
    correction: "You can hold your effort fully and your grip on the outcome loosely — steadiness lives in that second part.",
    difficulty: "Beginner",
    metaphors: ["weather/seasons", "root", "armor", "doors-closing"],
    overlapsWith: [
      { slug: "the-exhaustion-of-trying-to-control-everything", score: 45, note: "control vs effort/outcome" },
    ],
  },
  {
    slug: "why-pain-hurts-more-when-we-resist-it",
    branch: "Awareness",
    primaryConcept: "Acceptance vs resistance (primary pain vs secondary suffering)",
    readerTransformation: "Pain is survivable; the resistance we add — the 'this shouldn't be' — is the suffering that outlasts the wound.",
    question: "Am I suffering from the event, or from my refusal to accept it?",
    mechanism: "The second-arrow principle — primary pain is unavoidable, but resistance adds a second, optional layer of suffering",
    promise: "You will understand the difference between the pain that happens to you and the suffering you add to it.",
    aha: "Pain is the first arrow; the story that it shouldn't be happening is the second — and the second is the one you can put down.",
    misconception: "All of my suffering is caused directly by what happened.",
    correction: "Much of what we suffer is the resistance we add on top of real pain — survivable pain plus the refusal to accept it.",
    difficulty: "Beginner",
    metaphors: ["two-arrows", "wave/ocean", "water/flowing"],
  },
  {
    slug: "the-trap-of-ill-be-happy-when",
    branch: "Meaning",
    primaryConcept: "Hedonic adaptation / deferred contentment",
    readerTransformation: "Contentment deferred is contentment denied — the finish line always moves once you reach it.",
    question: "Why does getting what I wanted still leave me unsatisfied?",
    mechanism: "Hedonic adaptation — the mind normalizes each achievement, so the finish line for happiness keeps moving",
    promise: "You will understand why reaching the goal rarely delivers the lasting happiness you expected.",
    aha: "Happiness deferred until you arrive is happiness denied — the finish line moves the moment you reach it.",
    misconception: "I'll finally be happy once I reach the next thing.",
    correction: "The mind adapts to every achievement, so contentment placed in the future keeps receding; it must be found in the present or not at all.",
    difficulty: "Beginner",
    metaphors: ["finish-line/ladder/rungs", "horizon", "furniture-unnoticed"],
    overlapsWith: [
      { slug: "what-are-you-really-searching-for", score: 45 },
      { slug: "the-search-that-never-ends", score: 50, note: "hedonic adaptation, near-identical engine" },
      { slug: "the-freedom-of-having-enough", score: 40 },
    ],
  },
  {
    slug: "your-mind-is-a-tool-not-your-master",
    branch: "Awareness",
    primaryConcept: "Observer / witness consciousness",
    readerTransformation: "You are the one watching the mind work, not the mind itself — a tool you can pick up and set down.",
    question: "Who is the one watching my own anxiety?",
    mechanism: "The witness perspective — awareness can observe the mind operating, which means you are not identical to it",
    promise: "You will understand that you can use the mind as a tool rather than be driven by it.",
    aha: "You are the one watching the mind work — which means the mind is a tool you hold, not a master you obey.",
    misconception: "I am my thoughts and feelings; whatever my mind says, I am.",
    correction: "The awareness that notices the mind is distinct from it — so the anxious narration is something you have, not something you are.",
    difficulty: "Intermediate",
    metaphors: ["car/driver-seat", "hammer/nail", "servant-master", "notifications"],
    overlapsWith: [
      { slug: "the-problem-was-never-the-mirror", score: 25 },
    ],
  },
  {
    slug: "the-root-of-most-fear",
    branch: "Emotion",
    primaryConcept: "Fear amplified by isolation; connection as relief",
    readerTransformation: "Half of fear's weight is facing it alone; connection doesn't remove danger but makes it bearable.",
    question: "Am I afraid of the threat itself, or of facing it alone?",
    mechanism: "Fear is amplified by isolation; connection does not remove danger but makes it bearable",
    promise: "You will understand that much of fear's weight is the loneliness of facing it alone.",
    aha: "Half of fear's weight is facing it alone — connection doesn't remove the danger, it makes it carryable.",
    misconception: "I'm afraid because the threat itself is unbearable.",
    correction: "Much of fear is the loneliness wrapped around it; the same threat, faced with someone, weighs far less.",
    difficulty: "Beginner",
    metaphors: ["firelight/night", "held/carried"],
  },
  {
    slug: "the-difference-between-pleasure-and-contentment",
    branch: "Meaning",
    primaryConcept: "Ananda / contentment vs novelty-pleasure",
    readerTransformation: "Pleasure is a spike that fades; contentment is a ground state that doesn't depend on stimulation.",
    question: "Why do good feelings leave me empty while ordinary moments feel full?",
    mechanism: "Pleasure is a stimulation-driven spike that fades; contentment is a ground state independent of it",
    promise: "You will understand why good feelings can leave you empty while ordinary moments feel full.",
    aha: "Pleasure is a spike that fades; contentment is a ground you can stand on without anything happening at all.",
    misconception: "More pleasure and stimulation will finally make me feel full.",
    correction: "Pleasure and contentment are different systems — chasing the spike never delivers the steadiness, which doesn't depend on stimulation.",
    difficulty: "Intermediate",
    metaphors: ["fireworks/spike", "ground/foundation", "scroll"],
  },
  {
    slug: "what-are-you-really-searching-for",
    branch: "Meaning",
    primaryConcept: "Outer pursuits as proxies for inner wholeness",
    readerTransformation: "Peel any desire far enough and it points to the same root — peace, worth, wholeness — not the outer object.",
    question: "What am I really reaching for under all these different wants?",
    mechanism: "Substitute-seeking — outer pursuits are proxies; peeled far enough, most desires point to one inner longing",
    promise: "You will understand what you are really reaching for under all your different wants.",
    aha: "What you've been searching for was never at the end of the search — it was underneath it the whole time.",
    misconception: "If I get the thing I'm chasing, the restlessness will finally end.",
    correction: "Peel any desire far enough and it points to the same root — peace, worth, wholeness — which no external object can deliver.",
    difficulty: "Intermediate",
    metaphors: ["doors/rooms", "ground-floor", "ladder/rungs", "reaching"],
    overlapsWith: [
      { slug: "the-search-that-never-ends", score: 40 },
    ],
  },
  {
    slug: "why-silence-can-teach-more-than-noise",
    branch: "Awareness",
    primaryConcept: "Stillness as access; noise as avoidance",
    readerTransformation: "Constant input can be a way of avoiding what silence would let you finally hear.",
    question: "What am I avoiding by staying constantly occupied?",
    mechanism: "Constant input can function as avoidance; stillness lets buried truths settle into view",
    promise: "You will understand what constant noise might be helping you avoid.",
    aha: "A restless reach for noise is often a quiet way of avoiding what silence would let you finally hear.",
    misconception: "Silence is just empty time to be filled.",
    correction: "Noise is often avoidance; in stillness the mind settles like a pond until what was murky becomes clear.",
    difficulty: "Beginner",
    metaphors: ["pond-settling/mud", "stillness/noise", "door"],
  },
  {
    slug: "you-are-more-than-you-think",
    branch: "Identity",
    primaryConcept: "Intrinsic worth beyond roles and achievement",
    readerTransformation: "Your worth precedes and survives every role, rejection, and accomplishment.",
    question: "Where does my not-enoughness come from, and is it true?",
    mechanism: "Intrinsic worth — your value precedes and survives roles, achievements, and rejections",
    promise: "You will understand where your sense of not-being-enough comes from, and whether it's true.",
    aha: "Your worth was never the ceiling of your achievements — it's the floor you've been standing on the whole time.",
    misconception: "My worth is something I earn through achievement and lose through failure.",
    correction: "Worth is the ground you stand on, not a verdict from your performance — it precedes and outlasts every role and rejection.",
    difficulty: "Intermediate",
    metaphors: ["floor-vs-ceiling", "foundation", "weather", "verdict/audition", "circle-of-compassion"],
    overlapsWith: [
      { slug: "tat-tvam-asi-the-sentence-that-changes-how-you-see-yourself", score: 40, note: "worth not earned/manufactured" },
      { slug: "what-rejection-really-takes-away", score: 35 },
    ],
  },
  {
    slug: "what-rejection-really-takes-away",
    branch: "Identity",
    primaryConcept: "Disidentifying worth from outcomes/roles",
    readerTransformation: "Rejection closes a door and grieves an imagined future self, but cannot define who you are.",
    question: "What does rejection actually determine about me?",
    mechanism: "Disidentifying worth from outcomes — rejection closes a door and grieves an imagined future, but cannot define you",
    promise: "You will understand what rejection actually determines about you — and what it can't.",
    aha: "Rejection closes a door and grieves a future you'd imagined — but it was never able to define who you are.",
    misconception: "Rejection is a verdict on my worth.",
    correction: "Rejection removes a role or a path and the imagined self attached to it — real, but not a ruling on your value.",
    difficulty: "Beginner",
    metaphors: ["door-closing", "coat-too-small", "wall/opening"],
  },
  {
    slug: "the-exhaustion-of-trying-to-control-everything",
    branch: "Awareness",
    primaryConcept: "Effort vs control (own the action, not the outcome)",
    readerTransformation: "You own the effort entirely and the outcome not at all; exhaustion comes from gripping the second column.",
    question: "Where does my exhaustion come from — what I can change or what I can't?",
    mechanism: "Separating effort from outcome — you own the action entirely and the result not at all",
    promise: "You will understand where your exhaustion really comes from — what you can change or what you can't.",
    aha: "You own the effort completely and the outcome not at all — and the exhaustion lives in gripping the second.",
    misconception: "If I try hard enough, I can control how things turn out.",
    correction: "Effort is yours; outcomes belong to forces beyond your will — peace comes from pouring into the first while releasing the second.",
    difficulty: "Beginner",
    metaphors: ["two-columns", "path/steps", "muscle/carrying", "script/variables"],
    overlapsWith: [
      { slug: "do-the-work-let-go-of-the-outcome", score: 35 },
    ],
  },
  {
    slug: "success-is-not-the-same-as-meaning",
    branch: "Meaning",
    primaryConcept: "Dharma / alignment vs external achievement",
    readerTransformation: "Success is how high you climbed; meaning is whether the mountain was ever yours.",
    question: "Am I climbing toward what matters to me, or what I was told should?",
    mechanism: "Dharma / alignment — success measures how high you climbed; meaning measures whether the mountain was yours",
    promise: "You will understand whether you're climbing toward what matters to you, or what you were told should.",
    aha: "Success is how high you climbed; meaning is whether the mountain was ever yours.",
    misconception: "If I achieve enough, a sense of meaning will follow.",
    correction: "Success and meaning are different axes — you can climb high on a mountain that was never yours and feel emptier at the top.",
    difficulty: "Intermediate",
    metaphors: ["summit/mountain", "coat-fitting", "direction/roots"],
  },
  {
    slug: "the-courage-to-not-know",
    branch: "Prediction",
    primaryConcept: "Living without certainty; uncertainty as opening",
    readerTransformation: "Certainty was never coming; peace is learning to move anyway into the part of the path that's lit.",
    question: "How do I find peace when the future stays unknowable?",
    mechanism: "Living without certainty — peace comes from moving into the lit part of the path, not from the future becoming knowable",
    promise: "You will understand how to find peace when the future stays unknowable.",
    aha: "Certainty was never coming — peace is learning to walk the lit part of the path anyway.",
    misconception: "I need to know how it turns out before I can be at peace.",
    correction: "The future is genuinely unknowable, and waiting for certainty postpones living — courage is moving while the answers are still unfolding.",
    difficulty: "Intermediate",
    metaphors: ["unlit-road", "edge", "ladder-never-ending"],
  },
  {
    slug: "do-the-work-let-go-of-the-outcome",
    branch: "Awareness",
    primaryConcept: "Non-attachment / asakti (commitment minus grip on results)",
    readerTransformation: "You can pour yourself fully into the work while releasing the demand for a specific outcome — and the work gets truer.",
    question: "How can I commit fully without being destroyed by results I can't control?",
    mechanism: "Non-attachment (asakti) — full commitment to the work paired with releasing the grip on results",
    promise: "You will understand how to commit fully without being destroyed by outcomes you can't control.",
    aha: "You can pour yourself completely into the work and still open your hands around the result.",
    misconception: "Caring about something means I must control how it turns out.",
    correction: "Commitment and attachment are separable — you can do the work wholeheartedly while letting go of the outcome, and the work gets truer for it.",
    difficulty: "Intermediate",
    metaphors: ["downstream-upstream", "grip/white-knuckle", "hand-off"],
    overlapsWith: [
      { slug: "why-holding-on-hurts", score: 45, note: "asakti applied to work vs love" },
    ],
  },
  {
    slug: "the-freedom-of-having-enough",
    branch: "Meaning",
    primaryConcept: "Enough / contentment before acquisition completes",
    readerTransformation: "Much of what you ached for has already arrived; peace doesn't wait for the pile to be finished.",
    question: "Why does more never feel like enough?",
    mechanism: "Enough — recognizing what has already arrived, against the mind's manufactured sense of insufficiency",
    promise: "You will understand why more never feels like enough, and how peace can exist before acquisition is complete.",
    aha: "Much of what you ached for has already quietly arrived — peace doesn't wait for the pile to be finished.",
    misconception: "I'll feel like I have enough once I get a little more.",
    correction: "The sense of not-enough is manufactured by a mind that adapts to everything; enough is noticed, not acquired.",
    difficulty: "Beginner",
    metaphors: ["the-pile", "finish-line-moves", "receding"],
    overlapsWith: [
      { slug: "the-search-that-never-ends", score: 50 },
    ],
  },
  {
    slug: "the-life-youre-waiting-to-live",
    branch: "Meaning",
    primaryConcept: "Presence vs postponing life until you're 'better'",
    readerTransformation: "The life you keep deferring was happening all along, inside the very days you treated as the warm-up.",
    question: "What am I waiting for before I let myself truly live?",
    mechanism: "Postponement — deferring life until a 'better' self obscures that life is happening during the preparation",
    promise: "You will understand what you are waiting for before letting yourself truly live.",
    aha: "The life you keep deferring was happening all along, inside the very days you treated as the warm-up.",
    misconception: "I'll start really living once I become a better, more finished version of myself.",
    correction: "The deferred future is a fiction; aliveness was always available in the ordinary, unfinished present you kept postponing.",
    difficulty: "Beginner",
    metaphors: ["warm-up-to-life", "postponement", "unfinished-present"],
    overlapsWith: [
      { slug: "where-is-your-life-happening", score: 55, note: "presence/postponement — strong pair" },
    ],
  },
  {
    slug: "where-is-your-life-happening",
    branch: "Awareness",
    primaryConcept: "Present-moment attention vs mental time-travel",
    readerTransformation: "The mind lives in past and future while your only life goes on in a present you keep stepping out of.",
    question: "Where is my life actually happening, and what am I missing while I think about it?",
    mechanism: "Present-moment attention — the mind time-travels to past and future while life happens only in the now",
    promise: "You will understand where your life is actually happening, and what you miss while thinking about it.",
    aha: "Your life is only ever happening in a present you keep stepping out of to visit the past and the future.",
    misconception: "I'm living my life as I plan, replay, and think about it.",
    correction: "The mind's constant time-travel pulls you out of the only place life is lived; presence is returning to the room you're actually in.",
    difficulty: "Beginner",
    metaphors: ["time-machine", "weather-of-past", "rehearsal", "ordinary-moment"],
  },
  {
    slug: "why-holding-on-hurts",
    branch: "Emotion",
    primaryConcept: "Attachment vs love (asakti in relationship)",
    readerTransformation: "Loosening the grip frees love itself and dissolves the fear that gripping manufactures.",
    question: "How can I love deeply without becoming a prisoner to what I love?",
    mechanism: "Attachment vs love — gripping what you love manufactures the very fear of losing it",
    promise: "You will understand how to love deeply without becoming a prisoner to what you love.",
    aha: "Love never asked you to close your hands — only to keep your heart open while your grip stays gentle.",
    misconception: "Loving something deeply means holding onto it tightly.",
    correction: "The grip is not the love; loosening it frees the love and dissolves the fear that gripping creates.",
    difficulty: "Intermediate",
    metaphors: ["water-in-open-hands", "white-knuckle-grip", "tinted-lens"],
  },
  {
    slug: "the-search-that-never-ends",
    branch: "Meaning",
    primaryConcept: "External things enrich but cannot complete you",
    readerTransformation: "Achievement adapts to the ordinary and the search resumes; completion was never an external object.",
    question: "Why does each achievement fade, and where can lasting satisfaction come from?",
    mechanism: "Hedonic adaptation plus outsourced completeness — external things enrich a life but cannot become its foundation",
    promise: "You will understand why each achievement fades, and where lasting satisfaction can actually come from.",
    aha: "The world can enrich your life, but it was never meant to be your foundation — lasting peace cannot be outsourced.",
    misconception: "The next achievement will finally complete me.",
    correction: "Achievement adapts to the ordinary and the search resumes; completeness is recognized within, not assembled from external wins.",
    difficulty: "Intermediate",
    metaphors: ["scroll/upgrade", "the-pile", "ladder-no-top"],
  },
  {
    slug: "why-change-feels-so-difficult",
    branch: "Awareness",
    primaryConcept: "Impermanence / anitya",
    readerTransformation: "Change is not life failing but the proof it's alive; resisting it adds a second grief to the real one.",
    question: "Why does change hurt so much, even when we knew it was coming?",
    mechanism: "Impermanence (anitya) — change is the nature of life, and resistance adds a second grief to the real one",
    promise: "You will understand why change hurts so much, even when you knew it was coming.",
    aha: "The river isn't beautiful because it holds still — it's beautiful because it keeps moving and stays itself the whole way.",
    misconception: "Change is a sign that something is going wrong.",
    correction: "Change is the proof life is alive, not failing; some grief is unavoidable, but the suffering of resisting impermanence is added on top.",
    difficulty: "Beginner",
    metaphors: ["river", "weather/seasons", "photograph-fading", "painted-door"],
  },
  {
    slug: "why-we-feel-so-separate",
    branch: "Social",
    primaryConcept: "Interconnection / unity beneath individuality",
    readerTransformation: "Independence is real but never complete isolation — every life is held by invisible networks of others.",
    question: "How independent are we really, and what changes when we see the threads?",
    mechanism: "The mind sorts the world into self and other, a useful boundary that obscures how interdependent every life actually is",
    promise: "You will understand how interwoven your life already is — and why separation is only part of the story.",
    aha: "We picture ourselves as islands; notice the sunlight, rain, soil and others, and a person looks far more like a forest.",
    misconception: "I am a separate, self-made individual.",
    correction: "Individuality is real but never complete isolation — every life is quietly held up by countless others you never see.",
    difficulty: "Intermediate",
    metaphors: ["cup-of-tea", "island-vs-forest", "porous-wall", "invisible-threads/web"],
  },
  {
    slug: "the-skill-we-were-never-taught-discernment",
    branch: "Decision",
    primaryConcept: "Viveka / discernment (what deserves attention vs what demands it)",
    readerTransformation: "Wisdom is telling the loud from the important, the passing from the enduring, before choosing.",
    question: "How do I know what actually deserves my limited attention?",
    mechanism: "Viveka (discernment) — distinguishing what merely captures attention from what genuinely deserves it",
    promise: "You will understand how to tell what actually deserves your limited attention in a world built to capture it.",
    aha: "The loudest voice is rarely the wisest — discernment begins when you ask not what demands your attention but what deserves it.",
    misconception: "Whatever grabs my attention most must be what matters most.",
    correction: "Loud and important are different; discernment is the practice of telling the passing from the enduring before you choose.",
    difficulty: "Intermediate",
    metaphors: ["loudest-voice", "noise-vs-signal", "glitter-vs-sustenance"],
  },
  {
    slug: "the-one-person-youll-spend-your-entire-life-with",
    branch: "Identity",
    primaryConcept: "Atman / self-inquiry (knowing the self you live with)",
    readerTransformation: "The most constant companion of your life is the one you've most overlooked; self-knowledge is turning to meet it.",
    question: "Who am I underneath the roles, and what would it mean to actually know that person?",
    mechanism: "Self-inquiry (atman) — coming to know the one constant companion of your life: yourself",
    promise: "You will understand who you are underneath the roles, and what it means to finally know that person.",
    aha: "The longest journey is the quiet distance between living beside yourself and actually coming to know who's there.",
    misconception: "I already know myself; turning inward is just self-absorption.",
    correction: "Self-knowledge is not self-absorption but coming to see clearly the most constant — and most overlooked — companion of your life.",
    difficulty: "Intermediate",
    metaphors: ["longest-journey", "neglected-companion", "mapped-outer-vs-unmapped-inner"],
  },
  {
    slug: "tat-tvam-asi-the-sentence-that-changes-how-you-see-yourself",
    branch: "Identity",
    primaryConcept: "Tat tvam asi / worth recognized, not earned",
    readerTransformation: "Your deepest worth may not be manufactured by approval — letting you stand firmer under both applause and criticism.",
    question: "Is my worth something I earn, or something steadier that achievement can't create?",
    mechanism: "Tat tvam asi — the deepest self is not defined by changing circumstance, achievement, or failure",
    promise: "You will understand whether your worth is something you earn, or something steadier that achievement cannot create.",
    aha: "The world can recognize your value, but it was never able to manufacture it.",
    misconception: "My worth has to be earned and proven through achievement and approval.",
    correction: "The deepest part of who you are may not be defined by your successes or failures — a worth recognized, not manufactured.",
    difficulty: "Advanced",
    metaphors: ["salt-in-water", "veil/cloud", "applause", "shifting-floor"],
  },
  {
    slug: "the-problem-was-never-the-mirror",
    branch: "Awareness",
    primaryConcept: "Perception shapes experience (the lens we look with)",
    readerTransformation: "You can't always control what happens, but tending the clarity of the mind that meets it changes the world it reports.",
    question: "If the same event feels different by mood, how much of reality is my lens?",
    mechanism: "Perception as a lens — the mind's state colors what reality appears to be, not just how we feel about it",
    promise: "You will understand how much of what you call reality is the lens you happen to be looking through.",
    aha: "Clean the lens and life often looks gentler — even before anything outside it has changed at all.",
    misconception: "The way the world looks to me right now is simply how it is.",
    correction: "You meet the world through a lens you forget you're wearing; tending its clarity changes the world it reports, even when events don't.",
    difficulty: "Intermediate",
    metaphors: ["lens/glasses", "mirror", "fogged-glass"],
  },

  // ───────────────────────── Resilience ────────────────────────────────────
  {
    slug: "why-some-people-recover-faster",
    branch: "Recovery",
    primaryConcept: "Self-compassion ends the internal war",
    readerTransformation: "Recovery is a learnable skill of self-mercy, not steel.",
    question: "Why do some people get back up faster than others?",
    promise: "You will understand why recovery is a learnable practice of self-compassion, not toughness.",
    aha: "Recovery isn't steel — it's the skill of self-mercy that ends the war you've been waging on yourself.",
    misconception: "Recovering faster means being tougher and harder on myself.",
    correction: "Recovery speeds up with self-compassion, not severity — the internal war is what slows it.",
    difficulty: "Beginner",
    metaphors: ["warm-cup", "braced-nervous-system", "softness"],
  },
  {
    slug: "the-psychology-of-starting-again",
    branch: "Recovery",
    primaryConcept: "Grief for a lost identity precedes rebuilding",
    readerTransformation: "You must mourn the version of yourself you lost, not only the plan.",
    question: "Why is starting over so much heavier than it looks?",
    promise: "You will understand why beginning again is heavier than it looks, and what you're really grieving.",
    aha: "Starting over, you don't just mourn the plan — you grieve the version of yourself it belonged to.",
    misconception: "Starting again should be easy once I make the decision.",
    correction: "You're not only rebuilding a plan but mourning a lost identity — and naming that grief is what lets you begin.",
    difficulty: "Beginner",
    metaphors: ["rubble", "blank-page", "staircase", "mirror"],
  },
  {
    slug: "how-to-rebuild-after-failure",
    branch: "Recovery",
    primaryConcept: "Rebuilding happens in unwitnessed repetition",
    readerTransformation: "The slow, boring return of small ordinary days is the actual mechanism of recovery.",
    question: "How does rebuilding actually happen after a failure?",
    promise: "You will understand how rebuilding actually happens after failure — through small, unseen returns.",
    aha: "Rebuilding doesn't happen in dramatic comebacks — it happens in unwitnessed, ordinary Tuesdays.",
    misconception: "Recovery is a single dramatic comeback.",
    correction: "Rebuilding is the slow repetition of small returns no one sees, not a montage moment.",
    difficulty: "Beginner",
    metaphors: ["bricks", "phoenix", "scaffolding", "invisible-middle"],
  },
  {
    slug: "burnout-is-not-what-you-think",
    branch: "Recovery",
    primaryConcept: "Burnout as compounding emotional debt",
    readerTransformation: "Your exhaustion is earned and real, not a character flaw — an invisible debt, not an empty tank.",
    question: "What is burnout actually, underneath the tiredness?",
    promise: "You will understand what burnout actually is, and why your exhaustion is earned, not a flaw.",
    aha: "Burnout isn't an empty tank — it's an invisible debt that compounded while you kept paying out.",
    misconception: "Burnout means I'm weak or not trying hard enough.",
    correction: "Burnout is accumulated emotional debt, not weakness — real, earned, and not a character flaw.",
    difficulty: "Beginner",
    metaphors: ["empty-tank", "debt/ledger"],
  },
  {
    slug: "the-metric-nobody-tracks",
    branch: "Recovery",
    primaryConcept: "Recovery time, not failure count, as the true measure",
    readerTransformation: "Track how fast you return, not how often you fall.",
    question: "What should we actually measure about resilience?",
    promise: "You will understand which measure of resilience actually matters: recovery time, not failure count.",
    aha: "The real measure of resilience isn't how rarely you fall — it's how fast you return.",
    misconception: "Resilience means falling less often.",
    correction: "What matters is recovery time, not fall frequency — track how fast you come back, not how rarely you stumble.",
    difficulty: "Beginner",
    metaphors: ["heart-settles", "the-hole", "climbing", "invisible-middle"],
  },
  {
    slug: "the-future-you-had-to-let-go-of",
    branch: "Recovery",
    primaryConcept: "Grief for an unlived future is legitimate",
    readerTransformation: "You're allowed to mourn a life that never arrived, and slowly set it down.",
    question: "How do I grieve a future that never happened?",
    promise: "You will understand how to grieve a future that never arrived, and slowly set it down.",
    aha: "You're allowed to grieve a future that never happened — the life you can see in the next room but can't enter.",
    misconception: "There's nothing to grieve if nothing actually happened.",
    correction: "Grief for an unlived future is legitimate — naming and mourning it is how you release it.",
    difficulty: "Beginner",
    metaphors: ["parallel-room", "the-wall", "hands-full"],
  },

  // ───────────────────────── Underdog Stories (Biography) ──────────────────
  {
    slug: "the-people-who-won-late",
    branch: "Biography",
    primaryConcept: "Arrival times vary; the finish line isn't shared",
    readerTransformation: "Stop comparing your beginning to others' middles and trust your own timeline.",
    question: "What if I'm not behind — just on a different schedule?",
    promise: "You will see why arrival times vary, and stop measuring your beginning against others' middles.",
    aha: "You're not behind — you're on a timeline that was never meant to match anyone else's.",
    misconception: "If I haven't arrived by now, I've missed my chance.",
    correction: "There's no shared finish line; people arrive on wildly different schedules, and late is still on time.",
    difficulty: "Beginner",
    metaphors: ["highlight-out-of-time", "race/doors"],
    overlapsWith: [
      { slug: "you-are-not-behind-you-are-comparing-drafts", score: 40, note: "comparison/timeline" },
    ],
  },
  {
    slug: "why-underdogs-become-dangerous",
    branch: "Biography",
    primaryConcept: "Being counted out as tactical freedom",
    readerTransformation: "Invisibility is freedom to experiment with nothing to lose.",
    question: "Why is being underestimated an advantage?",
    promise: "You will see why being underestimated is a freedom, not just a wound.",
    aha: "Being counted out hands you the one advantage the favored never get: nothing to lose.",
    misconception: "Being overlooked means I'm out of the running.",
    correction: "Invisibility is room to experiment with nothing to lose — an edge, not a verdict.",
    difficulty: "Beginner",
    metaphors: ["nothing-to-lose", "clean-slate"],
  },
  {
    slug: "the-quiet-power-of-being-counted-out",
    branch: "Biography",
    primaryConcept: "Unwatched neglect as room to grow",
    readerTransformation: "The shade where no one watches is where toughness quietly grows.",
    question: "What grows in the years no one is watching?",
    promise: "You will see why the years no one watches are where strength is actually built.",
    aha: "The shade where no one's watching is exactly where toughness quietly grows.",
    misconception: "If no one's paying attention to my work, it doesn't count.",
    correction: "Unwatched neglect is room to grow undisturbed — the shade is where roots go deep.",
    difficulty: "Beginner",
    metaphors: ["shade/north-face", "wildflowers-in-cracks", "moss", "invisible-middle"],
  },
  {
    slug: "the-man-who-did-his-best-work-at-57",
    branch: "Biography",
    primaryConcept: "No age deadline on meaningful work",
    readerTransformation: "The window for your best contribution doesn't close on a schedule.",
    question: "Is it too late to do my best work?",
    promise: "You will see that meaningful contribution has no age deadline.",
    aha: "The window for your best work doesn't close on a schedule — it closes when you stop.",
    misconception: "My best years are behind me.",
    correction: "There's no age cutoff on your best work; the only real question is whether you continue.",
    difficulty: "Beginner",
    metaphors: ["deposits/account", "compounding"],
  },
  {
    slug: "viktor-frankl-meaning-in-suffering",
    branch: "Biography",
    primaryConcept: "Meaning as the freedom circumstances can't take",
    readerTransformation: "Even total suffering cannot claim the last freedom — how you meet it.",
    question: "What remains free when everything else is taken?",
    promise: "You will understand the one freedom that circumstances can never take.",
    aha: "Even when everything is taken, the freedom to choose how you meet it cannot be.",
    misconception: "Suffering this total leaves a person nothing.",
    correction: "Meaning — how you choose to meet what happens — is the freedom no circumstance can reach.",
    difficulty: "Intermediate",
    metaphors: ["camp/number", "one-thread"],
  },
  {
    slug: "arunima-sinha-what-remains",
    branch: "Biography",
    primaryConcept: "A permanent setback isn't a permanent verdict",
    readerTransformation: "The worst thing that happened doesn't get to write the final chapter.",
    question: "Does the worst day decide the rest of the story?",
    promise: "You will see that a permanent setback is not a permanent verdict.",
    aha: "The worst thing that happened to you doesn't get to write your final chapter.",
    misconception: "A permanent loss means a permanently diminished life.",
    correction: "The worst day sets conditions, not the ending; the decision to continue rewrites what 'permanent' means.",
    difficulty: "Beginner",
    metaphors: ["before-after", "prosthetic", "summit"],
  },
  {
    slug: "abraham-lincoln-kept-going",
    branch: "Biography",
    primaryConcept: "Repeated defeat shaping character",
    readerTransformation: "The defeats weren't wasted; they were building something invisible.",
    question: "What if the failures are the making, not the unmaking?",
    promise: "You will see how repeated failure shapes character more than easy success does.",
    aha: "The defeats weren't wasted detours — they were quietly building the person who could finally do it.",
    misconception: "A string of failures means I'm not cut out for it.",
    correction: "Defeats aren't wasted; they build, invisibly, the person capable of the eventual win.",
    difficulty: "Beginner",
    metaphors: ["long-middle", "difficult-pages", "book"],
  },
  {
    slug: "soichiro-honda-not-good-enough",
    branch: "Biography",
    primaryConcept: "Rejection targets the work, not the worth",
    readerTransformation: "A 'no' tells you about the rings, never about the man.",
    question: "What is a rejection actually evaluating?",
    promise: "You will understand why a 'no' evaluates the work, not the person.",
    aha: "A rejection tells you about the rings on the table, never about the worth of the man.",
    misconception: "Being rejected means I'm not good enough.",
    correction: "Rejection assesses a specific piece of work, not your worth — the two were never the same.",
    difficulty: "Beginner",
    metaphors: ["47-rings", "bombing/earthquake"],
  },
  {
    slug: "jk-rowling-the-years-nobody-saw",
    branch: "Biography",
    primaryConcept: "The invisible phase is where the real work happens",
    readerTransformation: "Your unseen labor is the valuable part, not proof of failure.",
    question: "Why does the hardest, realest work go unwitnessed?",
    promise: "You will see that the unseen phase is the work, not the absence of it.",
    aha: "The invisible years that feel like proof of failure are where the real work is actually happening.",
    misconception: "If no one sees results yet, I must be failing.",
    correction: "The submerged, unwitnessed years are where the real work happens — invisible is not the same as wasted.",
    difficulty: "Beginner",
    metaphors: ["iceberg/submerged", "café", "invisible-middle"],
  },

  // ───────────────────────── Motivation (Drive) ────────────────────────────
  {
    slug: "why-motivation-disappears-after-three-days",
    branch: "Drive",
    primaryConcept: "Motivation is chemistry; discipline is structure",
    readerTransformation: "Stop waiting for the feeling and build the appointment with yourself.",
    question: "Why does motivation always fade, and what replaces it?",
    promise: "You will understand why motivation fades, and what to build in its place.",
    aha: "Motivation is a guest who leaves; discipline is the house that stays.",
    misconception: "If I lost motivation, I've lost my drive.",
    correction: "Motivation is chemistry that recedes; what carries you is the structure you build for when the feeling is gone.",
    difficulty: "Beginner",
    metaphors: ["guest-vs-house", "dopamine-recedes", "gym-bag"],
  },
  {
    slug: "stop-waiting-to-feel-ready",
    branch: "Drive",
    primaryConcept: "Readiness is earned in motion, not before",
    readerTransformation: "Act scared; confidence follows action, it doesn't precede it.",
    question: "Why doesn't 'feeling ready' ever quite arrive?",
    promise: "You will understand why 'feeling ready' never arrives, and why you can begin anyway.",
    aha: "Readiness isn't fuel you load before you start — it's residue the journey leaves behind.",
    misconception: "I'll start once I feel ready.",
    correction: "Confidence follows action, it doesn't precede it — readiness is earned in motion, not collected beforehand.",
    difficulty: "Beginner",
    metaphors: ["fuel-vs-residue", "fear-in-room"],
  },
  {
    slug: "discipline-is-recovery-from-yesterday",
    branch: "Drive",
    primaryConcept: "Discipline as kind return, not punishment",
    readerTransformation: "Daily effort is a gentle hand helping you up, not a whip.",
    question: "What if discipline were kindness instead of harshness?",
    promise: "You will understand discipline as a kind return to yourself, not self-punishment.",
    aha: "Discipline isn't the whip that punishes you — it's the hand that helps you back up.",
    misconception: "Discipline means being hard on myself.",
    correction: "Discipline is a gentle daily return, not a punishment — the hand that meets you, not the whip.",
    difficulty: "Beginner",
    metaphors: ["whip-vs-hand", "warm-thing"],
  },

  // ───────────────────────── Inspiration (Encouragement) ───────────────────
  {
    slug: "a-letter-to-someone-starting-again",
    branch: "Encouragement",
    primaryConcept: "Starting again carries everything you learned",
    readerTransformation: "You aren't a blank slate; you begin holding hard-won experience.",
    question: "What do I actually bring to a fresh start?",
    promise: "You will feel seen in your fresh start, and understand what you actually bring to it.",
    aha: "You don't begin again as a blank slate — you begin carrying everything the last attempt taught you.",
    misconception: "Starting over means starting from nothing.",
    correction: "You begin again holding hard-won experience — scar tissue and all — not from zero.",
    difficulty: "Beginner",
    metaphors: ["pieces-that-dont-fit", "scar-tissue"],
  },
  {
    slug: "the-beauty-of-not-quitting",
    branch: "Encouragement",
    primaryConcept: "Quiet persistence over cinematic victory",
    readerTransformation: "The real triumph is the unwitnessed grey mornings of refusing to stop.",
    question: "Where is the beauty in simply not quitting?",
    promise: "You will find the quiet beauty in simply continuing when no one's watching.",
    aha: "Most real victories aren't the cinematic moment — they're the unwitnessed grey mornings of refusing to stop.",
    misconception: "Victory looks like a dramatic, visible triumph.",
    correction: "The real triumph is the string of ordinary, unseen refusals to quit — not the montage.",
    difficulty: "Beginner",
    metaphors: ["montage-vs-grey-morning", "strung-together-refusals"],
  },
  {
    slug: "you-are-not-behind-you-are-comparing-drafts",
    branch: "Encouragement",
    primaryConcept: "Comparing your rough draft to their edited chapter",
    readerTransformation: "You're judging your messy beginning against everyone else's edited result.",
    question: "Why do I feel behind when I look at other people?",
    promise: "You will understand why you feel behind, and why the comparison was never fair.",
    aha: "You're comparing your rough draft to everyone else's edited final cut.",
    misconception: "Everyone else has it together and I'm behind.",
    correction: "You're judging your unedited beginning against their polished result — different stages, not different worth.",
    difficulty: "Beginner",
    metaphors: ["rough-draft-vs-edited-chapter", "crossings-out"],
  },
  {
    slug: "the-loneliness-of-outgrowing-your-old-life",
    branch: "Encouragement",
    primaryConcept: "The in-between of growth is a bridge, not exile",
    readerTransformation: "The lonely space between who you were and who you're becoming is a passage you cross by continuing.",
    question: "Why does growing sometimes feel so lonely?",
    promise: "You will understand why growth can feel so lonely, and that the in-between is a passage.",
    aha: "The lonely space between who you were and who you're becoming is a bridge, not a place you'll be stranded.",
    misconception: "If growing makes me lonely, I've gone the wrong way.",
    correction: "The loneliness of outgrowing a life is a bridge between shores — a passage you cross by continuing, not an exile.",
    difficulty: "Beginner",
    metaphors: ["coat-outgrown", "unmarked-country", "bridges", "shore-to-shore"],
  },

  // ───────────────────────── Reading ───────────────────────────────────────
  {
    slug: "books-that-help-you-recover",
    branch: "Reading",
    primaryConcept: "A book as a borrowed, quieter nervous system",
    readerTransformation: "The right book offers company without demands, and permission to not yet be okay.",
    question: "Which books actually help when you're not okay?",
    promise: "You will understand how certain books offer company without demands when you're not okay.",
    aha: "The right book is a borrowed, quieter nervous system you can climb inside when your own is too loud.",
    misconception: "I should be able to get through a hard time on my own.",
    correction: "A book can be quiet company and permission to not yet be okay — borrowed steadiness, not a demand.",
    difficulty: "Beginner",
    metaphors: ["borrowed-nervous-system", "nightstand-companion", "3am"],
  },
  {
    slug: "why-reading-changes-your-inner-voice",
    branch: "Reading",
    primaryConcept: "The inner narrator is learned and can be re-taught",
    readerTransformation: "Your harsh inner voice was inherited; you can apprentice it to gentler writers, one sentence at a time.",
    question: "Can reading actually change how I talk to myself?",
    promise: "You will understand how reading can gradually gentle the voice you talk to yourself in.",
    aha: "Your inner narrator was learned — and it can be re-taught, one sentence at a time.",
    misconception: "My harsh inner voice is just who I am.",
    correction: "The inner voice is inherited and editable — read gentler writers and you slowly apprentice it to a kinder tone.",
    difficulty: "Beginner",
    metaphors: ["echo", "threads-woven"],
  },
  {
    slug: "how-biographies-build-resilience",
    branch: "Reading",
    primaryConcept: "Biographies return the invisible middle",
    readerTransformation: "Every admired life is mostly setbacks; reading them teaches the nervous system the middle is survivable.",
    question: "Why do other people's life stories make us stronger?",
    promise: "You will understand why other people's life stories quietly make you stronger.",
    aha: "Every admired life is mostly setbacks — biographies hand you back the invisible middle.",
    misconception: "Successful people mostly had a smoother path than mine.",
    correction: "Every admired life is mostly difficult middle; reading them teaches the nervous system the middle is survivable.",
    difficulty: "Beginner",
    metaphors: ["polished-ending-vs-messy-middle", "darkest-chapter", "invisible-middle"],
  },
  {
    slug: "the-quiet-way-reading-changes-you",
    branch: "Reading",
    primaryConcept: "Reading reshapes you slowly, underground",
    readerTransformation: "Change comes through patient accumulation, not announced moments.",
    question: "How does reading change a person over time?",
    promise: "You will understand how reading reshapes a person through patient accumulation, not big moments.",
    aha: "Reading changes you the way water shapes stone — slowly, underground, without announcement.",
    misconception: "If a book didn't change me on the spot, it didn't change me.",
    correction: "Reading works like water on stone — slow, cumulative, mostly invisible until one day the shape is different.",
    difficulty: "Beginner",
    metaphors: ["stone-shaped-by-water", "furniture-rearranged", "borrowed-eyes", "invisible-middle"],
  },

  // ──────── Psychology Series — Memory & Social expansion (curriculum v1) ────
  {
    slug: "why-your-memories-change-every-time-you-remember-them",
    branch: "Memory",
    primaryConcept: "Memory reconstruction / reconsolidation",
    mechanism: "Reconsolidation — retrieving a memory destabilizes the trace, which is then re-stored with alterations folded in",
    readerTransformation:
      "Remembering is not playback but rewriting — so the memories you trust and revisit most are the ones you've quietly edited most.",
    promise:
      "You will understand why your memory is a living draft you rewrite with each recall, not a recording you replay — and why that is, quietly, a kind of freedom.",
    question: "Why do my memories change over time, even the ones I'm certain about?",
    aha: "Every memory you recall is also a memory you rewrite.",
    misconception: "My memories are fixed recordings of what really happened.",
    correction: "Remembering reconstructs and re-saves a memory, so it quietly changes each time you revisit it.",
    difficulty: "Intermediate",
    level: 2,
    metaphors: ["re-saved-document", "story-retold/fingerprint", "draft-not-stone"],
    prerequisites: [{ slug: "why-certain-memories-return-without-warning", type: "required" }],
    keywords: ["memory", "reconsolidation", "reconstruction", "flashbulb", "false-memory"],
    overlapsWith: [
      { slug: "why-certain-memories-return-without-warning", score: 20, note: "same branch (Memory), different mechanism: consolidation/return vs reconstruction/change" },
    ],
  },
  {
    slug: "why-you-walk-into-a-room-and-forget-why",
    branch: "Memory",
    primaryConcept: "Context-dependent memory / encoding specificity (the doorway effect)",
    mechanism: "Encoding specificity — a memory is bound to the context it formed in; crossing a boundary closes the mental scene and strands the cue",
    readerTransformation:
      "Memory is stored in the bond between you and the place or state you formed it in — change the context and the cue can vanish.",
    promise:
      "You will understand why memory is tied to place and state — and why simply walking through a doorway can erase the very thought you carried toward it.",
    question: "Why do I forget what I came for the moment I change rooms?",
    aha: "You didn't lose the thought — you left it in the other room.",
    misconception: "Forgetting why I walked in means my memory is slipping.",
    correction: "Your memory filed the thought against the room you were in; you simply walked out of its filing cabinet.",
    difficulty: "Beginner",
    level: 3,
    metaphors: ["doorway-as-boundary", "thought-left-in-the-room", "context-as-cue"],
    prerequisites: [{ slug: "why-certain-memories-return-without-warning", type: "recommended" }],
    keywords: ["memory", "context-dependent", "encoding-specificity", "doorway-effect", "state-dependent"],
  },
  {
    slug: "why-forgetting-is-a-feature-not-a-failure",
    branch: "Memory",
    primaryConcept: "Adaptive forgetting / memory as curation",
    mechanism: "Adaptive forgetting — the brain actively prunes and lets detail decay to keep the useful gist accessible",
    readerTransformation:
      "Forgetting is the mind curating — clearing the irrelevant so the meaningful stays reachable; a mind that kept everything could find nothing.",
    promise:
      "You will understand that forgetting is not your memory failing but your mind curating — protecting the signal by shedding the noise.",
    question: "Why do I keep forgetting things, and does it mean my memory is getting worse?",
    aha: "A mind that forgot nothing would be a mind that could find nothing.",
    misconception: "Forgetting means my memory is getting worse.",
    correction: "Forgetting is one of the ways the brain prioritizes what remains useful.",
    difficulty: "Beginner",
    level: 4,
    metaphors: ["pruning", "library-no-catalog", "clearing-the-desk"],
    prerequisites: [{ slug: "why-certain-memories-return-without-warning", type: "recommended" }],
    keywords: ["forgetting", "adaptive-forgetting", "memory-curation", "gist", "decay"],
  },
  {
    slug: "why-you-feel-watched-more-than-you-are",
    branch: "Social",
    primaryConcept: "Spotlight effect / egocentric bias",
    mechanism: "Spotlight effect — being the center of your own experience makes you overestimate how much others notice and judge you",
    readerTransformation:
      "The audience you feel watching and judging you is mostly imaginary — everyone is too busy being the center of their own world to scrutinize yours.",
    promise:
      "You will understand why you feel watched and judged far more than you actually are — and how much freedom hides on the other side of seeing it.",
    question: "Why do I feel everyone notices my mistakes when they barely do?",
    aha: "Everyone feels watched, which is exactly why almost no one is watching.",
    misconception: "People noticed my mistake and are still thinking about it.",
    correction: "They're starring in their own movie, where you're a background extra — the spotlight you feel is your own, not theirs.",
    difficulty: "Beginner",
    level: 1,
    metaphors: ["spotlight/stage", "star-of-own-movie", "background-extra"],
    keywords: ["spotlight-effect", "egocentric-bias", "self-consciousness", "imaginary-audience"],
    overlapsWith: [
      { slug: "why-people-like-you-more-than-you-think", score: 18, note: "both: we overestimate others' negative judgment — but noticed-at-all vs liked-after-connecting" },
    ],
  },
  {
    slug: "why-people-like-you-more-than-you-think",
    branch: "Social",
    primaryConcept: "The liking gap",
    mechanism: "The liking gap — people underestimate how much others liked them because they hear their own inner critic and assume others share its verdict",
    readerTransformation:
      "The harsh post-conversation verdict is your own inner critic, not the other person's experience — which is usually far warmer than you assume.",
    promise:
      "You will understand why you leave conversations sure you were liked less than you were — and why the gap is almost always in your favour.",
    question: "Why am I so sure a conversation went badly when the other person enjoyed it?",
    aha: "The voice grading your conversation is one only you ever heard.",
    misconception: "That conversation was awkward; they probably didn't like me.",
    correction: "You're hearing your inner critic's review, not theirs — and theirs is usually much warmer than you'd guess.",
    difficulty: "Intermediate",
    level: 3,
    metaphors: ["inner-critic-review", "the-gap", "two-broadcasts"],
    prerequisites: [
      { slug: "why-you-feel-watched-more-than-you-are", type: "recommended" },
      { slug: "the-voice-that-questions-everything", type: "related" },
    ],
    keywords: ["liking-gap", "social-anxiety", "self-criticism", "conversation"],
  },
  {
    slug: "why-your-teenage-years-feel-larger-than-any-decade-since",
    branch: "Memory",
    primaryConcept: "Reminiscence bump / autobiographical memory",
    mechanism: "Reminiscence bump — events from ages ~10–30 are over-encoded because that window is dense with novel firsts and identity-forming moments",
    readerTransformation:
      "The outsized vividness of your youth is not nostalgia or proof life was better then — it's the brain encoding firsts and identity-forming moments more deeply.",
    promise:
      "You will understand why a handful of early years occupy so much of your memory and sense of self — and why that reflects how memory encodes novelty, not when life was best.",
    question: "Why do my teenage and early-adult years feel more vivid than entire decades since?",
    aha: "Your youth isn't more memorable because it was better — it's more memorable because it was first.",
    misconception: "My teenage years feel bigger because life was more meaningful then.",
    correction: "Those years are over-encoded because they were full of firsts and identity-forming moments — novelty, not superiority, makes them loom.",
    difficulty: "Intermediate",
    level: 5,
    metaphors: ["firsts-over-encoded", "soundtrack-of-a-life", "load-bearing-years"],
    prerequisites: [{ slug: "why-certain-memories-return-without-warning", type: "recommended" }],
    keywords: ["reminiscence-bump", "autobiographical-memory", "novelty", "identity", "nostalgia"],
  },
  {
    slug: "why-its-on-the-tip-of-your-tongue",
    branch: "Memory",
    primaryConcept: "Tip-of-the-tongue / retrieval failure",
    mechanism: "The memory is stored and available but the retrieval path is momentarily blocked — proving storage and retrieval are separate systems",
    readerTransformation:
      "Forgetting a word you 'know' proves the memory isn't gone — storage and retrieval are different, and only the access route is temporarily blocked.",
    promise:
      "You will understand why a word can be right there and out of reach at once — and why that maddening state is proof your memory is intact, not failing.",
    question: "Why can a word be on the tip of my tongue — known and unreachable at the same time?",
    aha: "Forgetting a word you know isn't the memory missing — it's the path to it briefly washed out.",
    misconception: "If I can't recall it, I must not really know it — my memory is failing.",
    correction: "Storage and retrieval are separate systems; the word is intact, only the route to it is momentarily blocked.",
    difficulty: "Beginner",
    level: 6,
    metaphors: ["blocked-path", "partial-access", "stuck-door"],
    prerequisites: [
      { slug: "why-certain-memories-return-without-warning", type: "recommended" },
      { slug: "why-you-walk-into-a-room-and-forget-why", type: "related" },
    ],
    keywords: ["tip-of-the-tongue", "retrieval-failure", "storage-vs-retrieval", "recall"],
  },
  {
    slug: "why-we-cant-stop-measuring-ourselves",
    branch: "Social",
    primaryConcept: "Social comparison theory",
    mechanism: "Social comparison — lacking an objective yardstick for our worth/ability, the mind automatically gauges itself against others (upward and downward)",
    readerTransformation:
      "Comparison isn't a moral failing but the social brain locating itself when no objective ruler exists; the problem isn't comparing, it's the reference point.",
    promise:
      "You will understand why the mind compulsively measures itself against others — and why that gauge, useful as it is, misleads you the moment its reference point is curated.",
    question: "Why can't I stop comparing myself to other people, even when I know it's unfair?",
    aha: "Comparison isn't evidence you're failing — it's one of the ways the social brain figures out where it stands.",
    misconception: "Comparing myself to others is a character flaw I should just stop.",
    correction: "Comparison is an automatic gauge for locating yourself when there's no objective measure — the fix isn't to stop, but to choose fairer reference points.",
    difficulty: "Beginner",
    level: 2,
    metaphors: ["internal-yardstick", "no-objective-scale", "rigged-reference-point"],
    prerequisites: [
      { slug: "why-you-feel-watched-more-than-you-are", type: "recommended" },
      { slug: "you-are-not-behind-you-are-comparing-drafts", type: "related" },
    ],
    keywords: ["social-comparison", "upward-comparison", "reference-point", "self-evaluation"],
  },
  {
    slug: "why-loneliness-hurts-like-hunger",
    branch: "Social",
    primaryConcept: "Loneliness as a biological social-need signal",
    mechanism: "Loneliness operates like hunger/thirst — an aversive signal evolved to flag a deficit in connection and motivate repair",
    readerTransformation:
      "Loneliness isn't evidence something is wrong with you but a biological alarm, like hunger, signalling an unmet need for connection and pushing you to seek it.",
    promise:
      "You will understand that loneliness is a signal, not a verdict — the social equivalent of hunger, telling you about a need, not about your worth.",
    question: "Why does loneliness hurt so physically, and what is it actually telling me?",
    aha: "Loneliness is to connection what hunger is to food — a signal of need, not a sign of failure.",
    misconception: "Feeling lonely means I'm unlikable or have failed at relationships.",
    correction: "Loneliness is an evolved alarm flagging an unmet need for connection — like hunger flags an empty stomach — not a verdict on your worth.",
    difficulty: "Beginner",
    level: 4,
    metaphors: ["hunger-thirst-signal", "alarm-not-verdict", "social-appetite"],
    prerequisites: [
      { slug: "the-root-of-most-fear", type: "related" },
      { slug: "why-we-feel-so-separate", type: "related" },
    ],
    keywords: ["loneliness", "social-pain", "belonging", "social-homeostasis", "connection"],
  },
  {
    slug: "why-you-forget-the-thing-you-meant-to-do",
    branch: "Memory",
    primaryConcept: "Prospective memory / remembering to remember",
    mechanism: "Prospective memory — remembering a future intended action is a distinct system that relies on a cue firing at the right moment, not on retrospective recall",
    readerTransformation:
      "Forgetting to do the thing you meant to do isn't general forgetfulness — it's a separate memory system that depends on a cue arriving at the right moment, so the fix is an external trigger, not more willpower.",
    promise:
      "You will understand why remembering to DO something is a different skill from remembering facts — and why the fix is a well-placed cue, not trying harder.",
    question: "Why do I forget to do the thing I clearly intended to do?",
    aha: "Remembering to remember is its own system — and it runs on cues, not willpower.",
    misconception: "Forgetting to do things means I'm careless or unreliable.",
    correction: "Prospective memory depends on a cue firing at the right moment — so the fix is to place the cue in your path, not to resolve to try harder.",
    difficulty: "Beginner",
    level: 7,
    metaphors: ["note-to-future-self", "cue-that-must-fire", "intention-asleep"],
    prerequisites: [
      { slug: "why-its-on-the-tip-of-your-tongue", type: "related" },
      { slug: "why-you-walk-into-a-room-and-forget-why", type: "related" },
    ],
    keywords: ["prospective-memory", "intention", "cue", "reminder", "future-action"],
  },
  {
    slug: "why-the-memory-you-trust-most-can-mislead-you",
    branch: "Memory",
    primaryConcept: "Flashbulb memory / confidence is not accuracy",
    mechanism: "Flashbulb memory — emotional arousal inflates a memory's vividness and felt certainty without improving its accuracy, so it drifts like any other while confidence stays high",
    readerTransformation:
      "Your most vivid, certain memories of big emotional events are not your most accurate — emotion manufactures a confidence the accuracy never earned.",
    promise:
      "You will understand why your most vivid, certain memories are not your most accurate ones — and why confidence and accuracy in memory are two different things.",
    question: "Why do my most vivid, certain memories sometimes turn out to be wrong?",
    aha: "How sure you feel about a memory is no measure of how accurate it is.",
    misconception: "If I remember it vividly and feel certain, it must be accurate.",
    correction: "Vividness and confidence are produced by emotion, not accuracy — flashbulb memories drift like any other while the feeling of certainty stays high.",
    difficulty: "Intermediate",
    level: 8,
    metaphors: ["vivid-false-witness", "certainty-not-proof", "illusion-of-immunity"],
    prerequisites: [
      { slug: "why-your-memories-change-every-time-you-remember-them", type: "recommended" },
      { slug: "why-certain-memories-return-without-warning", type: "related" },
    ],
    keywords: ["flashbulb-memory", "confidence-accuracy", "vividness", "emotional-memory", "false-memory"],
    overlapsWith: [
      { slug: "why-your-memories-change-every-time-you-remember-them", score: 20, note: "both: vivid memories are unreliable — but emotion-inflates-confidence vs recall-rewrites" },
    ],
  },
  {
    slug: "why-we-judge-others-by-their-worst-moment",
    branch: "Social",
    primaryConcept: "Fundamental attribution error / actor-observer asymmetry",
    mechanism: "FAE — we explain others' behaviour by their character but our own by circumstance, because we see our own situation from inside and theirs only from outside",
    readerTransformation:
      "When someone acts badly we read it as who they are, but the same act in ourselves we read as the situation — and that asymmetry, not their actual character, drives much of how harshly we judge people.",
    promise:
      "You will understand why you judge others by their behaviour and yourself by your circumstances — and how that single asymmetry quietly fuels most of our harshest judgments.",
    question: "Why do I assume the worst about a stranger's behaviour but excuse the same behaviour in myself?",
    aha: "You judge others by their behaviour and yourself by your situation — because only your own situation is visible to you.",
    misconception: "When someone acts badly, it reveals their true character.",
    correction: "You're seeing their action without their situation — the same behaviour you'd explain by circumstance in yourself, you explain by character in them.",
    difficulty: "Intermediate",
    level: 5,
    metaphors: ["inside-view-vs-outside-view", "situation-you-cant-see", "one-frame-of-the-film"],
    prerequisites: [
      { slug: "why-people-like-you-more-than-you-think", type: "related" },
    ],
    keywords: ["fundamental-attribution-error", "actor-observer", "character-vs-situation", "judgment", "empathy"],
  },
  {
    slug: "why-you-catch-the-mood-of-the-room",
    branch: "Social",
    primaryConcept: "Emotional contagion",
    mechanism: "Emotional contagion — we automatically mimic others' expressions, postures and tones, and that mimicry feeds back into our own feelings, so moods transmit between people",
    readerTransformation:
      "You don't just observe others' moods, you catch them — through automatic mimicry that feeds back into your own state — which is why a room's atmosphere can become yours without a word.",
    promise:
      "You will understand why other people's moods are quietly contagious — and why the room you sit in can change how you feel without anyone saying anything.",
    question: "Why do I absorb the mood of the people and rooms around me?",
    aha: "You don't just witness other people's moods — your body quietly rehearses them until they become your own.",
    misconception: "My moods come entirely from inside me.",
    correction: "Much of your mood is caught, not generated — automatic mimicry of those around you feeds back into how you feel.",
    difficulty: "Beginner",
    level: 6,
    metaphors: ["mood-as-current", "catching-a-feeling", "body-rehearses"],
    prerequisites: [
      { slug: "why-we-feel-so-separate", type: "related" },
    ],
    keywords: ["emotional-contagion", "mimicry", "mood", "atmosphere", "mirroring"],
  },
  {
    slug: "why-we-trust-people-who-are-like-us",
    branch: "Social",
    primaryConcept: "In-group bias / similarity bias",
    mechanism: "Familiarity and perceived similarity were evolutionary cues for safety and cooperation, so the mind converts 'feels familiar' into a feeling of trust before reasoning evaluates evidence",
    readerTransformation:
      "Trust often begins with familiarity rather than evidence — and seeing that lets you tell genuine, earned trust apart from the automatic comfort of similarity.",
    promise:
      "You will understand why trust often begins with familiarity rather than objective evidence — and why recognizing this helps you make wiser judgments without becoming distrustful.",
    question: "Why can a single shared experience make a stranger feel familiar — and trustworthy?",
    aha: "Trust often begins with familiarity. Wisdom begins when familiarity is followed by understanding.",
    misconception: "Trust is purely a rational evaluation of another person's character.",
    correction: "Initial trust is often shaped by familiarity and perceived similarity before conscious reasoning evaluates the evidence.",
    difficulty: "Intermediate",
    level: 7,
    metaphors: ["familiarity-as-open-door", "comfort-is-not-proof", "minds-opening-guess"],
    prerequisites: [
      { slug: "why-we-feel-so-separate", type: "related" },
      { slug: "why-we-cant-stop-measuring-ourselves", type: "related" },
    ],
    keywords: ["in-group-bias", "similarity-bias", "trust", "familiarity", "cooperation"],
  },
  {
    slug: "why-some-decisions-feel-impossible",
    branch: "Decision",
    primaryConcept: "Opportunity cost & decision conflict",
    mechanism:
      "Every meaningful choice forecloses alternatives; the mind weighs not only what will be gained but what will no longer be possible, and that internal comparison — felt as the loss of imagined futures — is what creates decision conflict",
    readerTransformation:
      "Some decisions stay difficult even after careful thought not because you haven't found the right answer, but because every meaningful choice asks you to give up something valuable — your mind is trying to protect several futures that all matter to you.",
    promise:
      "You will understand why some decisions remain difficult even after you know your options — and why that difficulty often reflects what each option means, not a failure to decide.",
    question: "Why do some decisions feel impossible even after we've carefully considered them?",
    aha: "The hardest part of many decisions isn't choosing a future — it's saying goodbye to the futures you won't live.",
    misconception: "Difficult decisions happen because we don't yet know the right answer.",
    correction:
      "Many decisions stay difficult because every meaningful choice closes possibilities as well as opening them — the weight is the grief of letting go, not a lack of clarity.",
    difficulty: "Intermediate",
    level: 4,
    metaphors: ["two-futures", "closing-door", "fork-in-path", "goodbye"],
    prerequisites: [
      { slug: "why-the-mind-prefers-certainty", type: "related" },
      { slug: "the-courage-to-not-know", type: "related" },
    ],
    keywords: ["opportunity-cost", "decision-conflict", "choices", "trade-off", "letting-go"],
    overlapsWith: [
      { slug: "the-future-you-had-to-let-go-of", score: 18, note: "both touch grieving an unlived future — but pre-decision conflict (opportunity cost) vs post-setback grief in Recovery" },
    ],
  },
  {
    slug: "why-we-regret-the-paths-we-never-took",
    branch: "Decision",
    primaryConcept: "Counterfactual thinking",
    mechanism:
      "After significant decisions the brain automatically constructs alternative versions of reality (what-if scenarios); this aids learning and planning, but the simulated alternative omits the ordinary days, trade-offs and frustrations every real life carries, so it seems more perfect than it would have been",
    readerTransformation:
      "When you keep wondering whether another choice would have made everything better, your mind is comparing your lived reality against an imagined version that has never been tested by real life — the alternative is an incomplete simulation, not evidence of a better life.",
    promise:
      "You will understand why imagined alternatives often feel more appealing than lived reality — and why that doesn't mean your decision was wrong.",
    question: "Why does the mind keep returning to lives we never actually lived?",
    aha: "The paths we never walked often seem perfect because imagination never had to live their ordinary days.",
    misconception: "If I keep imagining another path, it must have been the better one.",
    correction:
      "The mind naturally constructs alternative futures after important decisions; those imagined futures are useful for reflection but are incomplete simulations — edited to omit the difficult, ordinary days — not evidence of a better life.",
    difficulty: "Intermediate",
    level: 5,
    metaphors: ["untested-road", "edited-story", "missing-ordinary-days", "trailer-vs-life"],
    prerequisites: [
      { slug: "why-some-decisions-feel-impossible", type: "recommended" },
      { slug: "why-the-mind-prefers-certainty", type: "related" },
    ],
    keywords: ["counterfactual-thinking", "regret", "what-if", "simulation", "roads-not-taken"],
    overlapsWith: [
      { slug: "why-some-decisions-feel-impossible", score: 15, note: "companion pieces: the difficulty of choosing (before) vs the regret after the choice (after) — different mechanisms" },
    ],
  },
  {
    slug: "why-losing-feels-more-powerful-than-winning",
    branch: "Decision",
    primaryConcept: "Loss aversion",
    mechanism:
      "The brain experiences the emotional impact of losing something as stronger than the pleasure of gaining something of similar value, likely because overlooking a loss or threat was historically costlier than missing a comparable gain; this asymmetry shapes everyday choices below awareness",
    readerTransformation:
      "When you're afraid of making the wrong choice or find letting go strangely hard, your mind is giving greater emotional weight to potential losses than to equivalent gains — an inherited tilt in the scale, not a personal weakness, that quietly shapes choices even when outcomes are balanced.",
    promise:
      "You will understand why letting go often feels harder than moving forward — and why this tendency is a built-in feature of human decision-making rather than a personal weakness.",
    question: "Why does losing something feel more powerful than gaining something of equal value?",
    aha: "The mind feels the pain of losing more intensely than the joy of gaining — so letting go rarely feels like a fair trade, even when it is.",
    misconception: "People make decisions by evaluating gains and losses objectively.",
    correction:
      "The mind usually treats losses as more emotionally significant than equivalent gains, and this asymmetry quietly shapes choices even when the objective outcomes are balanced.",
    difficulty: "Beginner",
    level: 6,
    metaphors: ["tilted-scale", "heavier-loss", "closed-hand", "old-sweater"],
    prerequisites: [
      { slug: "why-some-decisions-feel-impossible", type: "related" },
      { slug: "why-we-regret-the-paths-we-never-took", type: "related" },
    ],
    keywords: ["loss-aversion", "behavioral-economics", "letting-go", "gain-vs-loss", "sunk-cost"],
    overlapsWith: [
      { slug: "why-one-difficult-moment-can-overshadow-an-entire-day", score: 18, note: "both: the mind weights the negative more heavily — but loss aversion in decision-making vs negativity bias in emotional memory" },
    ],
  },
  {
    slug: "why-we-become-more-certain-after-we-choose",
    branch: "Decision",
    primaryConcept: "Choice-supportive bias",
    mechanism:
      "After a decision, people remember and evaluate the chosen option more favorably and the rejected alternatives less favorably, reshaping memory and evaluation to build a coherent narrative and reduce lingering conflict — distinct from cognitive dissonance (resolving conflicting beliefs) and from counterfactual simulation",
    readerTransformation:
      "Your growing certainty after a choice isn't only new evidence that you chose correctly — part of it is the mind reshaping past choices into a coherent story, brightening the chosen path in memory and dimming the alternatives, which is what lets you commit and move forward.",
    promise:
      "You will understand why certainty often grows after a decision — not always because new evidence appeared, but because the mind naturally organizes experience into a consistent story.",
    question: "Why does a decision feel more right the longer we live with it, even when nothing new has confirmed it?",
    aha: "We don't just make decisions — we gradually build the stories that make those decisions feel like our own.",
    misconception: "Growing certainty always means a decision was objectively the best one.",
    correction:
      "After choosing, the mind reshapes memories and evaluations to support a coherent narrative, making the chosen path feel increasingly right — coherence we build, not always confirmation we received.",
    difficulty: "Intermediate",
    level: 7,
    metaphors: ["brightening-chosen-path", "story-made-home", "fading-alternative", "house-becomes-home"],
    prerequisites: [
      { slug: "why-some-decisions-feel-impossible", type: "recommended" },
      { slug: "why-we-regret-the-paths-we-never-took", type: "related" },
      { slug: "why-losing-feels-more-powerful-than-winning", type: "related" },
    ],
    keywords: ["choice-supportive-bias", "decision-confidence", "coherence", "post-decision", "narrative"],
    overlapsWith: [
      { slug: "the-stories-we-tell-about-ourselves", score: 16, note: "both involve narrative coherence — but self-schemas/identity vs the specific post-decision reshaping of one choice's memory" },
      { slug: "why-we-regret-the-paths-we-never-took", score: 12, note: "both are post-decision — counterfactual simulation of unlived paths vs reshaping memory of the path taken" },
    ],
  },

  // ───────────────────────── Learning (how the mind acquires) ──────────────
  {
    slug: "why-we-learn-faster-when-we-struggle",
    branch: "Learning",
    primaryConcept: "Desirable difficulties",
    mechanism:
      "Effortful retrieval, spacing and interleaving feel slower and harder in the moment but produce stronger, more durable learning than smooth rereading, which builds recognition and a feeling of fluency that is mistaken for mastery; the struggle to retrieve is itself the act that consolidates learning",
    readerTransformation:
      "The study methods that feel hard and slow — closing the book to test yourself, spacing practice out, struggling to reconstruct — are the ones that actually build durable learning; easy, fluent study feels like mastery but fades, because you've been trusting recognition instead of retrieval.",
    promise:
      "You will understand why learning that feels harder and slower often lasts longer — and why the ease you instinctively chase is frequently what stands between you and real understanding.",
    question: "Why does the studying that feels easiest leave us with the least, while the harder, slower kind lasts?",
    aha: "Ease is the feeling of already knowing; effort is the feeling of learning happening — and we keep mistaking the first for progress and the second for failure.",
    misconception: "If learning feels smooth and easy, it's going well; if it feels hard and slow, I'm doing it wrong.",
    correction:
      "Fluency is recognition, not retrieval — the conditions that make learning feel difficult (effortful recall, spacing, interleaving) are very often the ones that make it durable; the productive struggle is the learning, not an obstacle to it.",
    difficulty: "Beginner",
    level: 1,
    metaphors: ["fluency-mirage", "recognition-vs-retrieval", "effort-that-lasts", "smooth-path-fades"],
    keywords: ["desirable-difficulties", "retrieval-practice", "spacing", "effortful-learning", "fluency-illusion"],
  },
  {
    slug: "why-naming-a-feeling-changes-it",
    branch: "Emotion",
    primaryConcept: "Affect labeling",
    mechanism:
      "Putting a feeling into words engages language and prefrontal cognitive-control regions and dampens amygdala-driven emotional reactivity, so naming an emotion reduces its intensity without erasing it — the experience is organized and given an outline rather than expressed away or suppressed",
    readerTransformation:
      "When you don't know what's wrong, your mind often experiences the emotion differently once it becomes understandable enough to name; an accurate word lets the brain organize a vague, overwhelming sensation into something it can hold and think about, changing your relationship to the feeling rather than the feeling itself.",
    promise:
      "You will understand why simply finding the right words for an emotion can change how that emotion is experienced.",
    question: "Why can simply naming a feeling change the experience of having it?",
    aha: "An unnamed emotion can feel like chaos; a named one becomes something the mind can begin to understand — and a surprising amount of the distress was the not-knowing, not the feeling.",
    misconception: "Talking about emotions creates or strengthens them.",
    correction:
      "Giving an emotion an accurate name helps the brain organize and process the experience rather than leaving it vague and overwhelming — it changes your relationship to the feeling, not the situation that caused it.",
    difficulty: "Beginner",
    level: 2,
    metaphors: ["naming-gives-shape", "word-as-handle", "tangle-to-thread", "named-not-erased"],
    prerequisites: [
      { slug: "the-problem-was-never-the-mirror", type: "related" },
      { slug: "neti-neti-you-are-not-every-thought-you-think", type: "related" },
    ],
    keywords: ["affect-labeling", "emotional-processing", "naming-emotions", "amygdala", "emotional-awareness"],
    overlapsWith: [
      { slug: "why-the-mind-creates-stress", score: 8, note: "minimal — both touch emotional experience, but affect labeling (language organizes feeling) vs the stress-response mechanism" },
    ],
  },
  {
    slug: "the-courage-to-create-before-anyone-believes",
    branch: "Biography",
    primaryConcept: "Meaning is independent of recognition",
    mechanism:
      "Recognition and meaning are distinct: the value of meaningful work lives in the doing and in who it forms you into, not in whether or when it is witnessed; external recognition is an unpredictable signal about attention and timing, so it cannot be the measure of whether work matters",
    readerTransformation:
      "Your work still matters even if very few people see it today; recognition and meaning are not the same thing, and creating from conviction has value before — and whether or not — the world ever notices, because the work is also forming the person who makes it.",
    promise:
      "You will understand how to keep doing meaningful work when almost nobody notices — by seeing that recognition and meaning were never the same thing.",
    question: "How do you continue meaningful work when almost nobody notices?",
    aha: "The work was already what it was before anyone agreed it was anything — recognition changes the world's relationship to it, never its worth.",
    misconception: "If almost nobody notices what I'm building, it doesn't really matter yet — recognition is what will make it count.",
    correction:
      "Recognition is an unpredictable signal about attention, not a verdict on worth; meaningful work has value in the making and in who it forms you into, independent of whether it is ever seen.",
    difficulty: "Beginner",
    metaphors: ["room-nobody-watches", "conviction-vs-applause", "quiet-craft", "work-makes-the-maker"],
    keywords: ["recognition", "invisible-work", "conviction", "craftsmanship", "van-gogh"],
    overlapsWith: [
      { slug: "success-is-not-the-same-as-meaning", score: 18, note: "kin but distinct: success≠meaning is about climbing the wrong mountain (alignment); this is meaning≠recognition (being unseen while on the right one)" },
      { slug: "jk-rowling-the-years-nobody-saw", score: 15, note: "both on unseen work — but invisible-phase-as-where-real-work-happens (prelude to success) vs meaning has value whether or not recognition ever comes" },
    ],
  },

];

export const curriculumBySlug: Record<string, CurriculumEntry> = Object.fromEntries(
  curriculum.map((e) => [e.slug, e]),
);
