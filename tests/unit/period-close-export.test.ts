import { describe, expect, it } from "vitest";
import { closePeriod, type TrialBalanceAccount } from "@/lib/period-close";
import {
  buildCsv,
  neutraliseFormula,
  safeExportFilename,
  sanitizeSheetName,
  toTabular,
} from "@/lib/export-engine";

// Independent hand-computed oracle (IR-01 ECS-S04-10 / ECS-S06-12).
// Profit case, worked by hand before the engine existed:
//   Debit : bank 110,000 + AR 30,000 + inventory 20,000
//           + COGS 38,000 + salaries 22,000 + depreciation 5,000 = 225,000
//   Credit: AP 25,000 + loans 15,000 + capital 80,000 + retained 10,000
//           + sales 90,000 + other income 5,000 = 225,000
//   Net income = 95,000 - 65,000 = 30,000 profit.
//   Closing: Dr revenue 95,000 / Cr expenses 65,000 / Cr retained 30,000.
//   Post-close: Dr 160,000 = Cr 25,000 + 15,000 + 80,000 + 40,000.
const profitTb: TrialBalanceAccount[] = [
  { code: "1020", labelEn: "Bank", labelAr: "البنك", type: "asset", debit: 110000, credit: 0 },
  { code: "1100", labelEn: "Receivables", labelAr: "العملاء", type: "asset", debit: 30000, credit: 0 },
  { code: "1200", labelEn: "Inventory", labelAr: "المخزون", type: "asset", debit: 20000, credit: 0 },
  { code: "2010", labelEn: "Payables", labelAr: "الموردون", type: "liability", debit: 0, credit: 25000 },
  { code: "2100", labelEn: "Bank loans", labelAr: "قروض بنكية", type: "liability", debit: 0, credit: 15000 },
  { code: "3010", labelEn: "Share capital", labelAr: "رأس المال", type: "equity", debit: 0, credit: 80000 },
  { code: "3020", labelEn: "Retained earnings", labelAr: "الأرباح المحتجزة", type: "equity", debit: 0, credit: 10000 },
  { code: "4011", labelEn: "Sales", labelAr: "المبيعات", type: "revenue", debit: 0, credit: 90000 },
  { code: "4020", labelEn: "Other income", labelAr: "إيرادات أخرى", type: "revenue", debit: 0, credit: 5000 },
  { code: "5010", labelEn: "Cost of sales", labelAr: "تكلفة المبيعات", type: "expense", debit: 38000, credit: 0 },
  { code: "6010", labelEn: "Salaries", labelAr: "الرواتب", type: "expense", debit: 22000, credit: 0 },
  { code: "6030", labelEn: "Depreciation", labelAr: "الإهلاك", type: "expense", debit: 5000, credit: 0 },
];

describe("period close oracle", () => {
  it("closes a profit into retained earnings 3020 and balances post-close", () => {
    const r = closePeriod(profitTb);
    expect(r.revenueCents).toBe(9_500_000);
    expect(r.expenseCents).toBe(6_500_000);
    expect(r.netIncomeCents).toBe(3_000_000);
    expect(r.closingDebitCents).toBe(9_500_000);
    expect(r.closingCreditCents).toBe(9_500_000);
    const re = r.closingJournal.find((l) => l.account === "3020");
    expect(re).toMatchObject({ debitCents: 0, creditCents: 3_000_000 });
    expect(r.postCloseDebitCents).toBe(16_000_000);
    expect(r.postCloseCreditCents).toBe(16_000_000);
    expect(r.assetsCents).toBe(16_000_000);
    expect(r.liabilitiesCents).toBe(4_000_000);
    expect(r.equityAfterCloseCents).toBe(12_000_000);
    expect(r.retainedEarningsAfterCloseCents).toBe(4_000_000);
    expect(r.postCloseTrialBalance.some((a) => a.code.startsWith("4") || a.code.startsWith("5") || a.code.startsWith("6"))).toBe(false);
  });

  it("closes a loss as a debit to retained earnings, creating 3020 when absent", () => {
    // Dr bank 50,000 + expenses 70,000 = Cr capital 80,000 + sales 40,000.
    const r = closePeriod([
      { code: "1020", labelEn: "Bank", labelAr: "البنك", type: "asset", debit: 50000, credit: 0 },
      { code: "3010", labelEn: "Capital", labelAr: "رأس المال", type: "equity", debit: 0, credit: 80000 },
      { code: "4011", labelEn: "Sales", labelAr: "المبيعات", type: "revenue", debit: 0, credit: 40000 },
      { code: "6010", labelEn: "Salaries", labelAr: "الرواتب", type: "expense", debit: 70000, credit: 0 },
    ]);
    expect(r.netIncomeCents).toBe(-3_000_000);
    expect(r.closingJournal.find((l) => l.account === "3020")).toMatchObject({
      debitCents: 3_000_000,
      creditCents: 0,
    });
    expect(r.postCloseDebitCents).toBe(8_000_000);
    expect(r.postCloseCreditCents).toBe(8_000_000);
    expect(r.equityAfterCloseCents).toBe(5_000_000);
    expect(r.retainedEarningsAfterCloseCents).toBe(-3_000_000);
  });

  it("nets contra-revenue (sales returns) before closing", () => {
    // Revenue 100,000 - returns 4,000 - expenses 60,000 = 36,000 profit.
    const r = closePeriod([
      { code: "1020", labelEn: "Bank", labelAr: "البنك", type: "asset", debit: 86000, credit: 0 },
      { code: "3010", labelEn: "Capital", labelAr: "رأس المال", type: "equity", debit: 0, credit: 50000 },
      { code: "4011", labelEn: "Sales", labelAr: "المبيعات", type: "revenue", debit: 0, credit: 100000 },
      { code: "4012", labelEn: "Sales returns", labelAr: "مردودات المبيعات", type: "revenue", debit: 4000, credit: 0 },
      { code: "6010", labelEn: "Salaries", labelAr: "الرواتب", type: "expense", debit: 60000, credit: 0 },
    ]);
    expect(r.revenueCents).toBe(9_600_000);
    expect(r.netIncomeCents).toBe(3_600_000);
    expect(r.closingJournal.find((l) => l.account === "4012")).toMatchObject({
      debitCents: 0,
      creditCents: 400_000,
    });
    expect(r.closingDebitCents).toBe(r.closingCreditCents);
  });

  it("refuses an unbalanced trial balance instead of plugging the gap", () => {
    const broken = profitTb.map((a) => (a.code === "1020" ? { ...a, debit: 109999 } : a));
    expect(() => closePeriod(broken)).toThrow(/does not balance/);
  });

  it("refuses duplicate codes, two-sided balances and an empty balance", () => {
    expect(() => closePeriod([])).toThrow(/empty/);
    expect(() => closePeriod([...profitTb, profitTb[0]])).toThrow(/duplicate/);
    const twoSided = profitTb.map((a) => (a.code === "1020" ? { ...a, credit: 1 } : a));
    expect(() => closePeriod(twoSided)).toThrow(/both a debit and a credit/);
  });

  it("a period with no activity closes with an empty journal", () => {
    const r = closePeriod([
      { code: "1020", labelEn: "Bank", labelAr: "البنك", type: "asset", debit: 100, credit: 0 },
      { code: "3010", labelEn: "Capital", labelAr: "رأس المال", type: "equity", debit: 0, credit: 100 },
    ]);
    expect(r.netIncomeCents).toBe(0);
    expect(r.closingJournal).toEqual([]);
    expect(r.postCloseDebitCents).toBe(10_000);
  });
});

describe("export engine oracle", () => {
  it("keeps keys that first appear in later rows", () => {
    const t = toTabular([{ a: 1 }, { a: 2, b: "x" }]);
    expect(t.headers).toEqual(["a", "b"]);
    expect(t.matrix).toEqual([
      [1, ""],
      [2, "x"],
    ]);
  });

  it("neutralises spreadsheet formulas in text but keeps real numbers numeric", () => {
    expect(neutraliseFormula("=SUM(A1:A9)")).toBe("'=SUM(A1:A9)");
    expect(neutraliseFormula("@cmd")).toBe("'@cmd");
    expect(neutraliseFormula("-5")).toBe("'-5");
    const csv = buildCsv([{ label: "=1+1", amount: -5 }], { bom: false });
    expect(csv).toBe("label,amount\r\n'=1+1,-5\r\n");
  });

  it("quotes commas, quotes and newlines; BOM and CRLF by default", () => {
    const csv = buildCsv([{ name: 'شركة "النور", فرع\nالقاهرة', value: 10 }]);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain('"شركة ""النور"", فرع\nالقاهرة",10');
    expect(csv.endsWith("\r\n")).toBe(true);
  });

  it("makes sheet names and filenames valid", () => {
    expect(sanitizeSheetName("تقرير/2026: إقفال [نهائي]")).toBe("تقرير 2026 إقفال نهائي");
    expect(sanitizeSheetName("")).toBe("Sheet1");
    expect(sanitizeSheetName("x".repeat(40))).toHaveLength(31);
    expect(safeExportFilename("period/close:2026.csv", "csv")).toBe("period close 2026.csv");
    expect(safeExportFilename("", "xlsx")).toBe("export.xlsx");
  });
});
