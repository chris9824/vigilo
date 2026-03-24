import { AssessmentStatus } from "@vigilo/shared";

const LABELS: Record<AssessmentStatus, string> = {
  [AssessmentStatus.DRAFT]: "Brouillon",
  [AssessmentStatus.IN_PROGRESS]: "En cours",
  [AssessmentStatus.COMPLETED]: "Terminée",
};

export function assessmentStatusLabel(status: AssessmentStatus | string): string {
  return LABELS[status as AssessmentStatus] ?? status;
}

/** Pastille statut — relief léger, bordure nette, cohérente tableau / cartes. */
export function assessmentStatusBadgeClass(
  status: AssessmentStatus | string,
): string {
  const base =
    "inline-flex items-center justify-center rounded-full border px-2.5 py-1 text-xs font-semibold shadow-sm ring-1 ring-inset ring-white/50";
  switch (status) {
    case AssessmentStatus.COMPLETED:
      return `${base} border-emerald-200/90 bg-emerald-50 text-emerald-900`;
    case AssessmentStatus.IN_PROGRESS:
      return `${base} border-indigo-200/90 bg-indigo-50 text-indigo-950`;
    case AssessmentStatus.DRAFT:
      return `${base} border-slate-200/95 bg-slate-100/90 text-slate-800`;
    default:
      return `${base} border-vigilo-border bg-vigilo-canvas text-vigilo-fg-muted`;
  }
}
