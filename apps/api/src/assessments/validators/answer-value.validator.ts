import { BadRequestException } from "@nestjs/common";
import type { Question, QuestionType } from "@prisma/client";

type OptionItem = { id: string; label?: string; score?: number };

function getOptions(question: Question): OptionItem[] {
  const raw = question.options;
  if (!raw || !Array.isArray(raw)) {
    return [];
  }
  return raw.filter(
    (o): o is OptionItem =>
      typeof o === "object" &&
      o !== null &&
      "id" in o &&
      typeof (o as OptionItem).id === "string",
  );
}

export function validateAndNormalizeAnswerValue(
  question: Question,
  value: unknown,
): Record<string, unknown> {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new BadRequestException(
      "La réponse doit être un objet JSON (value).",
    );
  }

  const obj = value as Record<string, unknown>;
  const type = question.type as QuestionType;

  switch (type) {
    case "BOOLEAN": {
      if (typeof obj.boolean !== "boolean") {
        throw new BadRequestException(
          'Pour une question booléenne, attendu : { "boolean": true | false }.',
        );
      }
      return { boolean: obj.boolean };
    }
    case "SINGLE_CHOICE": {
      if (typeof obj.optionId !== "string" || !obj.optionId.trim()) {
        throw new BadRequestException(
          'Pour un choix unique, attendu : { "optionId": "<id>" }.',
        );
      }
      const ids = new Set(getOptions(question).map((o) => o.id));
      if (ids.size > 0 && !ids.has(obj.optionId)) {
        throw new BadRequestException("optionId inconnu pour cette question.");
      }
      return { optionId: obj.optionId };
    }
    case "MULTI_CHOICE": {
      if (!Array.isArray(obj.optionIds)) {
        throw new BadRequestException(
          'Pour un choix multiple, attendu : { "optionIds": ["id1", ...] }.',
        );
      }
      const optionIds = obj.optionIds.filter(
        (x): x is string => typeof x === "string" && x.length > 0,
      );
      const ids = new Set(getOptions(question).map((o) => o.id));
      if (ids.size > 0) {
        for (const id of optionIds) {
          if (!ids.has(id)) {
            throw new BadRequestException(`optionId inconnu : ${id}`);
          }
        }
      }
      return { optionIds };
    }
    case "SCALE": {
      if (question.scaleMin == null || question.scaleMax == null) {
        throw new BadRequestException(
          "Question d’échelle mal configurée (scaleMin / scaleMax).",
        );
      }
      const n = obj.scale;
      if (typeof n !== "number" || !Number.isInteger(n)) {
        throw new BadRequestException(
          'Pour une échelle, attendu : { "scale": <entier> }.',
        );
      }
      if (n < question.scaleMin || n > question.scaleMax) {
        throw new BadRequestException(
          `La valeur doit être entre ${question.scaleMin} et ${question.scaleMax}.`,
        );
      }
      return { scale: n };
    }
    default:
      throw new BadRequestException("Type de question non pris en charge.");
  }
}
