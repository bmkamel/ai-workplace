import { describe, expect, it } from "vitest";
import { NetworkError, RateLimitError } from "@lovable.dev/ai-gateway";
import { APP_ASSISTANT_SYSTEM_PROMPT, APP_ASSISTANT_TITLE, APP_FACTS } from "@/lib/app-help-facts";
import { gatewayErrorMessage } from "@/lib/app-assistant.functions";

describe("app assistant grounding", () => {
  it("grounds the model on every curated fact", () => {
    expect(APP_FACTS.length).toBeGreaterThan(5);
    for (const fact of APP_FACTS) {
      expect(APP_ASSISTANT_SYSTEM_PROMPT).toContain(fact.topic);
      expect(APP_ASSISTANT_SYSTEM_PROMPT).toContain(fact.en);
      expect(APP_ASSISTANT_SYSTEM_PROMPT).toContain(fact.ar);
    }
  });

  it("keeps every fact bilingual and distinct", () => {
    for (const fact of APP_FACTS) {
      expect(fact.en.trim().length).toBeGreaterThan(20);
      expect(fact.ar.trim().length).toBeGreaterThan(10);
      expect(fact.ar).not.toBe(fact.en);
    }
  });

  it("forbids invented prices and routes unknowns to /contact", () => {
    expect(APP_ASSISTANT_SYSTEM_PROMPT).toContain("Answer ONLY from these facts");
    expect(APP_ASSISTANT_SYSTEM_PROMPT).toContain("Never invent prices");
    expect(APP_ASSISTANT_SYSTEM_PROMPT).toContain("/contact");
  });

  it("scopes the single conversation with the fixed sentinel title", () => {
    expect(APP_ASSISTANT_TITLE).toBe("__bmk_app_help__");
  });
});

describe("app assistant failure mapping", () => {
  it("maps a daily rate limit bilingually", () => {
    const err = new RateLimitError("429");
    expect(gatewayErrorMessage(err, "ar")).toBe("تم تجاوز حد الطلبات اليوم. حاول لاحقًا.");
    expect(gatewayErrorMessage(err, "en")).toBe("Daily AI limit reached. Try again later.");
  });

  it("maps a network failure bilingually", () => {
    const err = new NetworkError("boom");
    expect(gatewayErrorMessage(err, "ar")).toBe("تعذّر الوصول إلى خدمة الذكاء الاصطناعي.");
    expect(gatewayErrorMessage(err, "en")).toBe("Could not reach the AI service.");
  });

  it("never leaks an unexpected error's own text", () => {
    const secret = "sb_secret_LeakedTokenValue";
    const out = gatewayErrorMessage(new Error(secret), "en");
    expect(out).not.toContain(secret);
    expect(out).toBe("Unexpected AI error.");
  });
});
