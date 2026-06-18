"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { useApp } from "@/context/AppContext";
import { Button } from "@/components/ui/Button";

// A warm, low-pressure sign-in. Framed as "come on in," never "create an account."
export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const { login, signup } = useApp();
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

        <form
          onSubmit={onSubmit}
          className="mt-10 rounded border border-line bg-paper p-7 shadow-soft sm:p-9"
        >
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
