import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { resolveCategoryId } from "../questionnaire/utils/resolve-category-id";

const recommendationInclude = {
  category: {
    select: {
      id: true,
      code: true,
      title: true,
      order: true,
    },
  },
} satisfies Prisma.RecommendationInclude;

@Injectable()
export class RecommendationsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.recommendation.findMany({
      where: { isActive: true },
      orderBy: [{ category: { order: "asc" } }, { order: "asc" }],
      include: recommendationInclude,
    });
  }

  async findByCategory(categoryIdOrCode: string) {
    const categoryId = await resolveCategoryId(this.prisma, categoryIdOrCode);
    if (!categoryId) {
      throw new NotFoundException("Catégorie introuvable.");
    }

    return this.prisma.recommendation.findMany({
      where: { categoryId, isActive: true },
      orderBy: { order: "asc" },
      include: recommendationInclude,
    });
  }
}
