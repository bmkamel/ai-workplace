import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const review = readFileSync("docs/reviews/meta-ai-independent-review-20261218.md", "utf8");
const response = readFileSync("docs/reviews/baz-response-meta-ai-review-20261218.md", "utf8");

describe("Meta AI independent review record", () => {
  it("records the review faithfully with its Object on paid launch", () => {
    expect(review).toContain("لا إجماع مع أي وكيل آخر");
    expect(review).toContain("**Object**");
    expect(review).toContain("Powered by AI");
  });

  it("claims no consensus and keeps the launch gate closed", () => {
    expect(response).toContain("No consensus is claimed");
    expect(response).toContain("ACCEPTED 0");
    expect(response).toContain("PAID_SUBSCRIPTIONS_ENABLED = false");
    expect(response).toContain("SME sign-off still **PENDING**");
  });
});
