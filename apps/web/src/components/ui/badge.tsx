import type { ReactNode } from "react";

type Variant = "default" | "success" | "warning" | "danger" | "accent" | "neutral";

const variantClass: Record<Variant, string> = {
  default:
    "border-slate-200 bg-slate-50 text-slate-800",
  success:
    "border-emerald-200/90 bg-emerald-50 text-emerald-900",
  warning:
    "border-amber-200/90 bg-amber-50 text-amber-950",
  danger:
    "border-red-200/90 bg-red-50 text-red-900",
  accent:
    "border-indigo-200/90 bg-indigo-50 text-indigo-950",
  neutral:
    "border-vigilo-border bg-vigilo-canvas text-vigilo-fg-muted",
};

export function Badge({
  children,
  variant = "default",
  className = "",
}: {
  children: ReactNode;
  variant?: Variant;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-tight ${variantClass[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
