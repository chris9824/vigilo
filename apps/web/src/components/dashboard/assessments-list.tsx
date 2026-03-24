import { AssessmentStatus } from "@vigilo/shared";
import Link from "next/link";
import {
  assessmentStatusBadgeClass,
  assessmentStatusLabel,
} from "@/lib/assessment-status-label";
import type { AssessmentListItem } from "@/lib/types";

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "—";
  }
}

type Props = {
  assessments: AssessmentListItem[];
  aiReportById: Record<string, boolean>;
};

const linkAccent =
  "text-sm font-semibold text-vigilo-accent underline decoration-vigilo-accent/25 underline-offset-[3px] transition-colors hover:text-vigilo-accent-hover hover:decoration-vigilo-accent-hover/60";
const linkMuted =
  "text-sm font-medium text-vigilo-fg-muted underline decoration-slate-300/80 underline-offset-[3px] transition-colors hover:text-vigilo-fg";

const thClass =
  "whitespace-nowrap px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-[0.1em] text-vigilo-fg-muted first:pl-7 last:pr-7";

export function AssessmentsList({ assessments, aiReportById }: Props) {
  if (assessments.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-vigilo-border/90 bg-gradient-to-b from-vigilo-card to-slate-50/30 px-8 py-14 text-center shadow-card-sm">
        <p className="text-sm font-semibold text-vigilo-fg">
          Aucune évaluation pour le moment
        </p>
        <p className="mt-2 text-sm text-vigilo-fg-muted">
          Lancez une première évaluation pour établir un diagnostic.
        </p>
        <Link
          href="/assessment/new"
          className={`mt-5 inline-block ${linkAccent}`}
        >
          Nouvelle évaluation
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-vigilo-border/90 bg-vigilo-card shadow-kpi ring-1 ring-slate-900/[0.03]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead>
            <tr className="border-b border-vigilo-border bg-gradient-to-b from-slate-50 to-slate-50/40">
              <th className={thClass}>Titre</th>
              <th className={thClass}>Statut</th>
              <th className={thClass}>Progression</th>
              <th className={thClass}>Créée le</th>
              <th className={thClass}>Terminée le</th>
              <th className={`${thClass} text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-vigilo-border/70">
            {assessments.map((a) => {
              const title =
                a.title?.trim() || `Sans titre · ${formatDate(a.createdAt)}`;
              const canResume = a.status !== AssessmentStatus.COMPLETED;
              const hasReport = aiReportById[a.id] === true;

              return (
                <tr
                  key={a.id}
                  className="transition-colors last:border-0 hover:bg-slate-50/70"
                >
                  <td className="whitespace-nowrap px-6 py-4 pl-7 font-semibold text-vigilo-fg">
                    {title}
                  </td>
                  <td className="px-6 py-4 align-middle">
                    <span className={assessmentStatusBadgeClass(a.status)}>
                      {assessmentStatusLabel(a.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 tabular-nums text-vigilo-fg-muted">
                    {a.progress.answeredCount}/{a.progress.totalQuestions} (
                    {a.progress.percent}%)
                  </td>
                  <td className="px-6 py-4 text-vigilo-fg-muted">
                    {formatDate(a.createdAt)}
                  </td>
                  <td className="px-6 py-4 text-vigilo-fg-muted">
                    {formatDate(a.completedAt)}
                  </td>
                  <td className="px-6 py-4 pr-7 text-right align-middle">
                    <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-1.5">
                      {canResume ? (
                        <Link
                          href={`/assessment/${a.id}/questions`}
                          className={linkAccent}
                        >
                          Reprendre
                        </Link>
                      ) : (
                        <Link
                          href={`/assessment/${a.id}/questions`}
                          className={linkMuted}
                        >
                          Questionnaire
                        </Link>
                      )}
                      <Link
                        href={`/assessment/${a.id}/results`}
                        className={linkAccent}
                      >
                        Résultats
                      </Link>
                      {hasReport ? (
                        <Link
                          href={`/assessment/${a.id}/report`}
                          className={linkAccent}
                        >
                          Rapport IA
                        </Link>
                      ) : (
                        <span
                          className="cursor-not-allowed text-sm text-slate-400"
                          title="Aucun rapport généré"
                        >
                          Rapport IA
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
