import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import type { Category } from "@/lib/types";

const accentClasses: Record<Category["accent"], string> = {
  amber: "bg-amber-soft/30 text-amber-deep border-amber-soft/60",
  forest: "bg-forest-soft/60 text-forest-deep border-forest/30",
  clay: "bg-clay/12 text-clay border-clay/25",
  brown: "bg-brown-faint/15 text-brown-soft border-brown-faint/30",
};

// A soft, rounded label — category chips, mood tags, small badges.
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
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium tracking-wide",
        accentClasses[accent],
        className,
      )}
    >
      {children}
    </span>
  );
}
