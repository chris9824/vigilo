import { PrismaService } from "../../prisma/prisma.service";

/**
 * Résout un identifiant de catégorie : id Prisma (cuid) ou code stable (ex. ACCESS).
 */
export async function resolveCategoryId(
  prisma: PrismaService,
  idOrCode: string,
): Promise<string | null> {
  const raw = idOrCode.trim();
  if (!raw) {
    return null;
  }

  const byId = await prisma.category.findUnique({
    where: { id: raw },
    select: { id: true, isActive: true },
  });
  if (byId?.isActive) {
    return byId.id;
  }

  const code = raw.toUpperCase();
  const byCode = await prisma.category.findUnique({
    where: { code },
    select: { id: true, isActive: true },
  });
  return byCode?.isActive ? byCode.id : null;
}
