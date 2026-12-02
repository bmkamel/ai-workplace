import { describe, it, expect } from "vitest";
import { getPlan, isFeatureAvailable, getUserTier, PLANS } from "@/lib/launch-config";

describe("launch config", () => {
  it("free tier has 5 AI calls per day", () => {
    expect(getPlan("free").limits.ai_calls_per_day).toBe(5);
  });

  it("pro tier has custom company enabled", () => {
    expect(isFeatureAvailable("pro", "custom_company")).toBe(true);
  });

  it("free tier does not have custom company", () => {
    expect(isFeatureAvailable("free", "custom_company")).toBe(false);
  });

  it("getUserTier defaults to free for unknown metadata", () => {
    expect(getUserTier({})).toBe("free");
    expect(getUserTier({ plan_tier: "pro" })).toBe("pro");
  });

  it("all plans have both EN and AR features", () => {
    for (const plan of PLANS) {
      expect(plan.features_en.length).toBeGreaterThan(0);
      expect(plan.features_ar.length).toBeGreaterThan(0);
      expect(plan.features_en.length).toBe(plan.features_ar.length);
    }
  });
});
