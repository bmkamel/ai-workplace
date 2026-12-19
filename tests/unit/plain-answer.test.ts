import { describe, expect, it } from "vitest";
import { plainAnswerText } from "@/lib/plain-answer";

describe("plainAnswerText", () => {
  it("strips markdown emphasis the live widget showed literally", () => {
    expect(
      plainAnswerText("المحاسبة على أساس **الاستحقاق** (Accrual) تسجّل الإيرادات"),
    ).toBe("المحاسبة على أساس الاستحقاق (Accrual) تسجّل الإيرادات");
    expect(plainAnswerText("Use __accrual__ and `VAT` *carefully*")).toBe(
      "Use accrual and VAT carefully",
    );
  });
  it("leaves plain Arabic/English wording and arithmetic untouched", () => {
    expect(plainAnswerText("الإيراد 100 * 5% = 5")).toBe("الإيراد 100 * 5% = 5");
    expect(plainAnswerText("سطر أول\nسطر ثانٍ")).toBe("سطر أول\nسطر ثانٍ");
  });
});
