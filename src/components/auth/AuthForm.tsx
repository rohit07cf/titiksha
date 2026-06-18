"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { useApp } from "@/context/AppContext";
import { Button } from "@/components/ui/Button";

// A warm, low-pressure sign-in. Framed as "come on in," never "create an account."
export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const { login, signup, googleLogin } = useApp();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const isSignup = mode === "signup";

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    // TODO(auth): Replace with real authentication (verify credentials / create
    // the account server-side). For now we just remember the name locally.
    const friendlyName = name.trim() || email.split("@")[0] || "Friend";
    if (isSignup) signup(friendlyName, email.trim());
    else login(friendlyName, email.trim());
    router.push("/dashboard");
  }

  function onGoogle() {
    // TODO(auth): Swap for a real Google OAuth flow.
    googleLogin();
    router.push("/dashboard");
  }

  return (
    <div className="relative overflow-hidden">
      <div className="relative mx-auto flex max-w-md flex-col px-5 py-20 sm:py-28">
        <div className="text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center self-center rounded-full bg-amber font-serif text-xl font-medium text-paper-warm">
            T
          </span>
          <h1 className="mt-6 text-balance text-3xl sm:text-4xl">
            {isSignup ? "Make a corner." : "Welcome back."}
          </h1>
          <p className="mt-3 text-pretty text-brown-soft">
            {isSignup
              ? "Make a small, warm corner of Titiksha your own."
              : "The page is still open. Pick up where you left off."}
          </p>
        </div>

        <div className="mt-10 rounded border border-line bg-paper p-7 shadow-soft sm:p-9">
          {/* Google — a calm, single-tap way in */}
          <button
            type="button"
            onClick={onGoogle}
            className="flex w-full items-center justify-center gap-3 rounded border border-line bg-paper-warm px-4 py-3 font-serif text-[0.95rem] text-brown transition-colors hover:border-brown-faint"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
              <path
                fill="#4285F4"
                d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z"
              />
              <path
                fill="#34A853"
                d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.81.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 0 0 9 18z"
              />
              <path
                fill="#FBBC05"
                d="M3.97 10.72a5.4 5.4 0 0 1 0-3.44V4.95H.96a9 9 0 0 0 0 8.1l3.01-2.33z"
              />
              <path
                fill="#EA4335"
                d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58A9 9 0 0 0 .96 4.95l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58z"
              />
            </svg>
            {isSignup ? "Continue with Google" : "Sign in with Google"}
          </button>

          <div className="my-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-line" />
            <span className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-brown-faint">
              or with email
            </span>
            <span className="h-px flex-1 bg-line" />
          </div>

          <form onSubmit={onSubmit}>
          {isSignup && (
            <label className="mb-5 block">
              <span className="mb-2 block font-mono text-[0.68rem] uppercase tracking-[0.14em] text-brown-soft">
                What may we call you?
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your first name"
                className="w-full rounded border border-line bg-paper-warm px-4 py-3 text-brown outline-none transition-colors placeholder:text-brown-faint focus:border-amber"
              />
            </label>
          )}

          <label className="mb-5 block">
            <span className="mb-2 block font-mono text-[0.68rem] uppercase tracking-[0.14em] text-brown-soft">Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded border border-line bg-paper-warm px-4 py-3 text-brown outline-none transition-colors placeholder:text-brown-faint focus:border-amber"
            />
          </label>

          <label className="block">
            <span className="mb-2 block font-mono text-[0.68rem] uppercase tracking-[0.14em] text-brown-soft">Password</span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded border border-line bg-paper-warm px-4 py-3 text-brown outline-none transition-colors placeholder:text-brown-faint focus:border-amber"
            />
          </label>

          <Button type="submit" variant="primary" size="lg" className="mt-7 w-full">
            {isSignup ? "Create my quiet corner" : "Sign in"}
          </Button>

          <p className="mt-5 text-center font-serif text-xs italic text-brown-faint">
            This is a gentle prototype — no real account is created, and nothing
            leaves your device.
          </p>
          </form>
        </div>

        <p className="mt-7 text-center text-sm text-brown-soft">
          {isSignup ? "Already have a corner here? " : "New to Titiksha? "}
          <Link
            href={isSignup ? "/login" : "/signup"}
            className="font-medium text-amber underline-offset-4 hover:underline"
          >
            {isSignup ? "Sign in" : "Make one — it’s free"}
          </Link>
        </p>
      </div>
    </div>
  );
}
