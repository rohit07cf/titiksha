import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "@/lib/cx";

type Variant = "primary" | "soft" | "ghost" | "forest";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-500 ease-out focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.98]";

const variants: Record<Variant, string> = {
  // candlelit amber — the primary invitation
  primary:
    "bg-amber text-cream shadow-soft hover:bg-amber-deep hover:shadow-lift hover:-translate-y-0.5",
  // warm paper button with a soft border
  soft: "bg-paper text-brown border border-amber-soft/70 shadow-soft hover:border-amber hover:-translate-y-0.5",
  // quiet text button
  ghost: "text-brown-soft hover:text-brown hover:bg-paper-warm/70",
  // forest accent for secondary growth actions
  forest:
    "bg-forest text-cream shadow-soft hover:bg-forest-deep hover:shadow-lift hover:-translate-y-0.5",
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
