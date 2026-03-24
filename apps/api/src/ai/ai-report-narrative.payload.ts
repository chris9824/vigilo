import type {
  Assessment,
  Category,
  Organization,
  RiskLevel,
  ScoreBreakdown,
} from "@prisma/client";
import { getQuickWinActionsForCategoryCode } from "../reporting/quick-win-client-narratives";

const RISK_FR: Record<RiskLevel, string> = {
  LOW: "Faible",
  MEDIUM: "Modéré",
  HIGH: "Élevé",
  CRITICAL: "Critique",
};

type CategoryScoreJson = {
  score: number;
  earned: number;
  max: number;
  weight: number;
};

type WeaknessJson = {
  categoryId: string;
  code: string;
  title: string;
  score: number;
};

type PriorityJson = {
  rank: number;
  categoryId: string;
  code: string;
  title: string;
  score: number;
};

type QuickWinJson = {
  categoryId: string;
  code: string;
  title: string;
  score: number;
  message: string;
};

/**
 * Construit le JSON « narratif » envoyé au LLM : mêmes chiffres que le scoring,
 * libellés métier uniquement (pas de codes internes INCIDENT_RESPONSE, etc.).
 */
export function buildNarrativePayloadForAiReport(input: {
  promptVersion: string;
  organization: Organization;
  assessment: Assessment;
  breakdown: ScoreBreakdown;
  categories: Category[];
}): Record<string, unknown> {
  const { promptVersion, organization, assessment, breakdown, categories } =
    input;

  const catById = new Map(categories.map((c) => [c.id, c]));

  const rawScores = breakdown.categoryScores as Record<string, CategoryScoreJson>;

  const domaines = categories
    .filter((c) => rawScores[c.id] != null)
    .map((c) => {
      const s = rawScores[c.id];
      return {
        libelle: c.title,
        scoreSur100: s.score,
        pointsObtenus: s.earned,
        pointsMaximum: s.max,
      };
    });

  const tw = (breakdown.topWeaknesses as WeaknessJson[] | null) ?? [];
  const principauxEcarts = tw.map((w) => ({
    theme: w.title,
    scoreSur100: w.score,
  }));

  const pr = (breakdown.priorities as PriorityJson[] | null) ?? [];
  const priorites = pr.map((p) => ({
    rang: p.rank,
    theme: p.title,
    scoreSur100: p.score,
  }));

  const qw = (breakdown.quickWins as QuickWinJson[] | null) ?? [];
  const leviersRapides = qw.map((q) => {
    const code = catById.get(q.categoryId)?.code ?? "";
    return {
      theme: q.title,
      scoreSur100: q.score,
      actionsConcretes: getQuickWinActionsForCategoryCode(code),
    };
  });

  return {
    promptVersion,
    organisation: {
      nom: organization.name,
      secteur: organization.sector,
      taille: organization.size,
      pays: organization.country,
      province: organization.province,
    },
    evaluation: {
      titre: assessment.title,
      termineeLe: assessment.completedAt?.toISOString() ?? null,
      demarreeLe: assessment.startedAt?.toISOString() ?? null,
    },
    scoreGlobal: {
      valeurSur100: breakdown.globalScore,
      niveauRisqueLibelle: RISK_FR[breakdown.riskLevel],
    },
    domaines,
    principauxEcarts,
    priorites,
    leviersRapides,
  };
}
