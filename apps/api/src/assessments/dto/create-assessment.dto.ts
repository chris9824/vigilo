import { IsOptional, IsString, MaxLength } from "class-validator";

export class CreateAssessmentDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  title?: string;
}
