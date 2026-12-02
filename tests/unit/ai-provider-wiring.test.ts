import { describe, expect, it } from "vitest";
import { PROVIDER_DEFAULTS } from "@/lib/ai-gateway.server";

describe("AI provider secret wiring", () => {
  it("maps Groq to its server secret", () => {
    expect(PROVIDER_DEFAULTS.groq.envKey).toBe("GROQ_API_KEY");
  });

  it("routes OpenRouter through its free model alias", () => {
    expect(PROVIDER_DEFAULTS.openrouter.envKey).toBe("OPENROUTER_API_KEY");
    expect(PROVIDER_DEFAULTS.openrouter.model).toBe("openrouter/free");
  });

  it("registers Gemini through the OpenAI-compatible API endpoint", () => {
    expect(PROVIDER_DEFAULTS.gemini.envKey).toBe("GEMINI_API_KEY");
    expect(PROVIDER_DEFAULTS.gemini.url).toBe("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions");
    expect(PROVIDER_DEFAULTS.gemini.model).toBe("gemini-3.7-flash");
  });
});
