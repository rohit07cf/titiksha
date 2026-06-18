import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "@/lib/cx";

type Variant = "primary" | "soft" | "ghost" | "forest";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded font-serif font-medium transition-colors duration-300 ease-out focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60";

const variants: Record<Variant, string> = {
  // the oxblood seal — the primary invitation
  primary:
    "bg-amber text-paper-warm border border-amber hover:bg-amber-deep hover:border-amber-deep",
  // pressed-paper button with a hairline border
  soft: "bg-paper text-brown border border-line hover:border-amber hover:text-amber",
  // quiet text button
  ghost: "text-brown-soft hover:text-brown hover:bg-paper-warm",
  // sage accent for secondary growth actions
  forest:
    "bg-forest text-paper-warm border border-forest hover:bg-forest-deep hover:border-forest-deep",
};

const sizes: Record<Size, string> = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-3 text-[0.95rem]",
  lg: "px-8 py-4 text-base tracking-wide",
};

interface CommonProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...rest
}: CommonProps & ComponentProps<"button">) {
  return (
    <button className={cx(base, variants[variant], sizes[size], className)} {...rest}>
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  children,
  href,
  ...rest
}: CommonProps & ComponentProps<typeof Link>) {
  return (
    <Link
      href={href}
      className={cx(base, variants[variant], sizes[size], className)}
      {...rest}
    >
      {children}
    </Link>
  );
}
