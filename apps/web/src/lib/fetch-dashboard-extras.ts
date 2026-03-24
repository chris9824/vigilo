import { ApiError, apiFetch } from "@/lib/api";
import type { ScoreBreakdownResponse } from "@/lib/types";

/**
 * Parcourt les évaluations du plus récent au plus ancien jusqu’à trouver un score persisté.
 */
export async function fetchLatestScoreFromList(
  assessmentIds: string[],
): Promise<ScoreBreakdownResponse | null> {
  for (const id of assessmentIds) {
    try {
      return await apiFetch<ScoreBreakdownResponse>(
        `/api/assessments/${id}/score`,
      );
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) {
        continue;
      }
      throw e;
    }
  }
  return null;
}

/**
 * Indique si un rapport IA existe pour chaque id (GET 200 vs 404).
 */
export async function fetchAiReportAvailability(
  assessmentIds: string[],
): Promise<Record<string, boolean>> {
  const out: Record<string, boolean> = {};
  await Promise.all(
    assessmentIds.map(async (id) => {
      try {
        await apiFetch(`/api/assessments/${id}/ai-report`);
        out[id] = true;
      } catch (e) {
        if (e instanceof ApiError && e.status === 404) {
          out[id] = false;
        } else {
          throw e;
        }
      }
    }),
  );
  return out;
}
