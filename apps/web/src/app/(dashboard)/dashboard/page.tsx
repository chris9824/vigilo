"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ApiError, apiFetch } from "@/lib/api";
import {
  fetchAiReportAvailability,
  fetchLatestScoreFromList,
} from "@/lib/fetch-dashboard-extras";
import type {
  AssessmentListItem,
  OrganizationDto,
  ScoreBreakdownResponse,
} from "@/lib/types";
import { AssessmentsList } from "@/components/dashboard/assessments-list";
import { OrganizationCard } from "@/components/dashboard/organization-card";
import { SummaryStrip } from "@/components/dashboard/summary-strip";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [organization, setOrganization] = useState<OrganizationDto | null>(
    null,
  );
  const [assessments, setAssessments] = useState<AssessmentListItem[]>([]);
  const [latestScore, setLatestScore] =
    useState<ScoreBreakdownResponse | null>(null);
  const [aiReportById, setAiReportById] = useState<Record<string, boolean>>({});

  const load = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const org = await apiFetch<OrganizationDto>("/api/organizations/me");
      setOrganization(org);

      const list = await apiFetch<AssessmentListItem[]>("/api/assessments");
      setAssessments(list);

      const ids = list.map((a) => a.id);
      const [score, aiFlags] = await Promise.all([
        fetchLatestScoreFromList(ids),
        fetchAiReportAvailability(ids),
      ]);
      setLatestScore(score);
      setAiReportById(aiFlags);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) {
        router.replace("/onboarding");
        return;
      }
      setError(
        e instanceof ApiError ? e.message : "Impossible de charger le tableau de bord.",
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading && !organization && !error) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-vigilo-fg-muted">
        Chargement du tableau de bord…
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50/90 px-5 py-8 text-sm text-red-900 shadow-card-sm">
        <p className="font-medium">{error}</p>
        <Button type="button" className="mt-5" onClick={() => void load()}>
          Réessayer
        </Button>
      </div>
    );
  }

  if (!organization) {
    return null;
  }

  const latestAssessment = assessments[0] ?? null;

  return (
    <div className="space-y-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-vigilo-fg">
          Tableau de bord
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-vigilo-fg-muted">
          Vue d’ensemble de votre organisation et de vos évaluations.
        </p>
      </div>

      <SummaryStrip
        total={assessments.length}
        latestAssessment={latestAssessment}
        latestScore={latestScore}
      />

      <section>
        <h2 className="mb-5 text-base font-semibold tracking-tight text-vigilo-fg">
          Organisation
        </h2>
        <OrganizationCard organization={organization} />
      </section>

      <section>
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-semibold tracking-tight text-vigilo-fg">
            Évaluations
          </h2>
        </div>
        <AssessmentsList
          assessments={assessments}
          aiReportById={aiReportById}
        />
      </section>
    </div>
  );
}
