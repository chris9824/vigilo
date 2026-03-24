import type { Category, Question } from "@prisma/client";
import { RiskLevel } from "@prisma/client";

type OptionItem = { id: string; label?: string; score?: number };

function parseOptions(question: Question): OptionItem[] {
  const raw = question.options;
  if (!raw || !Array.isArray(raw)) {
    return [];
  }
  return raw.filter(
    (o): o is OptionItem =>
      typeof o === "object" &&
      o !== null &&
      "id" in o &&
      typeof (o as OptionItem).id === "string",
  );
}

/**
 * Points bruts obtenus pour une question (0 … maxScore).
 * Réponse manquante ou valeur invalide → 0.
 */
export function scoreQuestionPoints(
  question: Question,
  value: unknown | null,
): number {
  const max = question.maxScore;
  if (max <= 0) {
    return 0;
  }
  if (value === null || value === undefined) {
    return 0;
  }

  const obj =
    typeof value === "object" && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : null;
  if (!obj) {
    return 0;
  }

  switch (question.type) {
    case "BOOLEAN":
      return obj.boolean === true ? max : 0;
    case "SINGLE_CHOICE": {
      const optId = typeof obj.optionId === "string" ? obj.optionId : "";
      const found = parseOptions(question).find((o) => o.id === optId);
      const pts = typeof found?.score === "number" ? found.score : 0;
      return Math.min(Math.max(0, pts), max);
    }
    case "MULTI_CHOICE": {
      const ids = Array.isArray(obj.optionIds)
        ? obj.optionIds.filter((x): x is string => typeof x === "string")
        : [];
      const opts = parseOptions(question);
      let sum = 0;
      for (const id of ids) {
        const found = opts.find((o) => o.id === id);
        if (typeof found?.score === "number") {
          sum += found.score;
        }
      }
      return Math.min(Math.max(0, sum), max);
    }
    case "SCALE": {
      if (question.scaleMin == null || question.scaleMax == null) {
        return 0;
      }
      const s = obj.scale;
      if (typeof s !== "number" || !Number.isFinite(s)) {
        return 0;
      }
      const lo = question.scaleMin;
      const hi = question.scaleMax;
      if (hi === lo) {
        return 0;
      }
      const clamped = Math.min(Math.max(s, lo), hi);
      const ratio = (clamped - lo) / (hi - lo);
      return ratio * max;
    }
    default:
      return 0;
  }
}

export type CategoryAggregate = {
  categoryId: string;
  code: string;
  title: string;
  weight: number;
  earned: number;
  max: number;
};

export type ScoringEngineOutput = {
  globalScore: number;
  riskLevel: RiskLevel;
  categoryScores: Record<
    string,
    {
      score: number;
      maxScore: number;
      earned: number;
      max: number;
      weight: number;
    }
  >;
  topWeaknesses: Array<{
    categoryId: string;
    code: string;
    title: string;
    score: number;
  }>;
  priorities: Array<{
    rank: number;
    categoryId: string;
    code: string;
    title: string;
    score: number;
  }>;
  quickWins: Array<{
    categoryId: string;
    code: string;
    title: string;
    score: number;
    message: string;
  }>;
  perQuestion: Array<{ questionId: string; scoreEarned: number }>;
};

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

/** Score global 0–100 : pondéré par le poids de catégorie et par les maxScore des questions. */
export function computeScoring(
  questions: Array<Question & { category: Category }>,
  answersByQuestionId: Map<string, { value: unknown } | null>,
): ScoringEngineOutput {
  const perQuestion: Array<{ questionId: string; scoreEarned: number }> = [];

  const byCat = new Map<
    string,
    { category: Category; earned: number; max: number }
  >();

  for (const q of questions) {
    const ans = answersByQuestionId.get(q.id);
    const raw = ans?.value ?? null;
    const pts = scoreQuestionPoints(q, raw);
    perQuestion.push({ questionId: q.id, scoreEarned: round1(pts) });

    const cid = q.categoryId;
    if (!byCat.has(cid)) {
      byCat.set(cid, { category: q.category, earned: 0, max: 0 });
    }
    const bucket = byCat.get(cid)!;
    bucket.earned += pts;
    bucket.max += q.maxScore;
  }

  const aggregates: CategoryAggregate[] = [];
  let weightedEarned = 0;
  let weightedMax = 0;

  const categoryScores: ScoringEngineOutput["categoryScores"] = {};

  for (const [categoryId, { category, earned, max }] of byCat) {
    const w = category.weight ?? 1;
    const score100 =
      max <= 0 ? 100 : round1((earned / max) * 100);
    aggregates.push({
      categoryId,
      code: category.code,
      title: category.title,
      weight: w,
      earned: round1(earned),
      max: round1(max),
    });
    weightedEarned += earned * w;
    weightedMax += max * w;
    categoryScores[categoryId] = {
      score: score100,
      maxScore: 100,
      earned: round1(earned),
      max: round1(max),
      weight: w,
    };
  }

  const globalScore =
    weightedMax <= 0
      ? 100
      : round1((weightedEarned / weightedMax) * 100);

  const riskLevel = globalScoreToRiskLevel(globalScore);

  const sortedAsc = [...aggregates].sort((a, b) => {
    const sa = a.max > 0 ? (a.earned / a.max) * 100 : 100;
    const sb = b.max > 0 ? (b.earned / b.max) * 100 : 100;
    return sa - sb;
  });

  const topWeaknesses = sortedAsc.slice(0, 3).map((c) => ({
    categoryId: c.categoryId,
    code: c.code,
    title: c.title,
    score: c.max > 0 ? round1((c.earned / c.max) * 100) : 100,
  }));

  const priorities = topWeaknesses.map((t, i) => ({
    rank: i + 1,
    categoryId: t.categoryId,
    code: t.code,
    title: t.title,
    score: t.score,
  }));

  const quickWins = pickQuickWins(aggregates);

  return {
    globalScore,
    riskLevel,
    categoryScores,
    topWeaknesses,
    priorities,
    quickWins,
    perQuestion,
  };
}

function globalScoreToRiskLevel(score: number): RiskLevel {
  if (score >= 75) {
    return RiskLevel.LOW;
  }
  if (score >= 50) {
    return RiskLevel.MEDIUM;
  }
  if (score >= 25) {
    return RiskLevel.HIGH;
  }
  return RiskLevel.CRITICAL;
}

/**
 * « Quick wins » : catégories les plus proches d’un bon score sans encore l’atteindre
 * (les « meilleures » parmi celles sous 80 %), pour cibler des actions à fort impact relatif.
 */
function pickQuickWins(aggregates: CategoryAggregate[]) {
  const withScore = aggregates.map((c) => ({
    ...c,
    score100: c.max > 0 ? (c.earned / c.max) * 100 : 100,
  }));

  const candidates = withScore
    .filter((c) => c.score100 < 80 && c.score100 >= 20)
    .sort((a, b) => b.score100 - a.score100)
    .slice(0, 3);

  return candidates.map((c) => ({
    categoryId: c.categoryId,
    code: c.code,
    title: c.title,
    score: round1(c.score100),
    message: `Renforcer « ${c.title} » (score ${round1(c.score100)}/100) : actions courtes souvent efficaces à ce niveau.`,
  }));
}
