import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { COUNTRY_PACKS } from "@/data/country-packs";
import { COUNTRY_PACK_META, getCountryPackMeta } from "@/data/country-pack-meta";
import { PUBLIC_AI_LIMITS } from "@/lib/ai-access-policy";

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

describe("country pack content is server-gated (2026-12-19 critical)", () => {
  it("client metadata mirrors full packs on code/name/currency/rates", () => {
    expect(COUNTRY_PACK_META.map((m) => m.code)).toEqual(COUNTRY_PACKS.map((p) => p.code));
    for (const pack of COUNTRY_PACKS) {
      const meta = getCountryPackMeta(pack.code);
      expect(meta?.name).toEqual(pack.name);
      expect(meta?.currency).toEqual(pack.currency);
      expect(meta?.reviewedAt).toBe(pack.reviewedAt);
      expect(meta?.simulation?.vatRatePercent ?? null).toBe(pack.simulation?.vatRatePercent ?? null);
      expect(meta?.simulation?.vatInForce ?? null).toBe(pack.simulation?.vatInForce ?? null);
    }
  });

  it("no client route/component imports the full pack content", () => {
    const clientFiles = [...walk("src/routes"), ...walk("src/components")].filter((f) => /\.tsx?$/.test(f));
    for (const f of clientFiles) {
      const src = readFileSync(f, "utf8");
      expect(src, f).not.toMatch(/from\s+["']@\/data\/country-packs["']/);
      expect(src, f).not.toMatch(/from\s+["']@\/data\/country-tasks["']/);
    }
  });

  it("full pack content is served only behind auth", () => {
    const fn = readFileSync("src/lib/country-packs.functions.ts", "utf8");
    expect(fn).toContain("requireSupabaseAuth");
    expect(fn).toContain('await import("@/data/country-packs")');
  });
});

describe("public AI stays available but tightly bounded (owner policy)", () => {
  it("limits are strict", () => {
    expect(PUBLIC_AI_LIMITS.perIpPerDay).toBeLessThanOrEqual(5);
    expect(PUBLIC_AI_LIMITS.perSessionPerDay).toBeLessThanOrEqual(3);
    expect(PUBLIC_AI_LIMITS.globalPerDayPerInstance).toBeLessThanOrEqual(100);
    expect(PUBLIC_AI_LIMITS.maxMessageChars).toBeLessThanOrEqual(600);
  });

  it("global ceiling is a shared atomic reservation, fail-closed", () => {
    const fn = readFileSync("src/lib/public-assistant.functions.ts", "utf8");
    expect(fn).toContain("checkDailyUsage");
    expect(fn).toContain("ai_usage_daily");
    expect(fn).toContain("PUBLIC_AI_COUNTER_ID");
    expect(fn).toContain("maxRetries: 0");
  });
});
