"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/context/AppContext";
import { categoryBySlug } from "@/data/categories";
import { planById } from "@/data/plans";
import { feedbackTypes, cancelReasons, mockPayments } from "@/data/account";
import { Button, ButtonLink } from "@/components/ui/Button";
import { cx } from "@/lib/cx";
import type { User } from "@/lib/types";

export type AccountTab = "profile" | "membership" | "payments" | "feedback";

const TABS: { key: AccountTab; label: string }[] = [
  { key: "profile", label: "Profile" },
  { key: "membership", label: "Membership" },
  { key: "payments", label: "Payments" },
  { key: "feedback", label: "Send a note" },
];

const DAY = 86_400_000;
const CYCLE = 30 * DAY;

function fmtDate(ts: number): string {
  try {
    return new Date(ts).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "—";
  }
}

function greeting(): string {
  const h = new Date().getHours();
  if (h < 5) return "Still up";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  if (h < 21) return "Good evening";
  return "Winding down";
}

interface MembershipInfo {
  paid: boolean;
  /** A one-time Lifetime plan — no period, no countdown. */
  forever?: boolean;
  cancelled?: boolean;
  periodStart?: number;
  periodEnd?: number;
  daysLeft?: number;
  progress?: number;
}

function membershipInfo(user: User | null): MembershipInfo {
  if (!user || user.plan === "free") return { paid: false };
  // Unlock and Lifetime are one-time and forever — no period or countdown.
  if (user.plan === "lifetime" || user.plan === "unlock") {
    return {
      paid: true,
      forever: true,
      cancelled: user.membershipStatus === "cancelled",
    };
  }
  const cycle = user.plan === "annual" ? 365 * DAY : CYCLE;
  const since = user.memberSince ?? Date.now();
  const now = Date.now();
  const cyclesPassed = Math.max(0, Math.floor((now - since) / cycle));
  const periodStart = since + cyclesPassed * cycle;
  const periodEnd = periodStart + cycle;
  const daysLeft = Math.max(0, Math.ceil((periodEnd - now) / DAY));
  const progress = Math.min(1, Math.max(0, (now - periodStart) / cycle));
  return {
    paid: true,
    forever: false,
    cancelled: user.membershipStatus === "cancelled",
    periodStart,
    periodEnd,
    daysLeft,
    progress,
  };
}

export function Account({ initialTab = "profile" }: { initialTab?: AccountTab }) {
  const { user, hydrated, path, logout, cancelMembership, resumeMembership } =
    useApp();

  const [tab, setTab] = useState<AccountTab>(initialTab);

  // Feedback form
  const [fbType, setFbType] = useState<string | null>(null);
  const [fbRating, setFbRating] = useState(0);
  const [fbMsg, setFbMsg] = useState("");
  const [fbSent, setFbSent] = useState(false);

  // Cancel flow
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState<string | null>(null);
  const [cancelMsg, setCancelMsg] = useState("");
  const [cancelDone, setCancelDone] = useState(false);

  const mi = useMemo(() => membershipInfo(user), [user]);
  const currentPath = path ? categoryBySlug[path] : null;

  // Avoid a hydration flash — wait for persisted state to settle.
  if (!hydrated) {
    return <div className="mx-auto max-w-6xl px-5 py-28 sm:px-8" />;
  }

  // A warm gate when no one's signed in.
  if (!user) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-5 py-28 text-center sm:py-36">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-amber font-serif text-xl font-medium text-paper-warm">
          T
        </span>
        <h1 className="mt-7 text-balance text-3xl sm:text-4xl">
          Your account is private.
        </h1>
        <p className="mt-4 text-pretty text-lg leading-relaxed text-brown-soft">
          Sign in to see your profile, membership, payments, and to send us a
          note.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/login" variant="primary" size="lg">
            Sign in
          </ButtonLink>
          <ButtonLink href="/signup" variant="soft" size="lg">
            Make a corner
          </ButtonLink>
        </div>
      </div>
    );
  }

  const plan = planById[user.plan];
  const first = user.name.split(" ")[0];
  const providerLabel =
    user.provider === "google"
      ? "Signed in with Google"
      : "Signed in with email";

  function openCancel() {
    setCancelReason(null);
    setCancelMsg("");
    setCancelDone(false);
    setCancelOpen(true);
  }
  function confirmCancel() {
    cancelMembership();
    setCancelDone(true);
  }
  function submitFeedback(e: React.FormEvent) {
    e.preventDefault();
    if (!fbMsg.trim()) return;
    setFbSent(true);
  }

  const cancelEffective =
    mi.paid && !mi.forever
      ? fmtDate(mi.periodEnd!)
      : "the end of your period";

  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
      <span className="font-mono text-[0.72rem] uppercase tracking-[0.22em] text-amber">
        Account
      </span>
      <h1 className="mt-3 text-balance text-4xl leading-tight sm:text-5xl">
        {greeting()}, {first}.
      </h1>

      <div className="mt-12 grid gap-10 lg:grid-cols-[210px_1fr]">
        {/* Rail */}
        <nav className="flex gap-2 overflow-x-auto lg:flex-col lg:gap-1">
          {TABS.map((t) => {
            const on = tab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                aria-current={on ? "page" : undefined}
                className={cx(
                  "shrink-0 rounded border px-4 py-2.5 text-left font-serif text-[0.95rem] transition-colors duration-300 lg:shrink",
                  on
                    ? "border-line bg-paper text-brown"
                    : "border-transparent text-brown-soft hover:bg-paper-warm hover:text-brown",
                )}
              >
                {t.label}
              </button>
            );
          })}
          <button
            onClick={logout}
            className="mt-2 shrink-0 px-4 py-2.5 text-left font-mono text-[0.66rem] uppercase tracking-[0.1em] text-brown-faint transition-colors hover:text-amber lg:shrink"
          >
            Sign out
          </button>
        </nav>

        {/* Panel */}
        <div>
          {tab === "profile" && (
            <section>
              <h2 className="font-serif text-2xl text-brown">Profile</h2>
              <p className="mt-1.5 text-brown-soft">
                How we know you, and how the reading is tuned to you.
              </p>
              <div className="mt-7 flex items-center gap-5">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-amber font-serif text-2xl text-paper-warm">
                  {(user.name || "R").charAt(0).toUpperCase()}
                </span>
                <div>
                  <p className="font-serif text-xl text-brown">{user.name}</p>
                  <p className="mt-0.5 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-brown-faint">
                    {providerLabel} · {user.email || "—"}
                  </p>
                </div>
              </div>
              <div className="mt-8 grid gap-px overflow-hidden rounded border border-line bg-line sm:grid-cols-2">
                {[
                  { label: "Email", value: user.email || "—" },
                  {
                    label: "Sign-in method",
                    value: user.provider === "google" ? "Google" : "Email & password",
                  },
                  { label: "Plan", value: plan.name },
                  {
                    label: "Preferred path",
                    value: currentPath ? currentPath.name : "Open to all",
                  },
                  { label: "Reading language", value: "English (India)" },
                  { label: "Time zone", value: "IST · GMT+5:30" },
                ].map((row) => (
                  <div key={row.label} className="bg-paper p-6">
                    <p className="mark">{row.label}</p>
                    <p className="mt-2 font-serif text-lg text-brown">{row.value}</p>
                  </div>
                ))}
              </div>
              <p className="mt-5 font-serif text-sm italic text-brown-faint">
                Reading preferences are remembered from your mood and the path you
                walk most.
              </p>
            </section>
          )}

          {tab === "membership" && (
            <section>
              <h2 className="font-serif text-2xl text-brown">Membership</h2>
              <p className="mt-1.5 text-brown-soft">
                Open for as long as it helps. No streak to protect.
              </p>
              <div
                className={cx(
                  "mt-7 rounded border bg-paper-warm p-7",
                  mi.cancelled ? "border-amber-soft" : "border-line",
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-serif text-2xl text-brown">{plan.name}</p>
                    <p className="mt-0.5 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-brown-faint">
                      {mi.paid ? `${plan.price} · ${plan.cadence}` : "Free · always"}
                    </p>
                  </div>
                  <span
                    className={cx(
                      "rounded-full border px-3 py-1 font-mono text-[0.6rem] uppercase tracking-[0.14em]",
                      !mi.paid
                        ? "border-line bg-paper text-brown-soft"
                        : mi.cancelled
                          ? "border-amber/40 bg-amber/10 text-amber"
                          : "border-forest/40 bg-forest-soft/50 text-forest-deep",
                    )}
                  >
                    {!mi.paid ? "Free Reader" : mi.cancelled ? "Cancelled" : "Active"}
                  </span>
                </div>

                {mi.paid && !mi.forever && (
                  <>
                    <div className="mt-6 grid gap-px overflow-hidden rounded border border-line bg-line sm:grid-cols-3">
                      <div className="bg-paper p-5">
                        <p className="mark">This period</p>
                        <p className="mt-2 font-serif text-base text-brown">
                          {fmtDate(mi.periodStart!)} – {fmtDate(mi.periodEnd!)}
                        </p>
                      </div>
                      <div className="bg-paper p-5">
                        <p className="mark">Days remaining</p>
                        <p className="mt-2 font-serif text-2xl text-amber">
                          {mi.daysLeft}
                        </p>
                      </div>
                      <div className="bg-paper p-5">
                        <p className="mark">Access until</p>
                        <p className="mt-2 font-serif text-base text-brown">
                          {fmtDate(mi.periodEnd!)}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-line">
                      <div
                        className="h-full rounded-full bg-amber"
                        style={{ width: `${Math.round((mi.progress ?? 0) * 100)}%` }}
                      />
                    </div>
                  </>
                )}

                {mi.paid && mi.forever && (
                  <div className="mt-6 rounded border border-line bg-paper p-5 text-center">
                    <p className="mark">Access</p>
                    <p className="mt-2 font-serif text-xl text-amber">
                      Forever — the sanctuary stays open for good.
                    </p>
                  </div>
                )}

                <p className="mt-5 leading-relaxed text-brown-soft">
                  {!mi.paid
                    ? "You're on the free Reader plan — three full reads to begin. Become a Member whenever the library starts to feel like home."
                    : mi.cancelled
                      ? "Your membership is set to close. You keep everything until the date above, then you're back to the free Reader plan. Come back whenever you like."
                      : "Open and active. No streak to protect, no pressure — read at exactly the pace your life allows."}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {mi.paid && !mi.forever && !mi.cancelled && (
                    <Button variant="soft" size="sm" onClick={openCancel}>
                      Cancel membership
                    </Button>
                  )}
                  {mi.paid && mi.cancelled && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={resumeMembership}
                    >
                      Resume membership
                    </Button>
                  )}
                  {!mi.paid && (
                    <ButtonLink href="/subscribe" variant="primary" size="sm">
                      Become a Member
                    </ButtonLink>
                  )}
                  <button
                    onClick={() => setTab("payments")}
                    className="font-mono text-[0.66rem] uppercase tracking-[0.1em] text-amber transition-colors hover:text-amber-deep"
                  >
                    View payments →
                  </button>
                </div>
              </div>
            </section>
          )}

          {tab === "payments" && (
            <section>
              <h2 className="font-serif text-2xl text-brown">
                Payments &amp; receipts
              </h2>
              <p className="mt-1.5 text-brown-soft">
                A plain record of what you&apos;ve paid. Receipts whenever you need
                them.
              </p>
              {mi.paid ? (
                <div className="mt-7 overflow-hidden rounded border border-line">
                  {mockPayments.map((p, i) => (
                    <div
                      key={p.id}
                      className={cx(
                        "flex items-center justify-between gap-4 bg-paper px-6 py-5",
                        i > 0 && "border-t border-line",
                      )}
                    >
                      <div className="min-w-0">
                        <p className="font-serif text-lg text-brown">
                          {p.amount}{" "}
                          <span className="font-mono text-[0.66rem] text-brown-faint">
                            {p.currency}
                          </span>
                        </p>
                        <p className="mt-0.5 font-mono text-[0.66rem] uppercase tracking-[0.06em] text-brown-faint">
                          {p.date} · {p.plan}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-4">
                        <span
                          className={cx(
                            "rounded-full px-2.5 py-1 font-mono text-[0.6rem] uppercase tracking-[0.1em]",
                            p.status === "Failed"
                              ? "bg-amber/10 text-amber"
                              : "bg-forest-soft/50 text-forest-deep",
                          )}
                        >
                          {p.status}
                        </span>
                        {p.invoice ? (
                          <a
                            href={p.invoice}
                            onClick={(e) => e.preventDefault()}
                            className="font-mono text-[0.66rem] uppercase tracking-[0.06em] text-amber"
                          >
                            Receipt →
                          </a>
                        ) : (
                          <span className="font-mono text-[0.66rem] text-brown-faint">
                            —
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-7 rounded border border-dashed border-line bg-paper-warm px-7 py-10 text-center">
                  <p className="font-serif text-lg italic text-brown-soft">
                    No payments yet.
                  </p>
                  <p className="mt-2 text-sm text-brown-faint">
                    You&apos;re on the free Reader plan. Anything you pay will show
                    here, with receipts.
                  </p>
                </div>
              )}
            </section>
          )}

          {tab === "feedback" && (
            <section>
              <h2 className="font-serif text-2xl text-brown">Send a note</h2>
              <p className="mt-1.5 text-brown-soft">
                Not a support ticket — a note to the people who make this. We read
                every one.
              </p>
              {fbSent ? (
                <div className="mt-7 rounded border border-line bg-paper-warm px-7 py-10 text-center">
                  <span className="grid h-12 w-12 place-items-center justify-self-center rounded-full bg-amber font-serif text-xl text-paper-warm">
                    T
                  </span>
                  <p className="mt-4 font-serif text-xl text-brown">
                    Your note is on its way.
                  </p>
                  <p className="mt-2 font-serif text-sm italic text-brown-soft">
                    Thank you for taking the time. It genuinely helps.
                  </p>
                  <button
                    onClick={() => {
                      setFbSent(false);
                      setFbType(null);
                      setFbRating(0);
                      setFbMsg("");
                    }}
                    className="mt-5 font-mono text-[0.66rem] uppercase tracking-[0.1em] text-amber transition-colors hover:text-amber-deep"
                  >
                    Write another
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={submitFeedback}
                  className="mt-7 flex max-w-xl flex-col gap-6"
                >
                  <div>
                    <span className="mark">What&apos;s it about?</span>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {feedbackTypes.map((t) => {
                        const on = fbType === t.key;
                        return (
                          <button
                            key={t.key}
                            type="button"
                            onClick={() => setFbType(t.key)}
                            aria-pressed={on}
                            className={cx(
                              "rounded-full border px-4 py-1.5 font-serif text-sm transition-colors duration-300",
                              on
                                ? "border-brown bg-brown text-cream"
                                : "border-line bg-paper text-brown-soft hover:border-amber hover:text-amber",
                            )}
                          >
                            {t.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <span className="mark">
                      How are we doing?{" "}
                      <span className="normal-case tracking-normal text-brown-faint">
                        (optional)
                      </span>
                    </span>
                    <div className="mt-3 flex gap-2">
                      {[1, 2, 3, 4, 5].map((n) => {
                        const on = fbRating >= n;
                        return (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setFbRating(n)}
                            aria-label={`${n} of 5`}
                            className={cx(
                              "text-xl leading-none transition-colors",
                              on ? "text-clay" : "text-brown-faint hover:text-clay",
                            )}
                          >
                            {on ? "✦" : "✧"}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <label className="flex flex-col gap-2">
                    <span className="mark">Your note</span>
                    <textarea
                      value={fbMsg}
                      onChange={(e) => setFbMsg(e.target.value)}
                      rows={5}
                      placeholder="Say as much or as little as you like…"
                      className="resize-y rounded border border-line bg-paper-warm px-4 py-3 font-serif text-brown outline-none transition-colors placeholder:text-brown-faint focus:border-amber"
                    />
                  </label>

                  <div className="flex items-center gap-4">
                    <Button type="submit" variant="primary" size="md" disabled={!fbMsg.trim()}>
                      Send note
                    </Button>
                    {!fbType && (
                      <span className="font-mono text-[0.66rem] text-brown-faint">
                        Pick what it&apos;s about, then write away.
                      </span>
                    )}
                  </div>
                </form>
              )}
            </section>
          )}
        </div>
      </div>

      {/* Cancel-membership modal — gentle, no hoops */}
      {cancelOpen && (
        <div
          onClick={() => setCancelOpen(false)}
          className="fixed inset-0 z-[75] grid place-items-center overflow-y-auto bg-brown/40 p-6 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-lg border border-line bg-cream p-7 shadow-lift sm:p-10"
          >
            {cancelDone ? (
              <div className="text-center">
                <span className="grid h-12 w-12 place-items-center justify-self-center rounded-full border border-line bg-paper font-serif text-xl text-amber">
                  T
                </span>
                <h3 className="mt-5 font-serif text-2xl text-brown">
                  Your membership is set to close.
                </h3>
                <p className="mt-3 leading-relaxed text-brown-soft">
                  You&apos;ll keep full access until{" "}
                  <span className="text-amber">{cancelEffective}</span>. After that
                  you&apos;re back to the free Reader plan — and welcome back any
                  time, no questions asked.
                </p>
                <Button
                  variant="primary"
                  size="md"
                  className="mt-6"
                  onClick={() => setCancelOpen(false)}
                >
                  Done
                </Button>
              </div>
            ) : (
              <>
                <span className="font-mono text-[0.66rem] uppercase tracking-[0.18em] text-amber">
                  Before you go
                </span>
                <h3 className="mt-3 font-serif text-2xl text-brown">
                  Cancel your membership?
                </h3>
                <p className="mt-3 leading-relaxed text-brown-soft">
                  No hoops, no guilt. You&apos;ll keep access until the end of the
                  period you&apos;ve already paid for. If you&apos;d tell us why, it
                  helps us do better.
                </p>
                <div className="mt-6">
                  <span className="mark">
                    Reason{" "}
                    <span className="normal-case tracking-normal text-brown-faint">
                      (optional)
                    </span>
                  </span>
                  <div className="mt-3 flex flex-col gap-2">
                    {cancelReasons.map((r) => {
                      const on = cancelReason === r;
                      return (
                        <button
                          key={r}
                          onClick={() => setCancelReason(r)}
                          aria-pressed={on}
                          className={cx(
                            "flex items-center gap-3 rounded border px-4 py-2.5 text-left font-serif text-[0.95rem] transition-colors duration-300",
                            on
                              ? "border-line bg-paper text-brown"
                              : "border-line/60 text-brown hover:border-amber",
                          )}
                        >
                          <span
                            className={cx(
                              "h-3.5 w-3.5 shrink-0 rounded-full border",
                              on
                                ? "border-amber bg-amber ring-2 ring-inset ring-cream"
                                : "border-brown-faint",
                            )}
                          />
                          {r}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <label className="mt-5 flex flex-col gap-2">
                  <span className="mark">
                    Anything else?{" "}
                    <span className="normal-case tracking-normal text-brown-faint">
                      (optional)
                    </span>
                  </span>
                  <textarea
                    value={cancelMsg}
                    onChange={(e) => setCancelMsg(e.target.value)}
                    rows={3}
                    placeholder="We're listening."
                    className="resize-y rounded border border-line bg-paper-warm px-4 py-3 font-serif text-brown outline-none transition-colors placeholder:text-brown-faint focus:border-amber"
                  />
                </label>
                <p className="mt-4 text-sm text-brown-faint">
                  Access continues until{" "}
                  <span className="text-brown-soft">{cancelEffective}</span>.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button variant="soft" size="md" onClick={confirmCancel}>
                    Confirm cancellation
                  </Button>
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => setCancelOpen(false)}
                  >
                    Keep my membership
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
