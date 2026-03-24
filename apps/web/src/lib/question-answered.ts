import { QuestionType } from "@vigilo/shared";
import type { CategoryDto, QuestionDto } from "@/lib/types";

/**
 * Indique si une valeur stockée pour la question est considérée comme une réponse
 * (aligné sur les champs utilisés par `AssessmentQuestionField`).
 */
export function isQuestionAnswered(
  q: QuestionDto,
  value: Record<string, unknown> | undefined,
): boolean {
  if (!value || typeof value !== "object") return false;

  switch (q.type) {
    case QuestionType.BOOLEAN:
      return value.boolean === true || value.boolean === false;
    case QuestionType.SINGLE_CHOICE: {
      const id = value.optionId;
      return typeof id === "string" && id.length > 0;
    }
    case QuestionType.MULTI_CHOICE: {
      const ids = value.optionIds;
      return Array.isArray(ids) && ids.length > 0;
    }
    case QuestionType.SCALE: {
      const n = value.scale;
      return typeof n === "number" && Number.isFinite(n);
    }
    default:
      return false;
  }
}

export type UnansweredQuestionItem = {
  question: QuestionDto;
  categoryId: string;
  categoryTitle: string;
  sectionIndex: number;
};

/**
 * Liste ordonnée des questions sans réponse valide (parcours des sections puis des questions).
 */
export function listUnansweredQuestions(
  categoriesWithQuestions: Array<{
    category: CategoryDto;
    questions: QuestionDto[];
  }>,
  answersMap: Map<string, Record<string, unknown>>,
): UnansweredQuestionItem[] {
  const out: UnansweredQuestionItem[] = [];
  categoriesWithQuestions.forEach((item, sectionIndex) => {
    for (const question of item.questions) {
      const val = answersMap.get(question.id);
      if (!isQuestionAnswered(question, val)) {
        out.push({
          question,
          categoryId: item.category.id,
          categoryTitle: item.category.title,
          sectionIndex,
        });
      }
    }
  });
  return out;
}

export type SectionMissingCount = {
  categoryId: string;
  categoryTitle: string;
  count: number;
};

export function groupUnansweredBySection(
  items: UnansweredQuestionItem[],
): SectionMissingCount[] {
  const map = new Map<string, { categoryTitle: string; count: number }>();
  for (const it of items) {
    const cur = map.get(it.categoryId);
    if (cur) cur.count += 1;
    else map.set(it.categoryId, { categoryTitle: it.categoryTitle, count: 1 });
  }
  return [...map.entries()].map(([categoryId, v]) => ({
    categoryId,
    categoryTitle: v.categoryTitle,
    count: v.count,
  }));
}
