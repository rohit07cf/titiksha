import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import type { Category } from "@/lib/types";
import { accentDot } from "@/data/categories";

// A printer's-mark label — mono, uppercase, with a small leading accent dot.
export function Tag({
  children,
  accent = "amber",
  className,
}: {
  children: ReactNode;
  accent?: Category["accent"];
  className?: string;
}) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-2 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-brown-soft",
        className,
      )}
    >
      <span
        aria-hidden
        className={cx("h-[7px] w-[7px] shrink-0 rounded-full", accentDot[accent])}
      />
      {children}
    </span>
  );
}
