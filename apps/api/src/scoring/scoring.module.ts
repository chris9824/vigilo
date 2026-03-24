import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { PrismaModule } from "../prisma/prisma.module";
import { ScoringService } from "./scoring.service";

@Module({
  imports: [PrismaModule, AuthModule],
  providers: [ScoringService],
  exports: [ScoringService],
})
export class ScoringModule {}
