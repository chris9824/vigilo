import { Controller, Get, Query } from "@nestjs/common";
import { RecommendationsService } from "./recommendations.service";

@Controller("recommendations")
export class RecommendationsController {
  constructor(
    private readonly recommendationsService: RecommendationsService,
  ) {}

  @Get()
  findAll(@Query("categoryId") categoryId?: string) {
    if (categoryId?.trim()) {
      return this.recommendationsService.findByCategory(categoryId.trim());
    }
    return this.recommendationsService.findAll();
  }
}
