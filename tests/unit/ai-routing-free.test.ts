import { describe, expect, it } from "vitest";
import {
  configuredFromEnv,
  isFreeTier,
  providerTier,
  resolveProviderChain,
} from "@/lib/ai-routing";

const KNOWN = [
  "gemini", "cloudflare", "groq", "openrouter", "cerebras", "sambanova",
  "cohere", "nvidia", "mistral", "together", "huggingface", "lovable",
];

describe("free AI routing (verified 2026-12-17)", () => {
  it("classifies only recurring $0 tiers as free", () => {
    for (const code of ["gemini", "cloudflare", "groq", "openrouter"]) {
      expect(isFreeTier(code)).toBe(true);
    }
    // No free API / paid activation required / no free credits.
    for (const code of ["mistral", "together", "huggingface", "lovable"]) {
      expect(providerTier(code)).toBe("paid");
    }
    // Prototyping/evaluation/non-commercial only.
    for (const code of ["cerebras", "sambanova", "cohere", "nvidia"]) {
      expect(providerTier(code)).toBe("trial");
    }
  });

  it("orders the learner chain free-first and excludes trial providers", () => {
    const chain = resolveProviderChain({
      configured: ["lovable", "nvidia", "openrouter", "groq", "cloudflare", "gemini", "cohere"],
      known: KNOWN,
    });
    expect(chain).toEqual(["gemini", "cloudflare", "groq", "openrouter", "lovable"]);
  });

  it("admits trial providers only when explicitly allowed (internal dev)", () => {
    const chain = resolveProviderChain({
      configured: ["nvidia", "gemini", "lovable"],
      known: KNOWN,
      allowTrial: true,
    });
    expect(chain).toEqual(["gemini", "nvidia", "lovable"]);
  });

  it("requires both Cloudflare token and account id", () => {
    expect(configuredFromEnv({ CLOUDFLARE_API_TOKEN: "x" }).has("cloudflare")).toBe(false);
    expect(
      configuredFromEnv({ CLOUDFLARE_API_TOKEN: "x", CLOUDFLARE_ACCOUNT_ID: "acct" }).has("cloudflare"),
    ).toBe(true);
  });
});
