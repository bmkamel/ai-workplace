import { describe, expect, it } from "vitest";
import {
  ledgerEvidencePayload, normalizeLedgerEvents, parseLedgerEvidencePayload,
  reproduceGrade, type LedgerEvent,
} from "@/lib/ledger-evidence";
import {
  attemptEvidencePayload, buildAttemptEvidence, parseAttemptEvidencePayload,
} from "@/lib/attempt-evidence";
import { COUNTRY_TASKS, egyptVatFilingDeadline } from "@/data/country-tasks";
import { parsePracticeKey, practiceChallengeKey } from "@/lib/practice-evidence";

const egVendor: LedgerEvent = {
  documentType: "vendor-invoice", system: "odoo", screenId: "odoo-vendor-bill",
  ref: "BILL/1", date: "2026-01-15", period: "2026-01",
  countryPackId: "EG", countryPackVersion: "2026-12-16",
  netCents: 100_000, taxRatePercent: 14, taxCents: 14_000, grossCents: 114_000,
  lines: [
    { account: "6020", debitCents: 100_000, creditCents: 0 },
    { account: "1150", debitCents: 14_000, creditCents: 0 },
    { account: "2010", debitCents: 0, creditCents: 114_000 },
  ],
};
const aeCustomer: LedgerEvent = {
  documentType: "customer-invoice", system: "quickbooks", screenId: "quickbooks-invoice",
  ref: "INV-1", date: "2026-02-10", period: "2026-02",
  countryPackId: "AE", countryPackVersion: "2026-12-17",
  netCents: 200_000, taxRatePercent: 5, taxCents: 10_000, grossCents: 210_000,
  lines: [
    { account: "1100", debitCents: 210_000, creditCents: 0 },
    { account: "4011", debitCents: 0, creditCents: 200_000 },
    { account: "2050", debitCents: 0, creditCents: 10_000 },
  ],
};

describe("IR-07 ledger-event evidence + independent verifier", () => {
  it("Egypt VAT 14% vendor invoice passes server re-grading", () => {
    const g = reproduceGrade([egVendor]);
    expect(g.passed).toBe(true);
    expect(g.score).toBe(100);
    expect(g.hardFailures).toEqual([]);
  });

  it("UAE VAT 5% customer invoice passes; Egypt rate on UAE pack fails", () => {
    expect(reproduceGrade([aeCustomer]).passed).toBe(true);
    const wrongRate = { ...aeCustomer, taxRatePercent: 14, taxCents: 28_000, grossCents: 228_000,
      lines: [
        { account: "1100", debitCents: 228_000, creditCents: 0 },
        { account: "4011", debitCents: 0, creditCents: 200_000 },
        { account: "2050", debitCents: 0, creditCents: 28_000 },
      ] };
    const g = reproduceGrade([wrongRate]);
    expect(g.passed).toBe(false);
    expect(g.hardFailures.join(" ")).toContain("vat-amount");
  });

  it("reproduces the same score from stored server events alone; tampered client score ignored", async () => {
    const envelope = await buildAttemptEvidence({
      ownerUserId: "user-1", purpose: "practice",
      scenarioKey: practiceChallengeKey("erp", "odoo"),
      scenarioVersion: "erp-simulators/v1", rubricVersion: "erp-ledger-rubric/v1",
      graderId: "erp-ledger-reproduce", graderVersion: "ledger-grader/v1",
      graderKind: "deterministic",
      submissionId: "123e4567-e89b-42d3-a456-426614174000",
      submission: { kind: "erp", system: "odoo", events: [egVendor], clientScore: 0 },
      score: reproduceGrade([egVendor]).score, maxScore: 100, passed: true,
      ledgerEvents: [egVendor],
    });
    expect(envelope.credentialEligible).toBe(false); // practice never mints a credential
    const payload = attemptEvidencePayload(envelope);
    const stored = parseAttemptEvidencePayload(payload, true);
    expect(stored?.ledgerEvents).toEqual([egVendor]);
    // Independent verifier: only the stored events, no client score anywhere.
    expect(reproduceGrade(stored!.ledgerEvents!).score).toBe(envelope.score);
    expect(parseLedgerEvidencePayload(ledgerEvidencePayload([aeCustomer]))).toEqual([aeCustomer]);
    expect(parsePracticeKey("practice:erp:odoo")).toEqual({ kind: "erp", itemId: "odoo" });
  });

  it("unbalanced journal is a hard failure even with a claimed perfect score", () => {
    const unbalanced = { ...egVendor, lines: egVendor.lines.map((l) =>
      l.account === "2010" ? { ...l, creditCents: 100_000 } : l) };
    const g = reproduceGrade([unbalanced]);
    expect(g.passed).toBe(false);
    expect(g.hardFailures.join(" ")).toContain("balanced");
  });

  it("material extra account (incl. 2100) is a hard failure; VAT on wrong account fails", () => {
    const extra = { ...egVendor, lines: [
      { account: "6020", debitCents: 90_000, creditCents: 0 },
      { account: "6080", debitCents: 10_000, creditCents: 0 },
      { account: "1150", debitCents: 14_000, creditCents: 0 },
      { account: "2010", debitCents: 0, creditCents: 114_000 },
    ] };
    expect(reproduceGrade([extra]).hardFailures.join(" ")).toContain("extra-account");
    const loans = { ...egVendor, lines: egVendor.lines.map((l) =>
      l.account === "1150" ? { ...l, account: "2100" } : l) };
    const g = reproduceGrade([loans]);
    expect(g.passed).toBe(false);
    expect(g.hardFailures.join(" ")).toMatch(/vat-account|extra-account/);
  });

  it("F-A: impossible calendar day rejected (2026-02-30 must not roll to March)", () => {
    expect(() => normalizeLedgerEvents([{ ...egVendor, date: "2026-02-30", period: "2026-02" }])).toThrow();
    expect(() => normalizeLedgerEvents([{ ...egVendor, date: "2026-04-31", period: "2026-04" }])).toThrow();
    expect(() => normalizeLedgerEvents([{ ...egVendor, date: "2026-13-01", period: "2026-13" }])).toThrow();
    // Leap day in a leap year stays valid.
    expect(normalizeLedgerEvents([{ ...egVendor, date: "2028-02-29", period: "2028-02" }])).toHaveLength(1);
    expect(() => normalizeLedgerEvents([{ ...egVendor, date: "2026-02-29", period: "2026-02" }])).toThrow();
  });

  it("F-B: free expense/revenue line may never be a control account", () => {
    const expenseOnOutputVat = { ...egVendor, lines: egVendor.lines.map((l) =>
      l.account === "6020" ? { ...l, account: "2050" } : l) };
    const g = reproduceGrade([expenseOnOutputVat]);
    expect(g.passed).toBe(false);
    expect(g.hardFailures.join(" ")).toContain("extra-account");
    const revenueOnInputVat = { ...aeCustomer, lines: aeCustomer.lines.map((l) =>
      l.account === "4011" ? { ...l, account: "1150" } : l) };
    expect(reproduceGrade([revenueOnInputVat]).passed).toBe(false);
    const expenseOnAp = { ...egVendor, lines: egVendor.lines.map((l) =>
      l.account === "6020" ? { ...l, account: "2010" } : l) };
    expect(reproduceGrade([expenseOnAp]).passed).toBe(false);
  });

  it("normalisation rejects malformed events (period mismatch, two-sided line, bad account)", () => {
    expect(() => normalizeLedgerEvents([{ ...egVendor, period: "2026-02" }])).toThrow();
    expect(() => normalizeLedgerEvents([{ ...egVendor, lines: [{ account: "6020", debitCents: 1, creditCents: 1 }] }])).toThrow();
    expect(() => normalizeLedgerEvents([{ ...egVendor, lines: [{ account: "VAT", debitCents: 1, creditCents: 0 }] }])).toThrow();
    expect(() => normalizeLedgerEvents([])).toThrow();
  });
});

describe("IR-10 Egypt deadline calendar rule + UAE GPSSA identification", () => {
  it("Egypt Form 10 deadline is end of following month, varying by period", () => {
    expect(egyptVatFilingDeadline("2026-01")).toEqual({ dueDate: "2026-02-28", windowDays: 28 });
    expect(egyptVatFilingDeadline("2028-01")).toEqual({ dueDate: "2028-02-29", windowDays: 29 }); // leap
    expect(egyptVatFilingDeadline("2026-03")).toEqual({ dueDate: "2026-04-30", windowDays: 30 });
    expect(egyptVatFilingDeadline("2026-12")).toEqual({ dueDate: "2027-01-31", windowDays: 31 });
    const filing = COUNTRY_TASKS.find((t) => t.id === "country-eg-filing-deadline");
    expect(filing?.expectedAnswer).toBe(28);
    expect(filing?.scenario.en).toContain("January 2026");
  });

  it("UAE GPSSA scenarios identify emirate, sector, nationality, regime and salary basis", () => {
    for (const id of ["country-ae-payroll-social", "country-ae-gpssa-gov-support"]) {
      const task = COUNTRY_TASKS.find((t) => t.id === id);
      expect(task, id).toBeTruthy();
      expect(task!.scenario.en).toContain("Dubai");
      expect(task!.scenario.en).toContain("private sector");
      expect(task!.scenario.en).toContain("Abu Dhabi");
      expect(task!.scenario.en).toContain("Sharjah");
      expect(task!.scenario.en).toContain("57/2023");
      expect(task!.scenario.en.toLowerCase()).toContain("contribution salary");
      expect(task!.scenario.ar).toContain("دبي");
      expect(task!.scenario.ar).toContain("القطاع الخاص");
    }
  });
});
