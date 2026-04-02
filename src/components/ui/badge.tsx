import { clsx } from "clsx";
import type { HTMLAttributes } from "react";

export function Badge({
  className,
  tone = "default",
  ...props
}: HTMLAttributes<HTMLSpanElement> & {
  tone?: "default" | "success" | "warning";
}) {
  return (
    <span
      className={clsx(
        "inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em]",
        tone === "success" && "bg-emerald-400/18 text-emerald-100",
        tone === "warning" && "bg-amber-400/18 text-amber-100",
        tone === "default" && "bg-white/10 text-[var(--color-paper)]",
        className,
      )}
      {...props}
    />
  );
}
