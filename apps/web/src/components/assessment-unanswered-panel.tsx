"use client";

import { Button } from "@/components/ui/button";
import type {
  SectionMissingCount,
  UnansweredQuestionItem,
} from "@/lib/question-answered";

type Props = {
  totalUnanswered: number;
  bySection: SectionMissingCount[];
  items: UnansweredQuestionItem[];
  onGoToQuestion: (questionId: string, sectionIndex: number) => void;
};

export function AssessmentUnansweredPanel({
  totalUnanswered,
  bySection,
  items,
  onGoToQuestion,
}: Props) {
  if (totalUnanswered === 0) return null;

  const headline =
    totalUnanswered === 1
      ? "Il reste 1 question à compléter"
      : `Il reste ${totalUnanswered} questions à compléter`;

  return (
    <div
      className="mt-6 rounded-2xl border border-amber-200/90 bg-gradient-to-b from-amber-50/95 to-amber-50/40 px-5 py-5 shadow-card-sm ring-1 ring-amber-900/[0.06]"
      role="region"
      aria-label="Questions non complétées"
    >
      <p className="text-sm font-semibold text-amber-950">{headline}</p>

      {bySection.length > 0 && (
        <ul className="mt-3 space-y-1.5 text-sm text-amber-950/90">
          {bySection.map((s) => (
            <li key={s.categoryId}>
              <span className="font-medium">{s.categoryTitle}</span>
              <span className="text-amber-900/85">
                {" : "}
                {s.count === 1
                  ? "1 question manquante"
                  : `${s.count} questions manquantes`}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 border-t border-amber-200/70 pt-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-amber-900/80">
          Détail
        </p>
        <ul className="mt-2 space-y-3">
          {items.map(({ question, categoryTitle, sectionIndex }) => (
            <li
              key={question.id}
              className="flex flex-col gap-2 rounded-lg border border-amber-200/60 bg-white/60 px-3 py-2.5 text-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="text-amber-950">
                <span className="font-mono text-xs font-semibold text-amber-900">
                  {question.code}
                </span>
                <span className="text-amber-800/80"> — </span>
                <span className="text-amber-950">{question.text}</span>
                <span className="mt-1 block text-xs text-amber-900/75">
                  {categoryTitle}
                </span>
              </p>
              <Button
                type="button"
                variant="secondary"
                className="shrink-0 border-amber-200 bg-white text-amber-950 hover:bg-amber-50"
                onClick={() => onGoToQuestion(question.id, sectionIndex)}
              >
                Aller à la question
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
