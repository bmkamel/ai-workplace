import { describe, expect, it } from "vitest";
import {
  AI_ACCESS_ORDER,
  PUBLIC_AI_LIMITS,
  aiAllowanceFor,
  publicAssistantLimitMessage,
  publicAssistantSystemPrompt,
  publicAssistantUnavailableMessage,
} from "@/lib/ai-access-policy";
import { PAID_SUBSCRIPTIONS_ENABLED } from "@/lib/subscription-launch";

/**
 * Owner AI access policy oracle (2026-12-19): AI is available at every
 * level — public with strict general-inquiry limits, free registered inside
 * the journey, paid tiers raising quota/depth only. Subscriptions stay off.
 */
describe("AI access policy", () => {
  it("keeps AI available at every level, public included", () => {
    for (const level of AI_ACCESS_ORDER) {
      expect(aiAllowanceFor(level).aiAvailable).toBe(true);
      expect(aiAllowanceFor(level).requiresPurchaseToday).toBe(false);
    }
    expect(PAID_SUBSCRIPTIONS_ENABLED).toBe(false);
  });

  it("limits public visitors to general inquiries with strict caps", () => {
    const pub = aiAllowanceFor("public");
    expect(pub.scope).toBe("general_inquiries");
    expect(pub.dailyLimit).toBe(PUBLIC_AI_LIMITS.perIpPerDay);
    expect(pub.monthlyCredits).toBeNull();
    expect(PUBLIC_AI_LIMITS.perSessionPerDay).toBeLessThanOrEqual(PUBLIC_AI_LIMITS.perIpPerDay);
    expect(PUBLIC_AI_LIMITS.burstPerIp).toBeLessThan(PUBLIC_AI_LIMITS.perIpPerDay);
    expect(PUBLIC_AI_LIMITS.maxMessageChars).toBeLessThanOrEqual(1000);
  });

  it("gives the free registered journey wider AI than public", () => {
    const free = aiAllowanceFor("free_registered");
    expect(free.scope).toBe("learning_journey");
    expect(free.dailyLimit).toBeGreaterThan(aiAllowanceFor("public").dailyLimit);
    expect(free.monthlyCredits).toBe(100);
  });

  it("maps paid tiers to rising quota and depth, ready but not sold", () => {
    const starter = aiAllowanceFor("starter");
    const professional = aiAllowanceFor("professional");
    const premium = aiAllowanceFor("premium");
    expect(starter.scope).toBe("learning_journey_deep");
    expect(starter.monthlyCredits).toBe(500);
    expect(professional.monthlyCredits).toBe(2000);
    expect(premium.monthlyCredits).toBe(6000);
    expect(premium.dailyLimit).toBeGreaterThan(professional.dailyLimit);
    expect(professional.dailyLimit).toBeGreaterThan(starter.dailyLimit);
  });

  it("forbids grading, answer leakage, certificates and personal data in the public prompt", () => {
    for (const lang of ["ar", "en"] as const) {
      const prompt = publicAssistantSystemPrompt(lang);
      expect(prompt).toMatch(/Never grade/);
      expect(prompt).toMatch(/never reveal answers/);
      expect(prompt).toMatch(/certificates/);
      expect(prompt).toMatch(/personal data/);
      expect(prompt).toMatch(/Paid subscriptions are not open yet/);
      expect(prompt).toContain("Powered by AI");
      expect(prompt).not.toContain("Powered by Meta AI");
    }
    expect(publicAssistantSystemPrompt("ar")).toMatch(/formal Arabic/);
  });

  it("has honest bilingual limit and unavailable fallbacks", () => {
    expect(publicAssistantLimitMessage("ar")).toContain("سجّل مجاناً");
    expect(publicAssistantLimitMessage("en")).toContain("Register free");
    expect(publicAssistantUnavailableMessage("ar")).toContain("غير متاح مؤقتاً");
    expect(publicAssistantUnavailableMessage("en")).toContain("temporarily unavailable");
  });
});
