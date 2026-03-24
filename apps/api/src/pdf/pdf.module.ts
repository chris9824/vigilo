import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { PdfReportService } from "./pdf-report.service";

@Module({
  imports: [PrismaModule],
  providers: [PdfReportService],
  exports: [PdfReportService],
})
export class PdfModule {}
