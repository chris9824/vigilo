import { PrismaClient } from "@prisma/client";
import { categoriesSeed, recommendationsSeed } from "./seed-data";

const prisma = new PrismaClient();

async function clearQuestionnaireIfNoAssessments(): Promise<boolean> {
  const count = await prisma.assessment.count();
  if (count > 0) {
    console.log(
      "[seed] Des évaluations existent — conservation des catégories / questions / recommandations existantes (upsert uniquement).",
    );
    return false;
  }

  await prisma.recommendation.deleteMany();
  await prisma.question.deleteMany();
  await prisma.category.deleteMany();
  console.log(
    "[seed] Référentiel questionnaire réinitialisé (aucune évaluation en base).",
  );
  return true;
}

async function seedCategoriesAndQuestions() {
  for (const cat of categoriesSeed) {
    const category = await prisma.category.upsert({
      where: { code: cat.code },
      create: {
        code: cat.code,
        title: cat.title,
        description: cat.description,
        order: cat.order,
        weight: cat.weight,
        isActive: true,
      },
      update: {
        title: cat.title,
        description: cat.description,
        order: cat.order,
        weight: cat.weight,
        isActive: true,
      },
    });

    for (const q of cat.questions) {
      const optionsValue =
        q.options === undefined || q.options === null ? null : q.options;

      await prisma.question.upsert({
        where: { code: q.code },
        create: {
          categoryId: category.id,
          code: q.code,
          text: q.text,
          type: q.type,
          order: q.order,
          helpText: q.helpText,
          maxScore: q.maxScore,
          scaleMin: q.scaleMin ?? null,
          scaleMax: q.scaleMax ?? null,
          options: optionsValue,
          isActive: true,
        },
        update: {
          categoryId: category.id,
          text: q.text,
          type: q.type,
          order: q.order,
          helpText: q.helpText,
          maxScore: q.maxScore,
          scaleMin: q.scaleMin ?? null,
          scaleMax: q.scaleMax ?? null,
          options: optionsValue,
          isActive: true,
        },
      });
    }
  }
}

async function seedRecommendations() {
  for (const rec of recommendationsSeed) {
    const category = await prisma.category.findUniqueOrThrow({
      where: { code: rec.categoryCode },
    });

    await prisma.recommendation.upsert({
      where: { code: rec.code },
      create: {
        code: rec.code,
        categoryId: category.id,
        title: rec.title,
        description: rec.description,
        order: rec.order,
        isActive: true,
      },
      update: {
        categoryId: category.id,
        title: rec.title,
        description: rec.description,
        order: rec.order,
        isActive: true,
      },
    });
  }
}

async function main() {
  await clearQuestionnaireIfNoAssessments();
  await seedCategoriesAndQuestions();
  await seedRecommendations();

  const counts = {
    categories: await prisma.category.count(),
    questions: await prisma.question.count(),
    recommendations: await prisma.recommendation.count(),
  };

  console.log("[seed] Référentiel chargé :", counts);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
