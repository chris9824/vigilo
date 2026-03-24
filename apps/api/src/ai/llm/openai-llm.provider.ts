import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { LlmJsonResult, LlmProvider } from "./llm-provider.token";

type OpenAiChatResponse = {
  choices?: Array<{
    message?: { content?: string | null };
  }>;
  error?: { message?: string };
};

@Injectable()
export class OpenAiLlmProvider implements LlmProvider {
  private readonly apiKey: string;
  private readonly model: string;
  private readonly baseUrl: string;

  constructor(private readonly config: ConfigService) {
    this.apiKey = this.config.getOrThrow<string>("OPENAI_API_KEY");
    this.model = this.config.get<string>("OPENAI_MODEL", "gpt-4o-mini");
    this.baseUrl = this.config.get<string>(
      "OPENAI_BASE_URL",
      "https://api.openai.com/v1",
    );
  }

  async generateJson(input: {
    systemPrompt: string;
    userContent: string;
  }): Promise<LlmJsonResult> {
    const res = await fetch(`${this.baseUrl.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: this.model,
        temperature: 0.35,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: input.systemPrompt },
          { role: "user", content: input.userContent },
        ],
      }),
    });

    const data = (await res.json()) as OpenAiChatResponse;
    if (!res.ok) {
      throw new InternalServerErrorException(
        data.error?.message ?? `OpenAI HTTP ${res.status}`,
      );
    }

    const raw = data.choices?.[0]?.message?.content;
    if (!raw || typeof raw !== "string") {
      throw new InternalServerErrorException(
        "Réponse OpenAI vide ou invalide.",
      );
    }

    return { rawJson: raw, model: this.model };
  }
}
