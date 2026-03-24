import type { AssessmentStatus } from "@vigilo/shared";

export type AuthTokensResponse = {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    name: string | null;
  };
};

export type OrganizationDto = {
  id: string;
  name: string;
  sector: string | null;
  size: string | null;
  country: string | null;
  province: string | null;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
};

export type CategoryDto = {
  id: string;
  code: string;
  title: string;
  description: string | null;
  order: number;
};

export type QuestionOption = { id: string; label?: string; score?: number };

export type QuestionDto = {
  id: string;
  categoryId: string;
  code: string;
  text: string;
  type: string;
  order: number;
  helpText: string | null;
  maxScore: number;
  scaleMin: number | null;
  scaleMax: number | null;
  options: unknown;
};

export type AssessmentAnswerDto = {
  id: string;
  assessmentId: string;
  questionId: string;
  value: Record<string, unknown>;
  scoreEarned: number | null;
};

export type ProgressInfo = {
  totalQuestions: number;
  answeredCount: number;
  percent: number;
};

/** Élément renvoyé par GET /api/assessments */
export type AssessmentListItem = {
  id: string;
  title: string | null;
  status: AssessmentStatus;
  startedAt: string;
  completedAt: string | null;
  createdAt: string;
  progress: ProgressInfo;
};

export type AssessmentDetail = {
  id: string;
  organizationId: string;
  title: string | null;
  status: AssessmentStatus;
  startedAt: string;
  completedAt: string | null;
  progress: ProgressInfo;
  answers: Array<{
    id: string;
    questionId: string;
    value: Record<string, unknown>;
    question: QuestionDto & {
      category: { id: string; code: string; title: string; order: number };
    };
  }>;
};

export type ScoreBreakdownResponse = {
  assessmentId: string;
  globalScore: number;
  riskLevel: string;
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
  topWeaknesses: unknown;
  priorities: unknown;
  quickWins: unknown;
  computedAt: string;
  updatedAt: string;
};

export type AiReportResponse = {
  id: string;
  assessmentId: string;
  executiveSummary: string;
  businessFriendlyExplanation: string;
  actionPlan30Days: string;
  actionPlan90Days: string;
  warnings: string | null;
  model: string | null;
  promptVersion: string | null;
  createdAt: string;
  updatedAt: string;
};
