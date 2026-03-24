import { RiskLevel } from "@vigilo/shared";

/** Carte « niveau de risque » : accent gauche + fond très léger + ombre discrète. */
export function riskLevelCardClass(level: string): string {
  switch (level) {
    case RiskLevel.LOW:
      return "border-l-[4px] border-l-vigilo-success bg-emerald-50/40 shadow-sm ring-1 ring-emerald-950/[0.04]";
    case RiskLevel.MEDIUM:
      return "border-l-[4px] border-l-vigilo-warning bg-amber-50/50 shadow-sm ring-1 ring-amber-950/[0.05]";
    case RiskLevel.HIGH:
      return "border-l-[4px] border-l-vigilo-risk-high bg-orange-50/50 shadow-sm ring-1 ring-orange-950/[0.05]";
    case RiskLevel.CRITICAL:
      return "border-l-[4px] border-l-vigilo-danger bg-red-50/50 shadow-sm ring-1 ring-red-950/[0.06]";
    default:
      return "border-l-[4px] border-l-slate-300 bg-slate-50/90 shadow-sm ring-1 ring-slate-900/[0.04]";
  }
}

/** Badge code technique (LOW / MEDIUM / …) — une seule chaîne utilisable partout. */
export function riskLevelBadgeClass(level: string): string {
  const shell =
    "inline-flex items-center justify-center rounded-full border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide shadow-sm ring-1 ring-inset ring-white/50";
  switch (level) {
    case RiskLevel.LOW:
      return `${shell} border-emerald-200/90 bg-emerald-50 text-emerald-900`;
    case RiskLevel.MEDIUM:
      return `${shell} border-amber-200/90 bg-amber-50 text-amber-950`;
    case RiskLevel.HIGH:
      return `${shell} border-orange-200/90 bg-orange-50 text-orange-950`;
    case RiskLevel.CRITICAL:
      return `${shell} border-red-200/90 bg-red-50 text-red-900`;
    default:
      return `${shell} border-slate-200 bg-slate-100 text-slate-800`;
  }
}
