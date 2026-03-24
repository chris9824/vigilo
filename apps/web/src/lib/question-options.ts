import type { QuestionOption } from "@/lib/types";

export function parseQuestionOptions(raw: unknown): QuestionOption[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (o): o is QuestionOption =>
      typeof o === "object" &&
      o !== null &&
      "id" in o &&
      typeof (o as QuestionOption).id === "string",
  );
}
