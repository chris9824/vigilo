"use client";

import { QuestionType } from "@vigilo/shared";
import type { QuestionDto } from "@/lib/types";
import { parseQuestionOptions } from "@/lib/question-options";
import { Button } from "@/components/ui/button";

type Props = {
  question: QuestionDto;
  value: Record<string, unknown> | undefined;
  disabled: boolean;
  onSave: (value: Record<string, unknown>) => void;
  saving: boolean;
  lastSaved: boolean;
};

function SaveStatusRow({
  saving,
  lastSaved,
}: {
  saving: boolean;
  lastSaved: boolean;
}) {
  if (saving) {
    return (
      <div className="flex items-center gap-2 text-xs text-vigilo-fg-muted">
        <span
          className="inline-block size-3.5 animate-spin rounded-full border-2 border-slate-200 border-t-vigilo-accent"
          aria-hidden
        />
        <span>Enregistrement…</span>
      </div>
    );
  }
  if (lastSaved) {
    return (
      <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
        <span className="inline-flex size-5 items-center justify-center rounded-full bg-emerald-100 text-[11px] text-emerald-800">
          ✓
        </span>
        <span>Enregistré</span>
      </div>
    );
  }
  return null;
}

const choiceCardBase =
  "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors";
const choiceSelected =
  "border-vigilo-accent bg-indigo-50/60 ring-1 ring-vigilo-accent/20";
const choiceIdle =
  "border-vigilo-border bg-vigilo-card hover:border-slate-300 hover:bg-slate-50/80";

export function AssessmentQuestionField({
  question,
  value,
  disabled,
  onSave,
  saving,
  lastSaved,
}: Props) {
  const opts = parseQuestionOptions(question.options);

  if (question.type === QuestionType.BOOLEAN) {
    const v = value?.boolean;
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant={v === true ? "primary" : "secondary"}
            disabled={disabled}
            onClick={() => onSave({ boolean: true })}
          >
            Oui
          </Button>
          <Button
            type="button"
            variant={v === false ? "primary" : "secondary"}
            disabled={disabled}
            onClick={() => onSave({ boolean: false })}
          >
            Non
          </Button>
        </div>
        <SaveStatusRow saving={saving} lastSaved={lastSaved} />
      </div>
    );
  }

  if (question.type === QuestionType.SINGLE_CHOICE) {
    const selected = typeof value?.optionId === "string" ? value.optionId : "";
    return (
      <div className="space-y-3">
        <div className="space-y-2">
          {opts.map((o) => (
            <label
              key={o.id}
              className={`${choiceCardBase} ${
                selected === o.id ? choiceSelected : choiceIdle
              } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
            >
              <input
                type="radio"
                name={question.id}
                className="mt-1 accent-vigilo-accent"
                checked={selected === o.id}
                disabled={disabled}
                onChange={() => onSave({ optionId: o.id })}
              />
              <span className="text-sm leading-snug text-vigilo-fg">
                {o.label ?? o.id}
              </span>
            </label>
          ))}
        </div>
        <SaveStatusRow saving={saving} lastSaved={lastSaved} />
      </div>
    );
  }

  if (question.type === QuestionType.MULTI_CHOICE) {
    const raw = value?.optionIds;
    const selected = Array.isArray(raw)
      ? raw.filter((x): x is string => typeof x === "string")
      : [];

    const toggle = (id: string) => {
      const set = new Set(selected);
      if (set.has(id)) set.delete(id);
      else set.add(id);
      onSave({ optionIds: [...set] });
    };

    return (
      <div className="space-y-3">
        <div className="space-y-2">
          {opts.map((o) => (
            <label
              key={o.id}
              className={`${choiceCardBase} ${choiceIdle} ${
                disabled ? "cursor-not-allowed opacity-60" : ""
              }`}
            >
              <input
                type="checkbox"
                className="mt-1 accent-vigilo-accent"
                checked={selected.includes(o.id)}
                disabled={disabled}
                onChange={() => toggle(o.id)}
              />
              <span className="text-sm leading-snug text-vigilo-fg">
                {o.label ?? o.id}
              </span>
            </label>
          ))}
        </div>
        <SaveStatusRow saving={saving} lastSaved={lastSaved} />
      </div>
    );
  }

  if (question.type === QuestionType.SCALE) {
    const lo = question.scaleMin ?? 0;
    const hi = question.scaleMax ?? 10;
    const n =
      typeof value?.scale === "number" && Number.isInteger(value.scale)
        ? value.scale
        : lo;

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-4">
          <input
            type="range"
            min={lo}
            max={hi}
            step={1}
            value={n}
            disabled={disabled}
            onChange={(e) =>
              onSave({ scale: Number.parseInt(e.target.value, 10) })
            }
            className="h-2 w-full max-w-md cursor-pointer accent-vigilo-accent disabled:cursor-not-allowed"
          />
          <span className="min-w-[3ch] text-center text-lg font-bold tabular-nums text-vigilo-fg">
            {n}
          </span>
        </div>
        {question.helpText && (
          <p className="text-xs text-vigilo-fg-muted">{question.helpText}</p>
        )}
        <SaveStatusRow saving={saving} lastSaved={lastSaved} />
      </div>
    );
  }

  return (
    <p className="text-sm text-amber-900">
      Type de question non pris en charge par l’interface : {question.type}
    </p>
  );
}
