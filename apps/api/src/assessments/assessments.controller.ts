import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Put,
  StreamableFile,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import type { CurrentUserPayload } from "../common/types/current-user-payload";
import { AiService } from "../ai/ai.service";
import { PdfReportService } from "../pdf/pdf-report.service";
import { ScoringService } from "../scoring/scoring.service";
import { AssessmentsService } from "./assessments.service";
import { AnswerUpsertDto } from "./dto/answer-upsert.dto";
import { CreateAssessmentDto } from "./dto/create-assessment.dto";

@Controller("assessments")
@UseGuards(AuthGuard("jwt"))
export class AssessmentsController {
  constructor(
    private readonly assessmentsService: AssessmentsService,
    private readonly scoringService: ScoringService,
    private readonly aiService: AiService,
    private readonly pdfReportService: PdfReportService,
  ) {}

  @Post()
  create(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateAssessmentDto,
  ) {
    return this.assessmentsService.create(user.userId, dto);
  }

  @Get()
  findAll(@CurrentUser() user: CurrentUserPayload) {
    return this.assessmentsService.findAllForUser(user.userId);
  }

  @Post(":id/score")
  computeScore(
    @CurrentUser() user: CurrentUserPayload,
    @Param("id") assessmentId: string,
  ) {
    return this.scoringService.computeAndPersist(user.userId, assessmentId);
  }

  @Get(":id/score")
  getScore(
    @CurrentUser() user: CurrentUserPayload,
    @Param("id") assessmentId: string,
  ) {
    return this.scoringService.getScore(user.userId, assessmentId);
  }

  @Post(":id/ai-report")
  generateAiReport(
    @CurrentUser() user: CurrentUserPayload,
    @Param("id") assessmentId: string,
  ) {
    return this.aiService.generateAiReport(user.userId, assessmentId);
  }

  @Get(":id/ai-report")
  getAiReport(
    @CurrentUser() user: CurrentUserPayload,
    @Param("id") assessmentId: string,
  ) {
    return this.aiService.getAiReport(user.userId, assessmentId);
  }

  /**
   * Génère et télécharge un PDF (score + rapport IA). Trace dans GeneratedReport.
   */
  @Post(":id/report/pdf")
  async downloadPdfReport(
    @CurrentUser() user: CurrentUserPayload,
    @Param("id") assessmentId: string,
  ) {
    const { buffer, filename } = await this.pdfReportService.generatePdfBuffer(
      user.userId,
      assessmentId,
    );
    const safe = filename.replace(/"/g, "");
    return new StreamableFile(buffer, {
      type: "application/pdf",
      disposition: `attachment; filename="${safe}"`,
    });
  }

  @Get(":id")
  findOne(
    @CurrentUser() user: CurrentUserPayload,
    @Param("id") id: string,
  ) {
    return this.assessmentsService.findOne(user.userId, id);
  }

  @Put(":id/answers")
  upsertAnswer(
    @CurrentUser() user: CurrentUserPayload,
    @Param("id") assessmentId: string,
    @Body() dto: AnswerUpsertDto,
  ) {
    return this.assessmentsService.upsertAnswer(
      user.userId,
      assessmentId,
      dto,
    );
  }

  @Patch(":id/complete")
  complete(
    @CurrentUser() user: CurrentUserPayload,
    @Param("id") assessmentId: string,
  ) {
    return this.assessmentsService.complete(user.userId, assessmentId);
  }
}
