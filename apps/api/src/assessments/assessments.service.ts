import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { AssessmentStatus, Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { validateAndNormalizeAnswerValue } from "./validators/answer-value.validator";
import { computeProgress } from "./utils/progress";
import type { AnswerUpsertDto } from "./dto/answer-upsert.dto";
import type { CreateAssessmentDto } from "./dto/create-assessment.dto";

@Injectable()
export class AssessmentsService {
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

  private async getAssessmentForOrgOrThrow(
    assessmentId: string,
    organizationId: string,
  ) {
    const assessment = await this.prisma.assessment.findFirst({
      where: { id: assessmentId, organizationId },
    });
    if (!assessment) {
      throw new NotFoundException("Évaluation introuvable.");
    }
    return assessment;
  }

  async create(userId: string, dto: CreateAssessmentDto) {
    const organizationId = await this.getOrganizationIdOrThrow(userId);

    const assessment = await this.prisma.assessment.create({
      data: {
        organizationId,
        createdByUserId: userId,
        title: dto.title?.trim() || null,
        status: AssessmentStatus.IN_PROGRESS,
      },
    });

    const progress = await computeProgress(this.prisma, assessment.id);
    return { ...assessment, progress };
  }

  async findAllForUser(userId: string) {
    const organizationId = await this.getOrganizationIdOrThrow(userId);

    const list = await this.prisma.assessment.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
    });

    const withProgress = await Promise.all(
      list.map(async (a) => ({
        ...a,
        progress: await computeProgress(this.prisma, a.id),
      })),
    );

    return withProgress;
  }

  async findOne(userId: string, assessmentId: string) {
    const organizationId = await this.getOrganizationIdOrThrow(userId);
    await this.getAssessmentForOrgOrThrow(assessmentId, organizationId);

    const assessment = await this.prisma.assessment.findFirst({
      where: { id: assessmentId, organizationId },
      include: {
        answers: {
          include: {
            question: {
              select: {
                id: true,
                code: true,
                text: true,
                type: true,
                order: true,
                helpText: true,
                maxScore: true,
                scaleMin: true,
                scaleMax: true,
                options: true,
                categoryId: true,
                category: {
                  select: { id: true, code: true, title: true, order: true },
                },
              },
            },
          },
          orderBy: { updatedAt: "desc" },
        },
      },
    });

    if (!assessment) {
      throw new NotFoundException("Évaluation introuvable.");
    }

    const progress = await computeProgress(this.prisma, assessment.id);
    return { ...assessment, progress };
  }

  async upsertAnswer(
    userId: string,
    assessmentId: string,
    dto: AnswerUpsertDto,
  ) {
    const organizationId = await this.getOrganizationIdOrThrow(userId);
    const assessment = await this.getAssessmentForOrgOrThrow(
      assessmentId,
      organizationId,
    );

    if (assessment.status === AssessmentStatus.COMPLETED) {
      throw new ConflictException(
        "Cette évaluation est terminée ; les réponses ne sont plus modifiables.",
      );
    }

    const question = await this.prisma.question.findFirst({
      where: { id: dto.questionId, isActive: true },
    });
    if (!question) {
      throw new NotFoundException("Question introuvable ou inactive.");
    }

    const normalized = validateAndNormalizeAnswerValue(question, dto.value);
    const valueJson = normalized as Prisma.InputJsonValue;

    const answer = await this.prisma.assessmentAnswer.upsert({
      where: {
        assessmentId_questionId: {
          assessmentId,
          questionId: dto.questionId,
        },
      },
      create: {
        assessmentId,
        questionId: dto.questionId,
        value: valueJson,
      },
      update: {
        value: valueJson,
      },
    });

    const progress = await computeProgress(this.prisma, assessmentId);
    return { answer, progress };
  }

  async complete(userId: string, assessmentId: string) {
    const organizationId = await this.getOrganizationIdOrThrow(userId);
    const assessment = await this.getAssessmentForOrgOrThrow(
      assessmentId,
      organizationId,
    );

    if (assessment.status === AssessmentStatus.COMPLETED) {
      throw new ConflictException("Cette évaluation est déjà terminée.");
    }

    const updated = await this.prisma.assessment.update({
      where: { id: assessmentId },
      data: {
        status: AssessmentStatus.COMPLETED,
        completedAt: new Date(),
      },
    });

    const progress = await computeProgress(this.prisma, assessmentId);
    return { ...updated, progress };
  }
}
