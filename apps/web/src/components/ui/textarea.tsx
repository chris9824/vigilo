import type { TextareaHTMLAttributes } from "react";

export function Textarea({
  className = "",
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={`w-full rounded-lg border border-vigilo-border bg-vigilo-card px-3 py-2.5 text-sm text-vigilo-fg shadow-card-sm placeholder:text-slate-400 transition focus:border-vigilo-accent focus:outline-none focus:ring-2 focus:ring-vigilo-accent/20 ${className}`}
      rows={4}
      {...props}
    />
  );
}
