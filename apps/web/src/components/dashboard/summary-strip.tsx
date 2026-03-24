import type { ReactNode } from "react";
import { AssessmentStatus } from "@vigilo/shared";
import { riskLevelBadgeClass } from "@/lib/risk-presentation";
import { riskLevelLabel } from "@/lib/risk-labels";
import type { AssessmentListItem, ScoreBreakdownResponse } from "@/lib/types";
import { Card } from "@/components/ui/card";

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

const kpiShell =
  "!overflow-hidden !border-vigilo-border/85 !bg-vigilo-card !p-0 !shadow-kpi transition-shadow duration-200 hover:!shadow-card";

const kpiLabel =
  "text-[11px] font-semibold uppercase tracking-[0.12em] text-vigilo-fg-muted";

function KpiCard({ children }: { children: ReactNode }) {
  return (
    <Card className={kpiShell}>
      <div
        className="h-px bg-gradient-to-r from-vigilo-accent/35 via-indigo-400/20 to-transparent"
        aria-hidden
      />
      <div className="p-6">{children}</div>
    </Card>
  );
}

type Props = {
  total: number;
  latestAssessment: AssessmentListItem | null;
  latestScore: ScoreBreakdownResponse | null;
};

export function SummaryStrip({
  total,
  latestAssessment,
  latestScore,
}: Props) {
  const lastTitle =
    latestAssessment?.title?.trim() ||
    (latestAssessment
      ? `Évaluation du ${formatDate(latestAssessment.createdAt)}`
      : null);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
      <KpiCard>
        <p className={kpiLabel}>Évaluations</p>
        <p className="mt-4 text-3xl font-bold tabular-nums tracking-tight text-vigilo-fg">
          {total}
        </p>
        <p className="mt-3 text-xs leading-relaxed text-vigilo-fg-muted">
          Total enregistrées
        </p>
      </KpiCard>
      <KpiCard>
        <p className={kpiLabel}>Dernière évaluation</p>
        <p className="mt-4 text-sm font-semibold leading-snug text-vigilo-fg line-clamp-2">
          {lastTitle ?? "—"}
        </p>
        {latestAssessment && (
          <p className="mt-3 text-xs leading-relaxed text-vigilo-fg-muted">
            {formatDate(latestAssessment.createdAt)}
            {latestAssessment.status === AssessmentStatus.COMPLETED &&
              latestAssessment.completedAt && (
                <>
                  {" "}
                  · terminée le {formatDate(latestAssessment.completedAt)}
                </>
              )}
          </p>
        )}
      </KpiCard>
      <KpiCard>
        <p className={kpiLabel}>Dernier score connu</p>
        <p className="mt-4 text-3xl font-bold tabular-nums tracking-tight text-vigilo-fg">
          {latestScore !== null ? (
            <>
              {Math.round(latestScore.globalScore * 10) / 10}
              <span className="ml-0.5 text-xl font-semibold text-vigilo-fg-muted">
                /100
              </span>
            </>
          ) : (
            <span className="text-2xl font-semibold text-vigilo-fg-muted">—</span>
          )}
        </p>
      </KpiCard>
      <KpiCard>
        <p className={kpiLabel}>Dernier niveau de risque</p>
        {latestScore !== null ? (
          <div className="mt-4 space-y-3">
            <p className="text-xl font-bold tracking-tight text-vigilo-fg">
              {riskLevelLabel(latestScore.riskLevel)}
            </p>
            <span className={riskLevelBadgeClass(latestScore.riskLevel)}>
              {latestScore.riskLevel}
            </span>
          </div>
        ) : (
          <p className="mt-4 text-2xl font-semibold text-vigilo-fg-muted">—</p>
        )}
      </KpiCard>
    </div>
  );
}
