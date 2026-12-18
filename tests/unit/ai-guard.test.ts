import { describe, expect, it } from "vitest";
import {
  classifyProviderStatus,
  directAiFailureMessage,
  redactPii,
  validateAiGrade,
} from "@/lib/ai-guard";

/**
 * IR-12 oracle: hand-picked inputs with known outcomes. Redaction must hide
 * contact/financial identifiers yet leave accounting data intact; an invalid
 * AI grade must be NOT_GRADED, never a persisted/invented score.
 */
describe("IR-12 redactPii", () => {
  it("hides email, international phone, IBAN, Luhn-valid card and API keys", () => {
    const out = redactPii(
      "راسلني على learner@example.com أو +971 50 000 0000، IBAN AE070331234567890123456، بطاقة 4242 4242 4242 4242، مفتاح sk-1234567890abcdefghij",
    );
    expect(out).not.toContain("learner@example.com");
    expect(out).not.toContain("971");
    expect(out).not.toContain("AE070331234567890123456");
    expect(out).not.toContain("4242");
    expect(out).not.toContain("sk-");
  });

  it("leaves accounting figures, account codes, dates and standards untouched", () => {
    const text = "قيد 2026-12-18: مدين 1150 بمبلغ 16,700 ودائن 2050 بمبلغ 800 وفق IFRS 16 وIAS 1، نسبة 22.5%";
    expect(redactPii(text)).toBe(text);
  });

  it("does not redact a Luhn-invalid digit run (not a card)", () => {
    expect(redactPii("رقم مرجعي 1234 5678 9012 3456")).toContain("1234");
  });
});

describe("IR-12 validateAiGrade", () => {
  it("accepts a finite 0-100 score and bounds feedback", () => {
    expect(validateAiGrade({ score: 87.456, feedback: "جيد" })).toEqual({
      status: "graded",
      score: 87.46,
      feedback: "جيد",
    });
    expect(validateAiGrade({ score: 0 }).status).toBe("graded");
    expect(validateAiGrade({ score: 100 }).status).toBe("graded");
  });

  it("rejects missing, NaN, string and out-of-range scores as NOT_GRADED", () => {
    for (const raw of [null, undefined, {}, { score: NaN }, { score: "90" }, { score: 101 }, { score: -1 }, { score: Infinity }]) {
      expect(validateAiGrade(raw).status).toBe("not_graded");
    }
  });
});

describe("IR-12 provider failure classification", () => {
  it("maps statuses without leaking provider bodies", () => {
    expect(classifyProviderStatus(429)).toBe("rate_limited");
    expect(classifyProviderStatus(402)).toBe("payment_required");
    expect(classifyProviderStatus(503)).toBe("server_error");
    expect(classifyProviderStatus(400)).toBe("upstream_error");
    for (const kind of ["rate_limited", "payment_required", "server_error", "upstream_error", "timeout", "missing_key"] as const) {
      expect(directAiFailureMessage(kind)).not.toMatch(/LOVABLE|gateway|sk-/i);
    }
  });
});
