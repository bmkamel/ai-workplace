import { describe, it, expect } from "vitest";
import { planFor, monthlyAiCostUsd, canSpend, institutionalPool, AI_BRANDING } from "../ai-quota";
describe("ai quota", () => {
  it("professional cost well under price", () => { expect(monthlyAiCostUsd("professional",1)).toBeLessThan(3); expect(planFor("professional").priceUsdMonthly).toBe(19); });
  it("fair use blocks abuse", () => { expect(canSpend(0,199,"professional",5)).toBe(false); expect(canSpend(0,10,"professional",1)).toBe(true); });
  it("top-up extends monthly", () => { expect(canSpend(2000,0,"professional",10,100)).toBe(true); });
  it("institutional pool", () => { expect(institutionalPool(50)).toBe(100000); });
  it("no Meta claim", () => { expect(AI_BRANDING.safeWordingEn).not.toContain("Meta"); });
});
