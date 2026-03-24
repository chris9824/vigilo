import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { PrismaModule } from "../prisma/prisma.module";
import { AiService } from "./ai.service";
import { LLM_PROVIDER } from "./llm/llm-provider.token";
import { MockLlmProvider } from "./llm/mock-llm.provider";
import { OpenAiLlmProvider } from "./llm/openai-llm.provider";

@Module({
  imports: [PrismaModule, ConfigModule],
  providers: [
    AiService,
    {
      provide: LLM_PROVIDER,
      useFactory: (config: ConfigService) => {
        const mode = config.get<string>("AI_PROVIDER", "auto");
        const key = config.get<string>("OPENAI_API_KEY");
        if (mode === "mock") {
          return new MockLlmProvider();
        }
        if (mode === "openai") {
          if (!key) {
            return new MockLlmProvider();
          }
          return new OpenAiLlmProvider(config);
        }
        /* auto : OpenAI si clé présente, sinon mock */
        if (key) {
          return new OpenAiLlmProvider(config);
        }
        return new MockLlmProvider();
      },
      inject: [ConfigService],
    },
  ],
  exports: [AiService],
})
export class AiModule {}
