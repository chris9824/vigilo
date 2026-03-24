import { PrismaService } from "../../prisma/prisma.service";

export type ProgressInfo = {
  totalQuestions: number;
  answeredCount: number;
  percent: number;
};

export async function computeProgress(
  prisma: PrismaService,
  assessmentId: string,
): Promise<ProgressInfo> {
  const totalQuestions = await prisma.question.count({
    where: { isActive: true },
  });
  const answeredCount = await prisma.assessmentAnswer.count({
    where: { assessmentId },
  });
  const percent =
    totalQuestions === 0
      ? 0
      : Math.min(100, Math.round((answeredCount / totalQuestions) * 100));

  return { totalQuestions, answeredCount, percent };
}
