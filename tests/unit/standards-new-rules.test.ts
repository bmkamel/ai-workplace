import { describe, it, expect } from "vitest";
import { validateEntry, type JournalEntry } from "../../src/lib/standards-validator";

const base: JournalEntry = {
  framework: "IFRS",
  reference: "T-1",
  posting_date: "2026-06-01",
  lines: [
    { account_code: "11", account_type: "asset", debit: 100 },
    { account_code: "41", account_type: "revenue", credit: 100 },
  ],
};

describe("IFRS 18 (effective 2027-01-01)", () => {
  it("warns when income/expense lines lack a category for 2027+ postings", () => {
    const findings = validateEntry({ ...base, posting_date: "2027-02-01" });
    expect(findings.some((f) => f.code === "IFRS18_CATEGORY" && f.severity === "warning")).toBe(true);
  });

  it("does not warn before the effective date", () => {
    const findings = validateEntry({ ...base, posting_date: "2026-12-31" });
    expect(findings.some((f) => f.code === "IFRS18_CATEGORY")).toBe(false);
  });

  it("passes when lines carry an IFRS 18 category", () => {
    const findings = validateEntry({
      ...base,
      posting_date: "2027-02-01",
      lines: base.lines.map((l) => ({ ...l, ifrs18_category: "operating" as const })),
    });
    expect(findings.some((f) => f.code === "IFRS18_CATEGORY")).toBe(false);
  });

  it("does not apply to IPSAS entries", () => {
    const findings = validateEntry({ ...base, framework: "IPSAS", posting_date: "2027-02-01" });
    expect(findings.some((f) => f.code === "IFRS18_CATEGORY")).toBe(false);
  });
});

describe("IPSAS 47 Revenue (effective 2026-01-01)", () => {
  const ipsas: JournalEntry = { ...base, framework: "IPSAS", posting_date: "2026-03-01" };

  it("errors when revenue is recognised without a binding arrangement", () => {
    const findings = validateEntry({
      ...ipsas,
      lines: [
        { account_code: "11", account_type: "asset", debit: 100 },
        { account_code: "41", account_type: "revenue", credit: 100, binding_arrangement: false },
      ],
    });
    expect(findings.some((f) => f.code === "IPSAS47_NO_BINDING" && f.severity === "error")).toBe(true);
  });

  it("warns when binding arrangement is not stated", () => {
    const findings = validateEntry(ipsas);
    expect(findings.some((f) => f.code === "IPSAS47_BINDING" && f.severity === "warning")).toBe(true);
  });

  it("passes with a confirmed binding arrangement", () => {
    const findings = validateEntry({
      ...ipsas,
      lines: [
        { account_code: "11", account_type: "asset", debit: 100 },
        { account_code: "41", account_type: "revenue", credit: 100, binding_arrangement: true },
      ],
    });
    expect(findings.some((f) => f.code.startsWith("IPSAS47"))).toBe(false);
  });

  it("does not apply before 2026", () => {
    const findings = validateEntry({ ...ipsas, posting_date: "2025-12-31" });
    expect(findings.some((f) => f.code.startsWith("IPSAS47"))).toBe(false);
  });
});

describe("IPSAS 48 Transfer Expenses (effective 2026-01-01)", () => {
  it("warns when a transfer expense lacks binding-arrangement classification", () => {
    const findings = validateEntry({
      framework: "IPSAS",
      reference: "T-2",
      posting_date: "2026-03-01",
      lines: [
        { account_code: "51", account_type: "expense", debit: 50, transfer_expense: true },
        { account_code: "11", account_type: "asset", credit: 50 },
      ],
    });
    expect(findings.some((f) => f.code === "IPSAS48_TRANSFER" && f.severity === "warning")).toBe(true);
  });

  it("passes when the transfer expense is classified", () => {
    const findings = validateEntry({
      framework: "IPSAS",
      reference: "T-3",
      posting_date: "2026-03-01",
      lines: [
        { account_code: "51", account_type: "expense", debit: 50, transfer_expense: true, binding_arrangement: true },
        { account_code: "11", account_type: "asset", credit: 50 },
      ],
    });
    expect(findings.some((f) => f.code === "IPSAS48_TRANSFER")).toBe(false);
  });
});
