"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ApiError, apiFetch, downloadAssessmentPdf } from "@/lib/api";
import type { AiReportResponse } from "@/lib/types";
import { Button, linkButtonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const proseBox =
  "mt-3 whitespace-pre-wrap rounded-2xl border border-vigilo-border bg-vigilo-card p-6 text-sm leading-relaxed text-vigilo-fg shadow-card-sm";

export default function AssessmentReportPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "";

  const [report, setReport] = useState<AiReportResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [pdfPending, setPdfPending] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    setError(null);
    setLoading(true);
    try {
      const r = await apiFetch<AiReportResponse>(
        `/api/assessments/${id}/ai-report`,
      );
      setReport(r);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) {
        setReport(null);
      } else {
        setError(
          e instanceof ApiError ? e.message : "Chargement impossible.",
        );
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleDownloadPdf = async () => {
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

  if (!id) {
    return <p className="text-sm text-vigilo-danger">Identifiant manquant.</p>;
  }

  if (loading) {
    return <p className="text-sm text-vigilo-fg-muted">Chargement…</p>;
  }

  if (error) {
    return (
      <div>
        <p className="text-sm font-medium text-red-800">{error}</p>
        <Button type="button" className="mt-4" onClick={() => void load()}>
          Réessayer
        </Button>
      </div>
    );
  }

  if (!report) {
    return (
      <Card>
        <h1 className="text-xl font-bold tracking-tight text-vigilo-fg">
          Rapport IA
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-vigilo-fg-muted">
          Aucun rapport généré pour cette évaluation. Calculez d’abord le score
          sur la page résultats, puis lancez la génération.
        </p>
        <Link
          href={`/assessment/${id}/results`}
          className={`mt-5 inline-block ${linkButtonClass("primary")}`}
        >
          Aller aux résultats
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-vigilo-fg">
            Rapport IA
          </h1>
          <p className="mt-2 text-sm text-vigilo-fg-muted">
            {report.model && (
              <>
                Modèle : {report.model}
                {report.promptVersion && ` · ${report.promptVersion}`}
              </>
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="secondary"
            disabled={pdfPending}
            onClick={() => void handleDownloadPdf()}
          >
            {pdfPending ? "Préparation…" : "Télécharger le PDF"}
          </Button>
          <Link
            href={`/assessment/${id}/results`}
            className="text-sm font-semibold text-vigilo-accent underline decoration-vigilo-accent/30 underline-offset-2 hover:text-vigilo-accent-hover"
          >
            Retour aux résultats
          </Link>
        </div>
      </div>

      {pdfError && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-900">
          {pdfError}
        </p>
      )}

      <section>
        <h2 className="text-lg font-bold tracking-tight text-vigilo-fg">
          Résumé exécutif
        </h2>
        <div className={proseBox}>{report.executiveSummary}</div>
      </section>

      <section>
        <h2 className="text-lg font-bold tracking-tight text-vigilo-fg">
          Explication des résultats
        </h2>
        <div className={proseBox}>{report.businessFriendlyExplanation}</div>
      </section>

      <section>
        <h2 className="text-lg font-bold tracking-tight text-vigilo-fg">
          Plan d’action — 30 jours
        </h2>
        <div className={proseBox}>{report.actionPlan30Days}</div>
      </section>

      <section>
        <h2 className="text-lg font-bold tracking-tight text-vigilo-fg">
          Plan d’action — 90 jours
        </h2>
        <div className={proseBox}>{report.actionPlan90Days}</div>
      </section>

      {report.warnings && (
        <section>
          <h2 className="text-lg font-bold tracking-tight text-vigilo-fg">
            Notes
          </h2>
          <div className="mt-3 whitespace-pre-wrap rounded-2xl border border-amber-200/90 bg-amber-50/90 p-6 text-sm leading-relaxed text-amber-950 shadow-card-sm">
            {report.warnings}
          </div>
        </section>
      )}
    </div>
  );
}
