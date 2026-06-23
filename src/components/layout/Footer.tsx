import Link from "next/link";
import { categories } from "@/data/categories";

// A calm footer — a soft goodbye, not a wall of links.
export function Footer() {
  return (
    <footer className="relative mt-24 border-t border-line bg-sand">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          {/* Brand + blessing */}
          <div className="max-w-sm">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-amber font-serif text-sm font-medium text-paper-warm">
                T
              </span>
              <span className="font-serif text-xl text-brown">Titiksha</span>
            </Link>
            <p className="mt-4 text-pretty leading-relaxed text-brown-soft">
              A quiet place to read your way back. Take your time here — the
              words will wait for you.
            </p>
            <p className="mt-6 font-serif text-lg italic text-amber">
              &ldquo;Rest is not the opposite of progress.&rdquo;
            </p>
          </div>

          {/* Recovery paths */}
          <div>
            <h3 className="mark">
              Recovery paths
            </h3>
            <ul className="mt-4 space-y-2.5">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/blog?path=${c.slug}`}
                    className="text-sm text-brown-soft transition-colors hover:text-amber"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Wander */}
          <div>
            <h3 className="mark">
              Wander
            </h3>
            <ul className="mt-4 space-y-2.5">
              <li>
                <Link href="/about" className="text-sm text-brown-soft transition-colors hover:text-amber">
                  About
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-sm text-brown-soft transition-colors hover:text-amber">
                  The Library
                </Link>
              </li>
              <li>
                <Link href="/subscribe" className="text-sm text-brown-soft transition-colors hover:text-amber">
                  Membership
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="text-sm text-brown-soft transition-colors hover:text-amber">
                  Your nook
                </Link>
              </li>
              <li>
                <Link href="/account" className="text-sm text-brown-soft transition-colors hover:text-amber">
                  Account
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-sm text-brown-soft transition-colors hover:text-amber">
                  Sign in
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 text-sm text-brown-faint sm:flex-row">
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.12em]">© {new Date().getFullYear()} Titiksha. Made gently.</p>
          <p className="font-serif italic">Read slowly. Breathe. You&apos;re doing better than you think.</p>
        </div>
      </div>
    </footer>
  );
}
