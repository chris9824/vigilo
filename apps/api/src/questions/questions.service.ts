import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { resolveCategoryId } from "../questionnaire/utils/resolve-category-id";

const questionInclude = {
  category: {
    select: {
      id: true,
      code: true,
      title: true,
      order: true,
      weight: true,
    },
  },
} satisfies Prisma.QuestionInclude;

@Injectable()
export class QuestionsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.question.findMany({
      where: { isActive: true },
      orderBy: [{ category: { order: "asc" } }, { order: "asc" }],
      include: questionInclude,
    });
  }

  async findByCategory(categoryIdOrCode: string) {
    const categoryId = await resolveCategoryId(this.prisma, categoryIdOrCode);
    if (!categoryId) {
      throw new NotFoundException("Catégorie introuvable.");
    }

    return this.prisma.question.findMany({
      where: { categoryId, isActive: true },
      orderBy: { order: "asc" },
      include: questionInclude,
    });
  }
}
