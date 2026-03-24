import { z } from "zod";

/**
 * Schéma strict de sortie LLM — un seul objet JSON, champs obligatoires sauf warnings.
 */
export const AiReportOutputSchema = z.object({
  executiveSummary: z.string().min(30).max(20000),
  businessFriendlyExplanation: z.string().min(30).max(50000),
  actionPlan30Days: z.string().min(30).max(50000),
  actionPlan90Days: z.string().min(30).max(50000),
  warnings: z.array(z.string().max(2000)).max(20).optional(),
});

export type AiReportOutput = z.infer<typeof AiReportOutputSchema>;
