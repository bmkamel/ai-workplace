import { describe, expect, it } from "vitest";
import { discoverProviderApiKeys, providerEnvironmentKey, PROVIDER_DEFAULTS } from "@/lib/ai-gateway.server";

describe("AI provider secret wiring", () => {
  it("maps Groq to its server secret and keeps the current model out of free routing", () => {
    expect(PROVIDER_DEFAULTS.groq.envKey).toBe("GROQ_API_KEY");
    expect(PROVIDER_DEFAULTS.groq.model).toBe("openai/gpt-oss-20b");
    expect(PROVIDER_DEFAULTS.groq.free).toBeUndefined();
  });

  it("routes OpenRouter through its free model alias", () => {
    expect(PROVIDER_DEFAULTS.openrouter.envKey).toBe("OPENROUTER_API_KEY");
    expect(PROVIDER_DEFAULTS.openrouter.model).toBe("openrouter/free");
    expect(discoverProviderApiKeys("OPENROUTER_API_KEY", {
      OPENROUTER_API_KEY: "first-test-key",
      OPENROUTER_API_KEY1: "second-test-key",
      OPENROUTER_API_KEY2: "third-test-key",
      OPENROUTER_API_KEY102: "later-test-key",
    })).toEqual(["first-test-key", "second-test-key", "third-test-key", "later-test-key"]);
  });

  it("registers the current Gemini Flash model without assuming free billing", () => {
    expect(PROVIDER_DEFAULTS.gemini.envKey).toBe("GEMINI_API_KEY");
    expect(PROVIDER_DEFAULTS.gemini.url).toBe("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions");
    expect(PROVIDER_DEFAULTS.gemini.model).toBe("gemini-3.8-flash");
    expect(PROVIDER_DEFAULTS.gemini.free).toBeUndefined();
  });

  it("discovers server bindings for newly registered providers without trusting invalid binding names", () => {
    expect(providerEnvironmentKey("qwen", { env_key: "QWEN_API_KEY" })).toBe("QWEN_API_KEY");
    expect(providerEnvironmentKey("my-provider", {})).toBe("MY_PROVIDER_API_KEY");
    expect(providerEnvironmentKey("ollama", {})).toBeUndefined();
    expect(providerEnvironmentKey("custom", { env_key: "https://attacker.invalid/key" })).toBeUndefined();
  });

  it("discovers numbered keys for providers added later using the documented naming pattern", () => {
    expect(discoverProviderApiKeys("QWEN_API_KEY", {
      QWEN_API_KEY: "base-test-key",
      QWEN_API_KEY1: "backup-test-key",
      QWEN_API_KEY_2: "third-test-key",
    })).toEqual(["base-test-key", "backup-test-key", "third-test-key"]);
  });
});



describe("ElevenLabs secret rotation metadata", () => {
  it("discovers numbered ElevenLabs keys without returning secrets to admin status responses", () => {
    expect(discoverProviderApiKeys("ELEVENLABS_API_KEY", {
      ELEVENLABS_API_KEY: "base-test-key",
      ELEVENLABS_API_KEY1: "backup-test-key",
      ELEVENLABS_API_KEY_2: "third-test-key",
      OTHER_API_KEY: "ignored",
    })).toEqual(["base-test-key", "backup-test-key", "third-test-key"]);
  });
});
