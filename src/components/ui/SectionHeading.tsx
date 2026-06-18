import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

// A calm section header: a small amber eyebrow, a serif title, and room to breathe.
export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "center",
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: "center" | "left";
  className?: string;
}) {
  return (
    <div
      className={cx(
        "flex flex-col gap-4",
        align === "center" ? "items-center text-center" : "items-start text-left",
        className,
      )}
    >
      {eyebrow && (
        <span className="inline-flex items-center gap-2.5 font-mono text-[0.72rem] uppercase tracking-[0.22em] text-amber">
          <span className="h-px w-6 bg-amber/50" />
          {eyebrow}
        </span>
      )}
      <h2 className="max-w-2xl text-balance text-3xl leading-tight sm:text-4xl md:text-[2.6rem]">
        {title}
      </h2>
      {intro && (
        <p className="max-w-xl text-pretty text-[1.05rem] leading-relaxed text-brown-soft">
          {intro}
        </p>
      )}
    </div>
  );
}
