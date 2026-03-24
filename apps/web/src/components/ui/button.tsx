import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
};

const base =
  "inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold shadow-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50";

const styles = {
  primary:
    "bg-vigilo-accent text-white shadow-card-sm hover:bg-vigilo-accent-hover focus-visible:outline-vigilo-accent",
  secondary:
    "border border-vigilo-border bg-vigilo-card text-vigilo-fg hover:border-slate-300 hover:bg-slate-50/90 focus-visible:outline-vigilo-accent",
  ghost:
    "text-vigilo-fg-muted shadow-none hover:bg-white/90 hover:text-vigilo-fg focus-visible:outline-vigilo-accent",
} as const;

/** Pour `<Link className={linkButtonClass("primary")} />` (même rendu que Button). */
export function linkButtonClass(variant: keyof typeof styles): string {
  return `${base} ${styles[variant]}`;
}

export function Button({
  className = "",
  variant = "primary",
  ...props
}: Props) {
  return (
    <button
      type="button"
      className={`${base} ${styles[variant]} ${className}`}
      {...props}
    />
  );
}
