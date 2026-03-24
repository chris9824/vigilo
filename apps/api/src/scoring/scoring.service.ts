import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { computeScoring } from "./scoring.engine";

@Injectable()
export class ScoringService {
  constructor(private readonly prisma: PrismaService) {}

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

  private async assertAssessmentInOrg(
    assessmentId: string,
    organizationId: string,
  ) {
    const a = await this.prisma.assessment.findFirst({
      where: { id: assessmentId, organizationId },
    });
    if (!a) {
      throw new NotFoundException("Évaluation introuvable.");
    }
    return a;
  }

  /**
   * Calcule le score, met à jour les `scoreEarned` des réponses et upsert `ScoreBreakdown`.
   */
  async computeAndPersist(userId: string, assessmentId: string) {
    const organizationId = await this.getOrganizationIdOrThrow(userId);
    await this.assertAssessmentInOrg(assessmentId, organizationId);

    const questions = await this.prisma.question.findMany({
      where: { isActive: true },
      include: { category: true },
      orderBy: [{ category: { order: "asc" } }, { order: "asc" }],
    });

    const answers = await this.prisma.assessmentAnswer.findMany({
      where: { assessmentId },
      select: { questionId: true, value: true },
    });

    const map = new Map<string, { value: unknown } | null>();
    for (const q of questions) {
      map.set(q.id, null);
    }
    for (const a of answers) {
      map.set(a.questionId, { value: a.value as unknown });
    }

    const result = computeScoring(questions, map);

    await this.prisma.$transaction(async (tx) => {
      await tx.scoreBreakdown.upsert({
        where: { assessmentId },
        create: {
          assessmentId,
          globalScore: result.globalScore,
          riskLevel: result.riskLevel,
          categoryScores: result.categoryScores as Prisma.InputJsonValue,
          priorities: result.priorities as Prisma.InputJsonValue,
          quickWins: result.quickWins as Prisma.InputJsonValue,
          topWeaknesses: result.topWeaknesses as Prisma.InputJsonValue,
        },
        update: {
          globalScore: result.globalScore,
          riskLevel: result.riskLevel,
          categoryScores: result.categoryScores as Prisma.InputJsonValue,
          priorities: result.priorities as Prisma.InputJsonValue,
          quickWins: result.quickWins as Prisma.InputJsonValue,
          topWeaknesses: result.topWeaknesses as Prisma.InputJsonValue,
          computedAt: new Date(),
        },
      });

      for (const row of result.perQuestion) {
        await tx.assessmentAnswer.updateMany({
          where: {
            assessmentId,
            questionId: row.questionId,
          },
          data: { scoreEarned: row.scoreEarned },
        });
      }
    });

    const breakdown = await this.prisma.scoreBreakdown.findUnique({
      where: { assessmentId },
    });

    return {
      assessmentId,
      globalScore: result.globalScore,
      riskLevel: result.riskLevel,
      categoryScores: result.categoryScores,
      topWeaknesses: result.topWeaknesses,
      priorities: result.priorities,
      quickWins: result.quickWins,
      perQuestionScores: result.perQuestion,
      computedAt: breakdown?.computedAt ?? new Date(),
    };
  }

  async getScore(userId: string, assessmentId: string) {
    const organizationId = await this.getOrganizationIdOrThrow(userId);
    await this.assertAssessmentInOrg(assessmentId, organizationId);

    const breakdown = await this.prisma.scoreBreakdown.findUnique({
      where: { assessmentId },
    });
    if (!breakdown) {
      throw new NotFoundException(
        "Aucun score calculé pour cette évaluation. Utilisez POST …/score.",
      );
    }

    return {
      assessmentId,
      globalScore: breakdown.globalScore,
      riskLevel: breakdown.riskLevel,
      categoryScores: breakdown.categoryScores,
      topWeaknesses: breakdown.topWeaknesses,
      priorities: breakdown.priorities,
      quickWins: breakdown.quickWins,
      computedAt: breakdown.computedAt,
      updatedAt: breakdown.updatedAt,
    };
  }
}
