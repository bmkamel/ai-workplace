import { describe, expect, it } from "vitest";
import { classifyAiError, describeAiError } from "@/lib/ai-errors";

describe("AI error messages", () => {
  it("maps provider failures to a retryable friendly message without internals", () => {
    const d = describeAiError(new Error("All AI providers failed: lovable:upstream_error"), "ar");
    expect(d.retryable).toBe(true);
    expect(d.message).not.toMatch(/lovable|upstream/);
  });
  it("does not offer retry for daily limit or credits", () => {
    expect(describeAiError(new Error("Daily AI limit reached (200/day)"), "en").retryable).toBe(false);
    expect(classifyAiError(new Error("AI gateway 402"))).toBe("credits");
  });
  it("classifies rate limits and network failures as retryable", () => {
    expect(describeAiError(new Error("AI gateway 429"), "en").retryable).toBe(true);
    expect(classifyAiError(new TypeError("Failed to fetch"))).toBe("network");
  });
});
