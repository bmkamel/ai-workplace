import { describe, expect, it } from "vitest";
import { configuredFromEnv, providerTier, resolveProviderChain } from "@/lib/ai-routing";
import { AI_SURFACES, surfaceCallOptions, surfaceSystemPrompt } from "@/lib/ai-surfaces";
import {
  buildVideoPlan, filterVideosForLanguage, formatDuration, mergeVideoPlan,
  validateVideoEntry, videoCoverage,
} from "@/lib/video-catalog";

const KNOWN = ["gemini", "groq", "openrouter", "cerebras", "deepseek", "lovable", "openai", "ollama"];

describe("free-first routing", () => {
  it("orders free before near-free before paid, lovable is not free", () => {
    expect(providerTier("lovable")).toBe("paid");
    const chain = resolveProviderChain({
      configured: new Set(["lovable", "deepseek", "groq", "gemini"]),
      known: KNOWN,
    });
    expect(chain).toEqual(["gemini", "groq", "deepseek", "lovable"]);
  });
  it("no configured key → empty chain (surface disabled, never faked)", () => {
    expect(resolveProviderChain({ configured: new Set(), known: KNOWN })).toEqual([]);
    expect(configuredFromEnv({}).size).toBe(0);
    expect(configuredFromEnv({ GROQ_API_KEY: "x" })).toEqual(new Set(["groq"]));
    expect(configuredFromEnv({ GOOGLE_GENERATIVE_AI_API_KEY: "x" })).toEqual(new Set(["gemini"]));
  });
  it("admin dbChain restricts and prioritises inside a tier; ollama opt-in only", () => {
    expect(resolveProviderChain({
      dbChain: ["groq", "gemini"], configured: new Set(["gemini", "groq", "openrouter"]), known: KNOWN,
    })).toEqual(["groq", "gemini"]);
    expect(resolveProviderChain({ configured: new Set(["ollama"]), known: KNOWN })).toEqual([]);
    expect(resolveProviderChain({ configured: new Set(["ollama"]), known: KNOWN, allowLocal: true })).toEqual(["ollama"]);
  });
});

describe("AI surfaces", () => {
  it("defines all five surfaces with grounded prompts and log/cap options", () => {
    expect(Object.keys(AI_SURFACES).sort()).toEqual(["assistant", "cv", "interview", "manager", "task_explainer"]);
    for (const id of Object.keys(AI_SURFACES) as (keyof typeof AI_SURFACES)[]) {
      expect(surfaceSystemPrompt(id, "ar")).toContain("لا تخترع");
      expect(surfaceCallOptions(id, "u1").userId).toBe("u1");
      expect(surfaceCallOptions(id, "u1").operation).toBeTruthy();
    }
  });
});

describe("video catalog", () => {
  const plan = buildVideoPlan([
    { scope: "ifrs", code: "IFRS 16", titleAr: "الإيجارات", titleEn: "Leases" },
    { scope: "ifrs", code: "IFRS 15", titleAr: "الإيرادات", titleEn: "Revenue" },
  ]);
  it("plan starts planned; coverage is honest 0%", () => {
    expect(videoCoverage(plan)).toMatchObject({ total: 2, published: 0, publishedPct: 0 });
  });
  it("published requires url+source+rights+duration; valid entry raises coverage", () => {
    const bad = { ...plan[0], status: "published" as const };
    expect(validateVideoEntry(bad).length).toBeGreaterThan(0);
    const good = { ...plan[0], status: "published" as const, url: "https://youtu.be/x", source: "produced in-house", rights: "owned", durationSec: 300 };
    expect(validateVideoEntry(good)).toEqual([]);
    expect(videoCoverage(mergeVideoPlan(plan, [good])).publishedPct).toBe(50);
  });
  it("language filter prefers UI language with fallback; duration formats", () => {
    const vids = [{ language: "ar" }, { language: "en" }];
    expect(filterVideosForLanguage(vids, true)).toEqual([{ language: "ar" }]);
    expect(filterVideosForLanguage([{ language: "en" }], true)).toEqual([{ language: "en" }]);
    expect(formatDuration(305)).toBe("5:05");
    expect(formatDuration(null)).toBeNull();
  });
});
