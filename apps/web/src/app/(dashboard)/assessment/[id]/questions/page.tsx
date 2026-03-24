"use client";

import { AssessmentStatus, QuestionType } from "@vigilo/shared";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ApiError, apiFetch } from "@/lib/api";
import type {
  AssessmentDetail,
  CategoryDto,
  QuestionDto,
} from "@/lib/types";
import { AssessmentUnansweredPanel } from "@/components/assessment-unanswered-panel";
import { AssessmentQuestionField } from "@/components/assessment-question-field";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  groupUnansweredBySection,
  isQuestionAnswered,
  listUnansweredQuestions,
} from "@/lib/question-answered";

export default function AssessmentQuestionsPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "";
  const router = useRouter();

  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [questions, setQuestions] = useState<QuestionDto[]>([]);
  const [assessment, setAssessment] = useState<AssessmentDetail | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [completeError, setCompleteError] = useState<string | null>(null);
  const [completing, setCompleting] = useState(false);
  const [activeSectionIndex, setActiveSectionIndex] = useState(0);

  const debouncers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const load = useCallback(async () => {
    if (!id) return;
    setLoadError(null);
    setInitialLoading(true);
    try {
      const [cats, qs, asst] = await Promise.all([
        apiFetch<CategoryDto[]>("/api/categories"),
        apiFetch<QuestionDto[]>("/api/questions"),
        apiFetch<AssessmentDetail>(`/api/assessments/${id}`),
      ]);
      setCategories([...cats].sort((a, b) => a.order - b.order));
      setQuestions(qs);
      setAssessment(asst);
    } catch (e) {
      setLoadError(
        e instanceof ApiError ? e.message : "Chargement impossible.",
      );
    } finally {
      setInitialLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const answersMap = useMemo(() => {
    const m = new Map<string, Record<string, unknown>>();
    if (!assessment) return m;
    for (const a of assessment.answers) {
      m.set(a.questionId, a.value);
    }
    return m;
  }, [assessment]);

  const questionsByCategory = useMemo(() => {
    const map = new Map<string, QuestionDto[]>();
    for (const c of categories) {
      const list = questions
        .filter((q) => q.categoryId === c.id)
        .sort((a, b) => a.order - b.order);
      map.set(c.id, list);
    }
    return map;
  }, [categories, questions]);

  const categoriesWithQuestions = useMemo<
    Array<{ category: CategoryDto; questions: QuestionDto[] }>
  >(() => {
    return categories
      .map((c) => ({
        category: c,
        questions: questionsByCategory.get(c.id) ?? [],
      }))
      .filter((x) => x.questions.length > 0);
  }, [categories, questionsByCategory]);

  const unanswereds = useMemo(
    () => listUnansweredQuestions(categoriesWithQuestions, answersMap),
    [categoriesWithQuestions, answersMap],
  );

  const unansweredsBySection = useMemo(
    () => groupUnansweredBySection(unanswereds),
    [unanswereds],
  );

  const categoryIdsWithUnanswered = useMemo(() => {
    return new Set(unanswereds.map((u) => u.categoryId));
  }, [unanswereds]);

  const scrollToSection = useCallback((index: number) => {
    const item = categoriesWithQuestions[index];
    if (!item) return;
    setActiveSectionIndex(index);
    const el = document.getElementById(`section-${item.category.id}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [categoriesWithQuestions]);

  const scrollToQuestion = useCallback(
    (questionId: string, sectionIndex: number) => {
      setActiveSectionIndex(sectionIndex);
      window.setTimeout(() => {
        document
          .getElementById(`question-${questionId}`)
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 80);
    },
    [],
  );

  const saveAnswer = async (questionId: string, value: Record<string, unknown>) => {
    if (!assessment || assessment.status === AssessmentStatus.COMPLETED) return;
    setSaveError(null);
    setSavingId(questionId);
    setSavedIds((prev) => {
      const next = new Set(prev);
      next.delete(questionId);
      return next;
    });
    try {
      await apiFetch(`/api/assessments/${id}/answers`, {
        method: "PUT",
        body: { questionId, value },
      });
      const fresh = await apiFetch<AssessmentDetail>(`/api/assessments/${id}`);
      setAssessment(fresh);
      setSavedIds((prev) => new Set(prev).add(questionId));
    } catch (e) {
      setSaveError(
        e instanceof ApiError ? e.message : "Enregistrement impossible.",
      );
    } finally {
      setSavingId(null);
    }
  };

  const scheduleSave = (questionId: string, value: Record<string, unknown>) => {
    const prev = debouncers.current[questionId];
    if (prev) clearTimeout(prev);
    debouncers.current[questionId] = setTimeout(() => {
      void saveAnswer(questionId, value);
      delete debouncers.current[questionId];
    }, 450);
  };

  const handleValue = (
    q: QuestionDto,
    value: Record<string, unknown>,
  ) => {
    if (q.type === QuestionType.SCALE) {
      scheduleSave(q.id, value);
    } else {
      void saveAnswer(q.id, value);
    }
  };

  const complete = async () => {
    setCompleteError(null);
    setCompleting(true);
    try {
      await apiFetch(`/api/assessments/${id}/complete`, {
        method: "PATCH",
      });
      router.push(`/assessment/${id}/results`);
    } catch (e) {
      setCompleteError(
        e instanceof ApiError ? e.message : "Finalisation impossible.",
      );
    } finally {
      setCompleting(false);
    }
  };

  if (!id) {
    return <p className="text-sm text-vigilo-danger">Identifiant manquant.</p>;
  }

  if (initialLoading && !assessment) {
    return (
      <div className="space-y-3">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-4 w-full max-w-md animate-pulse rounded bg-slate-200" />
        <div className="mt-8 h-3 w-full animate-pulse rounded-full bg-slate-200" />
        <p className="pt-4 text-sm text-vigilo-fg-muted">
          Chargement du questionnaire…
        </p>
      </div>
    );
  }

  if (loadError && !assessment) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50/90 px-5 py-6 shadow-card-sm">
        <p className="text-sm font-medium text-red-900">{loadError}</p>
        <Button type="button" className="mt-4" onClick={() => void load()}>
          Réessayer
        </Button>
      </div>
    );
  }

  if (!assessment) {
    return (
      <p className="text-sm text-vigilo-fg-muted">Chargement du questionnaire…</p>
    );
  }

  const completed = assessment.status === AssessmentStatus.COMPLETED;
  const progress = assessment.progress;
  const remaining = Math.max(
    0,
    progress.totalQuestions - progress.answeredCount,
  );

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-vigilo-accent">
            Questionnaire
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-vigilo-fg">
            {assessment.title ?? "Évaluation"}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-vigilo-fg-muted">
            Répondez par thématique. Chaque réponse est enregistrée sur le serveur
            lorsque vous validez un choix.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 text-sm">
          <Link
            href="/dashboard"
            className="font-semibold text-vigilo-fg-muted underline decoration-slate-300 underline-offset-2 hover:text-vigilo-fg"
          >
            Tableau de bord
          </Link>
          <Link
            href={`/assessment/${id}/results`}
            className="font-semibold text-vigilo-accent underline decoration-vigilo-accent/30 underline-offset-2 hover:text-vigilo-accent-hover"
          >
            Voir les résultats
          </Link>
        </div>
      </div>

      {!completed && unanswereds.length > 0 && (
        <AssessmentUnansweredPanel
          totalUnanswered={unanswereds.length}
          bySection={unansweredsBySection}
          items={unanswereds}
          onGoToQuestion={scrollToQuestion}
        />
      )}

      {completed && (
        <div className="mt-6 rounded-2xl border border-emerald-200/90 bg-emerald-50/90 px-5 py-4 text-sm text-emerald-950 shadow-card-sm">
          <p className="font-semibold">Évaluation terminée</p>
          <p className="mt-1 text-emerald-900/90">
            Les réponses sont figées. Vous pouvez consulter les résultats et le
            rapport IA.
          </p>
          <Link
            href={`/assessment/${id}/results`}
            className="mt-3 inline-block font-semibold text-emerald-900 underline decoration-emerald-600/40 underline-offset-2"
          >
            Ouvrir les résultats
          </Link>
        </div>
      )}

      {loadError && (
        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-950">
          {loadError}
        </p>
      )}

      {saveError && (
        <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-900">
          {saveError}
        </p>
      )}

      <Card className="mt-6 !p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-vigilo-fg">Progression</p>
            <p className="mt-1 text-sm text-vigilo-fg-muted">
              {progress.answeredCount} réponse
            {progress.answeredCount !== 1 ? "s" : ""}{" "}
              sur {progress.totalQuestions}
              {remaining > 0 && (
                <span className="text-vigilo-fg-muted/90">
                  {" "}
                  · {remaining} question{remaining > 1 ? "s" : ""} restante
                  {remaining > 1 ? "s" : ""}
                </span>
              )}
            </p>
          </div>
          <p className="text-2xl font-bold tabular-nums text-vigilo-fg">
            {progress.percent}
            <span className="text-lg font-semibold text-vigilo-fg-muted">%</span>
          </p>
        </div>
        <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-200/90">
          <div
            className="h-full rounded-full bg-vigilo-accent transition-[width] duration-300 ease-out"
            style={{ width: `${progress.percent}%` }}
          />
        </div>
      </Card>

      {categoriesWithQuestions.length > 1 && !completed && (
        <p className="mt-4 text-xs text-vigilo-fg-muted">
          Astuce : utilisez les onglets ci-dessous pour naviguer entre les
          thématiques.
        </p>
      )}

      {categoriesWithQuestions.length > 0 && (
        <nav
          className="sticky top-0 z-10 mt-6 -mx-4 border-b border-vigilo-border bg-vigilo-canvas/95 px-4 py-3 backdrop-blur-md sm:-mx-0 sm:px-0"
          aria-label="Sections du questionnaire"
        >
          <div className="flex flex-wrap gap-2">
            {categoriesWithQuestions.map((item, idx) => (
              <button
                key={item.category.id}
                type="button"
                onClick={() => scrollToSection(idx)}
                className={`flex max-w-[240px] items-center gap-1.5 truncate rounded-full border px-3 py-1.5 text-left text-sm font-semibold transition-colors ${
                  activeSectionIndex === idx
                    ? "border-vigilo-accent bg-vigilo-accent text-white shadow-card-sm"
                    : "border-vigilo-border bg-vigilo-card text-vigilo-fg hover:border-slate-300"
                }`}
              >
                <span className="truncate">{item.category.title}</span>
                {!completed &&
                  categoryIdsWithUnanswered.has(item.category.id) && (
                    <span
                      className={`size-2 shrink-0 rounded-full ${
                        activeSectionIndex === idx
                          ? "bg-white"
                          : "bg-amber-400"
                      }`}
                      title="Question(s) non complétée(s) dans cette thématique"
                      aria-hidden
                    />
                  )}
              </button>
            ))}
          </div>
        </nav>
      )}

      <div className="mt-10 space-y-16">
        {categoriesWithQuestions.map((item, sectionIdx) => {
          const { category: cat, questions: qs } = item;
          return (
            <section
              key={cat.id}
              id={`section-${cat.id}`}
              className="scroll-mt-36"
            >
              <div className="border-b border-vigilo-border pb-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-vigilo-fg-muted">
                  Thématique {sectionIdx + 1} / {categoriesWithQuestions.length}
                </p>
                <h2 className="mt-2 text-xl font-bold tracking-tight text-vigilo-fg">
                  {cat.title}
                </h2>
                {cat.description && (
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-vigilo-fg-muted">
                    {cat.description}
                  </p>
                )}
              </div>

              <div className="mt-8 space-y-8">
                {qs.map((q) => {
                  const val = answersMap.get(q.id);
                  const saving = savingId === q.id;
                  const lastSaved = savedIds.has(q.id);
                  const answered = isQuestionAnswered(q, val);
                  const showUnanswered = !completed && !answered;
                  return (
                    <div
                      key={q.id}
                      id={`question-${q.id}`}
                      className="scroll-mt-36"
                    >
                      <Card
                        className={`!p-6 transition-shadow ${
                          completed ? "opacity-90" : ""
                        } ${
                          showUnanswered
                            ? "border-amber-300/90 bg-amber-50/25 ring-1 ring-amber-200/70"
                            : ""
                        }`}
                      >
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          {q.code}
                        </p>
                        {showUnanswered && (
                          <span className="inline-flex items-center rounded-full border border-amber-300/80 bg-amber-100/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-950">
                            Non répondu
                          </span>
                        )}
                      </div>
                      <p className="mt-3 text-base font-semibold leading-snug text-vigilo-fg">
                        {q.text}
                      </p>
                      {q.helpText && (
                        <p className="mt-2 text-sm text-vigilo-fg-muted">{q.helpText}</p>
                      )}
                      <div className="mt-5 border-t border-vigilo-border/80 pt-5">
                        <AssessmentQuestionField
                          question={q}
                          value={val}
                          disabled={completed}
                          saving={saving}
                          lastSaved={lastSaved}
                          onSave={(value) => handleValue(q, value)}
                        />
                      </div>
                      </Card>
                    </div>
                  );
                })}
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-vigilo-border pt-6">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={sectionIdx === 0}
                  onClick={() => scrollToSection(sectionIdx - 1)}
                >
                  ← Section précédente
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={sectionIdx >= categoriesWithQuestions.length - 1}
                  onClick={() => scrollToSection(sectionIdx + 1)}
                >
                  Section suivante →
                </Button>
              </div>
            </section>
          );
        })}
      </div>

      {!completed && (
        <div className="mt-12 rounded-2xl border border-vigilo-border bg-vigilo-card p-7 shadow-card">
          {completeError && (
            <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-900">
              {completeError}
            </p>
          )}
          <p className="text-sm font-semibold text-vigilo-fg">
            Finaliser l’évaluation
          </p>
          <p className="mt-1 text-sm text-vigilo-fg-muted">
            Une fois toutes les questions complétées, vous pourrez calculer le
            score et le rapport.
          </p>
          <Button
            type="button"
            className="mt-4"
            onClick={() => void complete()}
            disabled={completing || progress.percent < 100}
          >
            {completing ? "Finalisation…" : "Terminer l’évaluation"}
          </Button>
          {progress.percent < 100 && (
            <p className="mt-3 text-sm text-vigilo-fg-muted">
              Complétez la réponse à toutes les questions ({progress.percent} %
              actuellement) pour activer ce bouton.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
