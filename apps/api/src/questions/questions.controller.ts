import { Controller, Get, Param, Query } from "@nestjs/common";
import { QuestionsService } from "./questions.service";

@Controller("questions")
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}

  @Get()
  findAll(@Query("categoryId") categoryId?: string) {
    if (categoryId?.trim()) {
      return this.questionsService.findByCategory(categoryId.trim());
    }
    return this.questionsService.findAll();
  }
}
