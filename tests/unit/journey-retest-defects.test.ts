import { describe, expect, it } from "vitest";
import { createSeedState, parties, type Party } from "@/lib/sap-posting";
import { sapDocumentToLedgerEvent } from "@/lib/sap-evidence";
import { reproduceGrade, ledgerEvidencePayload, type LedgerEvent } from "@/lib/ledger-evidence";
import { summarizePracticeEvidence, type PracticeAttemptRow } from "@/lib/practice-evidence";
import { buildExperienceCertificate } from "@/lib/experience-certificate";

describe("FB60 vendor country gate with merged DB rows (retest)", () => {
  it("excludes Siemens/DE and SABIC/SA in EG, SABIC in AE, stale country-less rows", () => {
    const eg = createSeedState("2026-12-19", "EG");
    const dbRows: Party[] = [
      { id: "V100001", code: "V100001", name: "Siemens AG", country: "DE" },
      { id: "V100008", code: "V100008", name: "SABIC", country: "SA" },
      { id: "MFG-V006", code: "MFG-V006", name: "Siemens Middle East", country: "AE" },
      { id: "STALE", code: "STALE", name: "Legacy No Country" },
    ];
    eg.vendors = [...parties(eg, "vendor"), ...dbRows];
    const list = parties(eg, "vendor");
    expect(list.every((v) => v.country === "EG")).toBe(true);
    expect(list[0].name).not.toContain("Siemens");

    const ae = createSeedState("2026-12-19", "AE");
    ae.vendors = [...parties(ae, "vendor"), ...dbRows];
    expect(parties(ae, "vendor").some((v) => v.name === "SABIC")).toBe(false);
  });
});

const event = (over: Partial<LedgerEvent>): LedgerEvent => ({
  documentType: "vendor-invoice",
  system: "sap",
  screenId: "FB60",
  ref: "INV-1",
  date: "2026-12-19",
  period: "2026-12",
  countryPackId: "EG",
  countryPackVersion: "2026-12-19",
  netCents: 100000,
  taxRatePercent: 14,
  taxCents: 14000,
  grossCents: 114000,
  lines: [
    { account: "6020", debitCents: 100000, creditCents: 0 },
    { account: "1150", debitCents: 14000, creditCents: 0 },
    { account: "2010", debitCents: 0, creditCents: 114000 },
  ],
  ...over,
});

const row = (events: LedgerEvent[], at: string): PracticeAttemptRow => ({
  challenge_key: "practice:erp:sap",
  score: 100,
  passed: true,
  created_at: at,
  payload: { ...ledgerEvidencePayload(events) },
});

describe("transcript ledger counts from practice evidence (retest)", () => {
  it("counts journals/invoices, dedupes resubmission, ignores failed regrade", () => {
    const customer = event({
      documentType: "customer-invoice",
      screenId: "FB70",
      ref: "INV-2",
      lines: [
        { account: "1100", debitCents: 114000, creditCents: 0 },
        { account: "2050", debitCents: 0, creditCents: 14000 },
        { account: "4010", debitCents: 0, creditCents: 100000 },
      ],
    });
    const journal = event({
      documentType: "journal",
      screenId: "FB50",
      ref: "JE-1",
      netCents: 50000,
      taxRatePercent: 0,
      taxCents: 0,
      grossCents: 50000,
      lines: [
        { account: "6020", debitCents: 50000, creditCents: 0 },
        { account: "2020", debitCents: 0, creditCents: 50000 },
      ],
    });
    const events = [event({}), customer, journal];
    const summary = summarizePracticeEvidence([
      row(events, "2026-12-19T10:00:00Z"),
      row(events, "2026-12-19T11:00:00Z"), // identical resubmission
    ]);
    expect(summary.ledgerJournalEntries).toBe(3);
    expect(summary.ledgerInvoices).toBe(2);

    const unbalanced = event({
      ref: "BAD",
      lines: [{ account: "6020", debitCents: 100, creditCents: 0 }],
    });
    const bad = summarizePracticeEvidence([row([unbalanced], "2026-12-19T12:00:00Z")]);
    expect(bad.ledgerJournalEntries).toBe(0);
  });

  it("tested competencies count passed practice, not self-reported pressure", () => {
    const practice = summarizePracticeEvidence([
      { challenge_key: "practice:excel:task-1", score: 100, passed: true, created_at: "2026-12-19T10:00:00Z", payload: {} },
      { challenge_key: "practice:pressure:month-end", score: 100, passed: true, created_at: "2026-12-19T10:00:00Z", payload: {} },
    ]);
    const cert = buildExperienceCertificate({
      summary: { completed_tasks: 3, journal_entries: 0, invoices: 0, emails: 0, meetings: 0, reviews: 0, certificates: 0, work_hours: 1 },
      competencies: [],
      certificates: [],
      progression: [],
      practiceEvidence: practice,
    });
    expect(cert.testedCompetencyCount).toBe(1);
    expect(cert.readyForEmployerReview).toBe(true);
  });
});

describe("SAP document to ledger evidence mapper", () => {
  it("maps an EG FB60 KR document to a passing vendor-invoice event", () => {
    const state = createSeedState("2026-12-19", "EG");
    const ev = sapDocumentToLedgerEvent(
      state,
      {
        companyCode: "BMK1",
        docType: "KR",
        docNumber: "1900000001",
        fiscalYear: 2026,
        postingDate: "2026-12-19",
        documentDate: "2026-12-19",
        reference: "INV-EG-1",
        currency: "EGP",
        status: "posted",
        lines: [
          { account: "6020", dc: "D", amountCents: 100000, kind: "gl", postingKey: "40", openItem: false, cleared: false },
          { account: "1150", dc: "D", amountCents: 14000, kind: "gl", postingKey: "40", openItem: false, cleared: false },
          { account: "2010", dc: "C", amountCents: 114000, kind: "vendor", postingKey: "31", openItem: true, cleared: false },
        ],
      },
      "FB60",
    )!;
    expect(ev.documentType).toBe("vendor-invoice");
    expect(ev.taxRatePercent).toBe(14);
    expect(reproduceGrade([ev]).passed).toBe(true);
  });
});
