import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { resolveCategoryId } from "../questionnaire/utils/resolve-category-id";

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.category.findMany({
      where: { isActive: true },
      orderBy: { order: "asc" },
    });
  }

  async findOne(idOrCode: string) {
    const id = await resolveCategoryId(this.prisma, idOrCode);
    if (!id) {
      throw new NotFoundException("Catégorie introuvable.");
    }

    const category = await this.prisma.category.findFirst({
      where: { id, isActive: true },
    });
    if (!category) {
      throw new NotFoundException("Catégorie introuvable.");
    }
    return category;
  }
}
