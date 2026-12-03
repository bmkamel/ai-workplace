import { describe, expect, it } from "vitest";
import { isLovableProviderModel } from "@/lib/ai-gateway.server";

describe("built-in lovable AI provider", () => {
  it("accepts the model selected in admin settings", () => {
    expect(isLovableProviderModel("google/gemini-3-flash-preview")).toBe(true);
  });
  it("rejects unknown or empty models so the chain never routes blindly", () => {
    expect(isLovableProviderModel("gpt-4o-mini")).toBe(false);
    expect(isLovableProviderModel(null)).toBe(false);
  });
});
