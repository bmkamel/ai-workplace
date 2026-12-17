import { describe, it, expect } from "vitest";
import { virtualClock, buildPressureEvent, pressureFeedback } from "../../src/lib/pressure-mechanics";
import { EMAIL_SCENARIOS, scoreEmailReply } from "../../src/data/email-training";
import { EXCEL_TASKS, checkExcelTask, parseSubmittedValues } from "../../src/data/excel-tasks";
import { getCountryPack, SAUDI_PACK } from "../../src/data/country-packs";

describe("pressure mechanics", () => {
  it("virtual clock phases and close countdown", () => {
    expect(virtualClock(1).phase).toBe("normal");
    expect(virtualClock(27).phase).toBe("close-window");
    expect(virtualClock(30).phase).toBe("month-end");
    expect(virtualClock(30).daysToClose).toBe(0);
    expect(virtualClock(31).month).toBe(2);
  });
  it("month-end close beats audit, deterministic", () => {
    const a = buildPressureEvent({ completedTasks: 20, journalEntries: 30, openTasks: 2, virtualDay: 30 });
    const b = buildPressureEvent({ completedTasks: 20, journalEntries: 30, openTasks: 2, virtualDay: 30 });
    expect(a.kind).toBe("month-end-close");
    expect(a).toEqual(b);
    expect(a.checklist.length).toBeGreaterThanOrEqual(5);
  });
  it("surprise audit on cycle day with enough work, rush otherwise", () => {
    expect(buildPressureEvent({ completedTasks: 10, journalEntries: 10, openTasks: 1, virtualDay: 17 }).kind).toBe("surprise-audit");
    expect(buildPressureEvent({ completedTasks: 0, journalEntries: 0, openTasks: 1, virtualDay: 17 }).kind).toBe("deadline-rush");
  });
  it("feedback scores checklist completion", () => {
    const task = buildPressureEvent({ completedTasks: 0, journalEntries: 0, openTasks: 1, virtualDay: 5 });
    expect(pressureFeedback(task, task.checklist.length).score).toBe(100);
    expect(pressureFeedback(task, 0).score).toBe(0);
  });
});

describe("professional email training", () => {
  it("scenarios are bilingual with required facts", () => {
    expect(EMAIL_SCENARIOS.length).toBeGreaterThanOrEqual(4);
    expect(EMAIL_SCENARIOS.every((s) => s.inbox.ar && s.inbox.en && s.requiredFacts.length >= 3)).toBe(true);
  });
  it("good reply scores high, empty reply scores low", () => {
    const s = EMAIL_SCENARIOS[0];
    const good = scoreEmailReply(s, "Payment reminder: invoice INV-1042",
      "Dear Mr. Ahmed,\n\nI hope you are well. This is a reminder that invoice INV-1042 for AED 12,500 is now 15 days overdue. Please arrange payment this week, or confirm a specific payment date so we can update our records.\n\nThank you for your cooperation.\n\nBest regards,\nAccounts Team");
    expect(good.score).toBeGreaterThanOrEqual(85);
    const bad = scoreEmailReply(s, "", "pay now");
    expect(bad.score).toBeLessThan(40);
    expect(bad.feedback.length).toBeGreaterThan(0);
  });
});

describe("excel practical tasks", () => {
  it("expected values are internally consistent", () => {
    const vat = EXCEL_TASKS.find((t) => t.id === "sales-vat-summary")!;
    const v = Object.fromEntries(vat.expected.map((e) => [e.key, e.value]));
    expect(v.subtotal + v.vat).toBe(v.total);
    expect(v.vat).toBe(v.subtotal * 0.05);
  });
  it("checker accepts key,value and plain ordered values", () => {
    const task = EXCEL_TASKS[0];
    expect(checkExcelTask(task, "subtotal,60000\nvat,3000\ntotal,63000").score).toBe(100);
    expect(checkExcelTask(task, "60000\n3000\n63000").score).toBe(100);
    expect(checkExcelTask(task, "60000\n999\n63000").score).toBeLessThan(100);
    expect(parseSubmittedValues("vat,3000", task).vat).toBe(3000);
  });
});

describe("Saudi country pack", () => {
  it("resolves by code/aliases with SAR and VAT 15%", () => {
    expect(getCountryPack("SA")?.code).toBe("SA");
    expect(getCountryPack("السعودية")?.currency.code).toBe("SAR");
    const vat = SAUDI_PACK.sections.find((s) => s.id === "vat");
    expect(vat?.points[0].en).toContain("15%");
    expect(SAUDI_PACK.sections.map((s) => s.id)).toEqual(["vat", "zakat-income-tax", "payroll-gosi", "e-invoicing-zatca", "accounting-records-audit", "work-language"]);
    expect(SAUDI_PACK.sources.length).toBeGreaterThanOrEqual(3);
    expect(SAUDI_PACK.filingCalendar.length).toBeGreaterThanOrEqual(4);
    expect(SAUDI_PACK.reviewedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
