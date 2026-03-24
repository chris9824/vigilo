import { IsNotEmpty, IsObject, IsString, MinLength } from "class-validator";

/**
 * Corps normalisé côté service selon le type de question :
 * BOOLEAN — { boolean: boolean }
 * SINGLE_CHOICE — { optionId: string }
 * MULTI_CHOICE — { optionIds: string[] }
 * SCALE — { scale: number }
 */
export class AnswerUpsertDto {
  @IsString()
  @MinLength(10)
  questionId!: string;

  @IsObject()
  @IsNotEmpty()
  value!: Record<string, unknown>;
}
