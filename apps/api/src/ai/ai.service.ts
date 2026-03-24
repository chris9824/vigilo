import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../prisma/prisma.service";
import { LLM_PROVIDER, type LlmProvider } from "./llm/llm-provider.token";
import { buildNarrativePayloadForAiReport } from "./ai-report-narrative.payload";
import {
  AI_REPORT_PROMPT_VERSION,
  SYSTEM_PROMPT,
  USER_JSON_INSTRUCTION,
} from "./prompts/ai-report.prompts";
import {
  sanitizeClientReportLines,
  sanitizeClientReportText,
} from "../reporting/sanitize-client-report-text";
import { AiReportOutputSchema } from "./schemas/ai-report-output.schema";
import { extractJsonObject } from "./utils/extract-json";

@Injectable()
export class AiService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    @Inject(LLM_PROVIDER) private readonly llm: LlmProvider,
  ) {}

  private async getOrganizationIdOrThrow(userId: string): Promise<string> {
    const org = await this.prisma.organization.findUnique({
      where: { ownerId: userId },
      select: { id: true },
    });
    if (!org) {
      throw new NotFoundException(
        "Aucune organisation pour ce compte. Créez d’abord une organisation.",
      );
    }
    return org.id;
  }

  private async assertAssessmentInOrg(assessmentId: string, orgId: string) {
    const a = await this.prisma.assessment.findFirst({
      where: { id: assessmentId, organizationId: orgId },
    });
    if (!a) {
      throw new NotFoundException("Évaluation introuvable.");
    }
    return a;
  }

  /**
   * Génère (ou régénère) le rapport IA à partir du ScoreBreakdown existant.
   */
  async generateAiReport(userId: string, assessmentId: string) {
    const orgId = await this.getOrganizationIdOrThrow(userId);
    await this.assertAssessmentInOrg(assessmentId, orgId);

    const breakdown = await this.prisma.scoreBreakdown.findUnique({
      where: { assessmentId },
    });
    if (!breakdown) {
      throw new NotFoundException(
        "Aucun score calculé pour cette évaluation. Lancez d’abord POST …/score.",
      );
    }

    const [organization, assessment, categories] = await Promise.all([
      this.prisma.organization.findUniqueOrThrow({ where: { id: orgId } }),
      this.prisma.assessment.findUniqueOrThrow({ where: { id: assessmentId } }),
      this.prisma.category.findMany({ orderBy: { order: "asc" } }),
    ]);

    const narrativePayload = buildNarrativePayloadForAiReport({
      promptVersion: AI_REPORT_PROMPT_VERSION,
      organization,
      assessment,
      breakdown,
      categories,
    });

    const userContent = `${USER_JSON_INSTRUCTION}\n\nContexte métier et scores (chiffres figés, à expliquer sans les modifier) :\n${JSON.stringify(narrativePayload, null, 2)}`;

    const { rawJson, model } = await this.llm.generateJson({
      systemPrompt: SYSTEM_PROMPT,
      userContent,
    });

    const jsonExtracted = extractJsonObject(rawJson);
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonExtracted) as unknown;
    } catch {
      throw new BadRequestException(
        "La réponse du modèle n’est pas un JSON valide.",
      );
    }

    const result = AiReportOutputSchema.safeParse(parsed);
    if (!result.success) {
      throw new BadRequestException({
        message: "La réponse du modèle ne respecte pas le schéma attendu.",
        issues: result.error.flatten(),
      });
    }

    const out = result.data;
    const sanitized = {
      executiveSummary: sanitizeClientReportText(out.executiveSummary),
      businessFriendlyExplanation: sanitizeClientReportText(
        out.businessFriendlyExplanation,
      ),
      actionPlan30Days: sanitizeClientReportText(out.actionPlan30Days),
      actionPlan90Days: sanitizeClientReportText(out.actionPlan90Days),
      warnings: out.warnings?.length
        ? sanitizeClientReportLines(out.warnings)
        : undefined,
    };

    const warningsText =
      sanitized.warnings && sanitized.warnings.length > 0
        ? sanitized.warnings.map((w) => `- ${w}`).join("\n")
        : null;

    const promptVersionStored =
      this.config.get<string>("VIGILO_AI_PROMPT_VERSION") ??
      AI_REPORT_PROMPT_VERSION;

    const saved = await this.prisma.aIReport.upsert({
      where: { assessmentId },
      create: {
        assessmentId,
        executiveSummary: sanitized.executiveSummary,
        plainExplanation: sanitized.businessFriendlyExplanation,
        actionPlan30: sanitized.actionPlan30Days,
        actionPlan90: sanitized.actionPlan90Days,
        warnings: warningsText,
        model,
        promptVersion: promptVersionStored,
      },
      update: {
        executiveSummary: sanitized.executiveSummary,
        plainExplanation: sanitized.businessFriendlyExplanation,
        actionPlan30: sanitized.actionPlan30Days,
        actionPlan90: sanitized.actionPlan90Days,
        warnings: warningsText,
        model,
        promptVersion: promptVersionStored,
      },
    });

    return this.mapReportToResponse(saved);
  }

  async getAiReport(userId: string, assessmentId: string) {
    const orgId = await this.getOrganizationIdOrThrow(userId);
    await this.assertAssessmentInOrg(assessmentId, orgId);

    const report = await this.prisma.aIReport.findUnique({
      where: { assessmentId },
    });
    if (!report) {
      throw new NotFoundException(
        "Aucun rapport IA pour cette évaluation. Utilisez POST …/ai-report.",
      );
    }

    return this.mapReportToResponse(report);
  }

  private mapReportToResponse(report: {
    id: string;
    assessmentId: string;
    executiveSummary: string;
    plainExplanation: string;
    actionPlan30: string;
    actionPlan90: string;
    warnings: string | null;
    model: string | null;
    promptVersion: string | null;
    createdAt: Date;
    updatedAt: Date;
  }) {
    return {
      id: report.id,
      assessmentId: report.assessmentId,
      executiveSummary: report.executiveSummary,
      businessFriendlyExplanation: report.plainExplanation,
      actionPlan30Days: report.actionPlan30,
      actionPlan90Days: report.actionPlan90,
      warnings: report.warnings,
      model: report.model,
      promptVersion: report.promptVersion,
      createdAt: report.createdAt,
      updatedAt: report.updatedAt,
    };
  }
}
