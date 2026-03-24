"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiError, apiFetch, downloadAssessmentPdf } from "@/lib/api";
import {
  riskLevelBadgeClass,
  riskLevelCardClass,
} from "@/lib/risk-presentation";
import { riskLevelLabel } from "@/lib/risk-labels";
import type {
  AssessmentDetail,
  CategoryDto,
  ScoreBreakdownResponse,
} from "@/lib/types";
import { Button, linkButtonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type Weakness = {
  categoryId: string;
  code: string;
  title: string;
  score: number;
};

type Priority = {
  rank: number;
  categoryId: string;
  code: string;
  title: string;
  score: number;
};

type QuickWin = {
  categoryId: string;
  code: string;
  title: string;
  score: number;
  message: string;
};

function asArray<T>(raw: unknown): T[] {
  return Array.isArray(raw) ? (raw as T[]) : [];
}

function ResultsLoading() {
  return (
    <div className="space-y-6">
      <div className="h-10 w-64 animate-pulse rounded-lg bg-slate-200" />
      <div className="h-4 w-96 max-w-full animate-pulse rounded bg-slate-200" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="h-36 animate-pulse rounded-2xl bg-slate-200" />
        <div className="h-36 animate-pulse rounded-2xl bg-slate-200" />
      </div>
      <div className="h-48 animate-pulse rounded-2xl bg-slate-200" />
      <p className="text-sm text-vigilo-fg-muted">Chargement des résultats…</p>
    </div>
  );
}

export default function AssessmentResultsPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "";
  const router = useRouter();

  const [assessment, setAssessment] = useState<AssessmentDetail | null>(null);
  const [score, setScore] = useState<ScoreBreakdownResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [computing, setComputing] = useState(false);
  const [aiPending, setAiPending] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [aiReportExists, setAiReportExists] = useState<boolean | null>(null);
  const [aiReportCheckPending, setAiReportCheckPending] = useState(false);
  const [pdfPending, setPdfPending] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  const categoryTitle = useMemo(() => {
    const m = new Map<string, string>();
    for (const c of categories) {
      m.set(c.id, c.title);
    }
    return m;
  }, [categories]);

  const loadAssessment = useCallback(async () => {
    if (!id) return;
    const a = await apiFetch<AssessmentDetail>(`/api/assessments/${id}`);
    setAssessment(a);
  }, [id]);

  const loadScore = useCallback(async () => {
    if (!id) return;
    try {
      const s = await apiFetch<ScoreBreakdownResponse>(
        `/api/assessments/${id}/score`,
      );
      setScore(s);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) {
        setScore(null);
      } else {
        throw e;
      }
    }
  }, [id]);

  const checkAiReport = useCallback(async () => {
    if (!id) return;
    setAiReportCheckPending(true);
    try {
      await apiFetch(`/api/assessments/${id}/ai-report`);
      setAiReportExists(true);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) {
        setAiReportExists(false);
      } else {
        setAiReportExists(false);
      }
    } finally {
      setAiReportCheckPending(false);
    }
  }, [id]);

  const init = useCallback(async () => {
    if (!id) return;
    setError(null);
    setLoading(true);
    setAiReportExists(null);
    try {
      try {
        const cats = await apiFetch<CategoryDto[]>("/api/categories");
        setCategories(cats);
      } catch {
        setCategories([]);
      }
      await loadAssessment();
      await loadScore();
    } catch (e) {
      setError(
        e instanceof ApiError ? e.message : "Chargement impossible.",
      );
    } finally {
      setLoading(false);
    }
  }, [id, loadAssessment, loadScore]);

  useEffect(() => {
    void init();
  }, [init]);

  useEffect(() => {
    if (!id || !score) return;
    void checkAiReport();
  }, [id, score, checkAiReport]);

  const computeScore = async () => {
    if (!id) return;
    setComputing(true);
    setError(null);
    try {
      await apiFetch(`/api/assessments/${id}/score`, { method: "POST" });
      await loadScore();
    } catch (e) {
      setError(
        e instanceof ApiError ? e.message : "Calcul du score impossible.",
      );
    } finally {
      setComputing(false);
    }
  };

  const downloadPdf = async () => {
    if (!id) return;
    setPdfError(null);
    setPdfPending(true);
    try {
      await downloadAssessmentPdf(id);
    } catch (e) {
      setPdfError(
        e instanceof ApiError
          ? e.message
          : "Téléchargement du PDF impossible.",
      );
    } finally {
      setPdfPending(false);
    }
  };

  const generateAi = async () => {
    if (!id) return;
    setAiPending(true);
    setAiError(null);
    try {
      await apiFetch(`/api/assessments/${id}/ai-report`, {
        method: "POST",
      });
      setAiReportExists(true);
      router.push(`/assessment/${id}/report`);
    } catch (e) {
      setAiError(
        e instanceof ApiError ? e.message : "Génération du rapport impossible.",
      );
    } finally {
      setAiPending(false);
    }
  };

  if (!id) {
    return <p className="text-sm text-vigilo-danger">Identifiant manquant.</p>;
  }

  if (loading) {
    return <ResultsLoading />;
  }

  if (error && !assessment) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50/90 px-5 py-6 shadow-card-sm">
        <p className="text-sm font-medium text-red-900">{error}</p>
        <Button type="button" className="mt-4" onClick={() => void init()}>
          Réessayer
        </Button>
      </div>
    );
  }

  if (!assessment) return null;

  const weaknesses = asArray<Weakness>(score?.topWeaknesses);
  const priorities = asArray<Priority>(score?.priorities);
  const quickWins = asArray<QuickWin>(score?.quickWins);
  const catEntries = score?.categoryScores
    ? Object.entries(score.categoryScores)
    : [];

  const globalRounded = score ? Math.round(score.globalScore * 10) / 10 : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-vigilo-accent">
            Résultats
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-vigilo-fg">
            {assessment.title ?? "Évaluation"}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-vigilo-fg-muted">
            Synthèse du diagnostic calculée par le moteur Vigilo (déterministe).
            L’IA ne modifie pas ces scores ; elle peut enrichir le rapport
            séparément.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 text-sm">
          <Link
            href="/dashboard"
            className="font-semibold text-vigilo-fg-muted underline decoration-slate-300 underline-offset-2 hover:text-vigilo-fg"
          >
            Tableau de bord
          </Link>
          <Link
            href={`/assessment/${id}/questions`}
            className="font-semibold text-vigilo-accent underline decoration-vigilo-accent/30 underline-offset-2 hover:text-vigilo-accent-hover"
          >
            Questionnaire
          </Link>
        </div>
      </div>

      {error && (
        <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          {error}
        </p>
      )}

      {!score && (
        <Card className="!p-8">
          <h2 className="text-lg font-bold tracking-tight text-vigilo-fg">
            Score non calculé
          </h2>
          <p className="mt-2 text-sm text-vigilo-fg-muted">
            Lancez le calcul pour afficher le score global, le niveau de risque et
            le détail par thématique.
          </p>
          <Button
            type="button"
            className="mt-6"
            disabled={computing}
            onClick={() => void computeScore()}
          >
            {computing ? "Calcul en cours…" : "Calculer le score"}
          </Button>
        </Card>
      )}

      {score && (
        <>
          <section className="grid gap-4 lg:grid-cols-3">
            <Card className="!p-6 lg:col-span-2">
              <p className="text-sm font-semibold text-vigilo-fg-muted">
                Score global
              </p>
              <p className="mt-3 flex items-baseline gap-2">
                <span className="text-5xl font-bold tabular-nums tracking-tight text-vigilo-fg">
                  {globalRounded}
                </span>
                <span className="text-2xl font-semibold text-slate-400">/100</span>
              </p>
              <p className="mt-4 text-sm leading-relaxed text-vigilo-fg-muted">
                Indicateur synthétique de maturité cyber, pondéré par les
                thématiques du référentiel.
              </p>
            </Card>
            <Card
              className={`!p-6 ${riskLevelCardClass(score.riskLevel)}`}
            >
              <p className="text-sm font-semibold text-vigilo-fg-muted">
                Niveau de risque
              </p>
              <p className="mt-3 text-2xl font-bold text-vigilo-fg">
                {riskLevelLabel(score.riskLevel)}
              </p>
              <span className={`mt-4 ${riskLevelBadgeClass(score.riskLevel)}`}>
                {score.riskLevel}
              </span>
            </Card>
          </section>

          <section>
            <h2 className="text-lg font-bold tracking-tight text-vigilo-fg">
              Scores par thématique
            </h2>
            <p className="mt-1 text-sm text-vigilo-fg-muted">
              Détail par catégorie (0–100).
            </p>
            <ul className="mt-4 space-y-3">
              {catEntries.length === 0 && (
                <li className="text-sm text-vigilo-fg-muted">Aucune donnée.</li>
              )}
              {catEntries.map(([cid, row]) => {
                const pct = Math.min(100, Math.max(0, row.score));
                return (
                  <li key={cid}>
                    <Card className="!p-4">
                      <div className="flex items-center justify-between gap-4 text-sm">
                        <span className="font-semibold text-vigilo-fg">
                          {categoryTitle.get(cid) ?? cid}
                        </span>
                        <span className="shrink-0 tabular-nums font-semibold text-vigilo-fg">
                          {Math.round(row.score * 10) / 10}
                          <span className="font-normal text-vigilo-fg-muted">/100</span>
                        </span>
                      </div>
                      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200/90">
                        <div
                          className="h-full rounded-full bg-vigilo-accent transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </Card>
                  </li>
                );
              })}
            </ul>
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section>
              <h2 className="text-lg font-bold tracking-tight text-vigilo-fg">
                Principales faiblesses
              </h2>
              <p className="mt-1 text-sm text-vigilo-fg-muted">
                Thématiques les plus à renforcer en priorité.
              </p>
              {weaknesses.length === 0 ? (
                <p className="mt-4 text-sm text-vigilo-fg-muted">Aucune donnée.</p>
              ) : (
                <ol className="mt-4 space-y-3">
                  {weaknesses.map((w, i) => (
                    <li key={w.categoryId}>
                      <Card className="!p-4">
                        <span className="text-xs font-semibold text-vigilo-fg-muted">
                          #{i + 1}
                        </span>
                        <p className="mt-1 font-semibold text-vigilo-fg">
                          {w.title}
                        </p>
                        <p className="mt-1 text-sm text-vigilo-fg-muted">
                          {w.code} · score {Math.round(w.score * 10) / 10}/100
                        </p>
                      </Card>
                    </li>
                  ))}
                </ol>
              )}
            </section>

            <section>
              <h2 className="text-lg font-bold tracking-tight text-vigilo-fg">
                Priorités d’action
              </h2>
              <p className="mt-1 text-sm text-vigilo-fg-muted">
                Ordre suggéré par le moteur (aligné sur les faiblesses).
              </p>
              {priorities.length === 0 ? (
                <p className="mt-4 text-sm text-vigilo-fg-muted">Aucune donnée.</p>
              ) : (
                <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-vigilo-fg">
                  {priorities.map((p) => (
                    <li key={p.rank} className="pl-1">
                      <span className="font-semibold">{p.title}</span>
                      <span className="text-vigilo-fg-muted">
                        {" "}
                        — {Math.round(p.score * 10) / 10}/100
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>

          <section>
            <h2 className="text-lg font-bold tracking-tight text-vigilo-fg">
              Quick wins
            </h2>
            <p className="mt-1 text-sm text-vigilo-fg-muted">
              Actions à impact souvent rapide sur les thématiques concernées.
            </p>
            {quickWins.length === 0 ? (
              <p className="mt-4 text-sm text-vigilo-fg-muted">Aucune proposition.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {quickWins.map((q) => (
                  <li key={`${q.categoryId}-${q.title}`}>
                    <Card className="!p-4">
                      <p className="font-semibold text-vigilo-fg">{q.title}</p>
                      <p className="mt-2 text-sm leading-relaxed text-vigilo-fg-muted">
                        {q.message}
                      </p>
                    </Card>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <Card className="!p-6">
            <h2 className="text-lg font-bold tracking-tight text-vigilo-fg">
              Rapport IA
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-vigilo-fg-muted">
              Résumé exécutif, explication pédagogique et plans d’action sur 30 et
              90 jours — à partir des résultats ci-dessus, sans recalculer le
              score.
            </p>
            {aiError && (
              <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-900">
                {aiError}
              </p>
            )}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {aiReportExists === true && (
                <Link
                  href={`/assessment/${id}/report`}
                  className={linkButtonClass("primary")}
                >
                  Consulter le rapport IA
                </Link>
              )}
              {aiReportExists === false && (
                <Button
                  type="button"
                  disabled={aiPending}
                  onClick={() => void generateAi()}
                >
                  {aiPending ? "Génération…" : "Générer le rapport IA"}
                </Button>
              )}
              {aiReportExists === true && (
                <Button
                  type="button"
                  variant="secondary"
                  disabled={aiPending}
                  onClick={() => void generateAi()}
                >
                  {aiPending ? "Régénération…" : "Régénérer le rapport"}
                </Button>
              )}
              {(aiReportExists === null || aiReportCheckPending) && (
                <span className="text-sm text-vigilo-fg-muted">
                  Vérification du rapport…
                </span>
              )}
            </div>

            {score && aiReportExists === true && (
              <div className="mt-8 border-t border-vigilo-border pt-6">
                <p className="text-sm font-semibold text-vigilo-fg">
                  Document PDF
                </p>
                <p className="mt-1 text-sm text-vigilo-fg-muted">
                  Export unique regroupant le score, les indicateurs et le contenu
                  du rapport IA (généré à la demande).
                </p>
                {pdfError && (
                  <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-900">
                    {pdfError}
                  </p>
                )}
                <Button
                  type="button"
                  variant="secondary"
                  className="mt-4"
                  disabled={pdfPending}
                  onClick={() => void downloadPdf()}
                >
                  {pdfPending ? "Préparation du PDF…" : "Télécharger le PDF"}
                </Button>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
