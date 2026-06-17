"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cx } from "@/lib/cx";
import { useApp, FREE_READ_LIMIT } from "@/context/AppContext";
import { ButtonLink } from "@/components/ui/Button";

const links = [
  { href: "/blog", label: "Library" },
  { href: "/subscribe", label: "Membership" },
  { href: "/dashboard", label: "Your nook" },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, isSubscribed, freeReadsUsed, hydrated } = useApp();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const freeLeft = Math.max(0, FREE_READ_LIMIT - freeReadsUsed);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // close the mobile drawer whenever the route changes
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className={cx(
        "sticky top-0 z-40 transition-all duration-700",
        scrolled
          ? "border-b border-amber-soft/30 bg-cream/85 backdrop-blur-md"
          : "border-b border-transparent bg-transparent",
      )}
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        {/* Wordmark */}
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-amber/15 text-lg transition-transform duration-700 group-hover:rotate-6">
            🕯️
          </span>
          <span className="font-serif text-xl tracking-tight text-brown">
            Titiksha
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cx(
                "rounded-full px-4 py-2 text-sm transition-colors duration-300",
                pathname.startsWith(l.href)
                  ? "text-brown"
                  : "text-brown-soft hover:text-brown",
              )}
            >
              {l.label}
            </Link>
          ))}
        </div>

        {/* Right cluster */}
        <div className="hidden items-center gap-3 md:flex">
          {hydrated && !isSubscribed && (
            <span className="text-xs text-brown-faint">
              {freeLeft > 0
                ? `${freeLeft} free ${freeLeft === 1 ? "read" : "reads"} to enjoy`
                : "Your free reads are complete"}
            </span>
          )}
          {hydrated && user ? (
            <ButtonLink href="/dashboard" variant="soft" size="sm">
              {user.name.split(" ")[0]}
            </ButtonLink>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm text-brown-soft transition-colors hover:text-brown"
              >
                Sign in
              </Link>
              <ButtonLink href="/subscribe" variant="primary" size="sm">
                Become a Member
              </ButtonLink>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          onClick={() => setOpen((o) => !o)}
          className="grid h-10 w-10 place-items-center rounded-full text-brown md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          <span className="text-xl">{open ? "✕" : "☰"}</span>
        </button>
      </nav>

      {/* Mobile drawer */}
      <div
        className={cx(
          "overflow-hidden border-amber-soft/30 bg-cream/95 backdrop-blur-md transition-all duration-500 md:hidden",
          open ? "max-h-96 border-b" : "max-h-0",
        )}
      >
        <div className="flex flex-col gap-1 px-5 py-4">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-2xl px-4 py-3 text-brown-soft transition-colors hover:bg-paper-warm hover:text-brown"
            >
              {l.label}
            </Link>
          ))}
          <div className="mt-2 flex flex-col gap-2 border-t border-amber-soft/30 pt-4">
            {hydrated && user ? (
              <ButtonLink href="/dashboard" variant="soft">
                Your nook
              </ButtonLink>
            ) : (
              <>
                <ButtonLink href="/login" variant="ghost">
                  Sign in
                </ButtonLink>
                <ButtonLink href="/subscribe" variant="primary">
                  Become a Member
                </ButtonLink>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
