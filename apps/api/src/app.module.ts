import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { join } from "node:path";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { AssessmentsModule } from "./assessments/assessments.module";
import { AuthModule } from "./auth/auth.module";
import { CategoriesModule } from "./categories/categories.module";
import { OrganizationModule } from "./organization/organization.module";
import { PrismaModule } from "./prisma/prisma.module";
import { QuestionsModule } from "./questions/questions.module";
import { RecommendationsModule } from "./recommendations/recommendations.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      /** Monorepo : `.env` à la racine du repo quand `cwd` est `apps/api`. */
      envFilePath: [join(process.cwd(), "../../.env"), ".env"],
    }),
    PrismaModule,
    AuthModule,
    OrganizationModule,
    CategoriesModule,
    QuestionsModule,
    RecommendationsModule,
    AssessmentsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
