import Link from "next/link";
import { clsx } from "clsx";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

const styles = {
  primary:
    "bg-[var(--color-sun)] text-[var(--color-ink)] hover:-translate-y-0.5 hover:shadow-[0_16px_30px_rgba(255,184,79,0.28)]",
  secondary:
    "border border-[var(--color-line)] bg-white/6 text-[var(--color-paper)] hover:bg-white/12",
  ghost: "text-[var(--color-paper)] hover:bg-white/6",
};

const sizes = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-5 py-3 text-sm",
  lg: "px-8 py-4 text-base font-bold",
  icon: "p-2.5 aspect-square",
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  href,
  children,
  ...props
}: ComponentPropsWithoutRef<"button"> & {
  variant?: keyof typeof styles;
  size?: keyof typeof sizes;
  href?: string;
  children?: ReactNode;
}) {
  const classes = clsx(
    "inline-flex items-center justify-center rounded-full font-semibold transition duration-200 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]",
    styles[variant],
    sizes[size],
    className,
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}
