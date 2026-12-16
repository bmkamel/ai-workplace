import { describe, it, expect } from "vitest";
import { buildExperienceCertificate } from "../../src/lib/experience-certificate";
import { COUNTRY_PACKS, getCountryPack, ksaEndOfService, uaeCorporateTax, uaeEndOfService } from "../../src/data/country-packs";
import { VIRTUAL_COLLEAGUES } from "../../src/data/virtual-colleagues";
import { buildManagerBrief } from "../../src/lib/manager-brief";
import { auditFeedback, auditStatus, closeOutcome, deadlineUrgency, MONTH_END_CHECKLIST, surpriseAudit, virtualClock } from "../../src/lib/pressure";
import { EMAIL_SCENARIOS, RUBRIC_WEIGHTS, scoreEmail } from "../../src/data/email-training";
import { EXCEL_TASKS, checkExcelTask, parseAnswersCsv } from "../../src/data/excel-tasks";
import { parseLearnerNumber } from "../../src/lib/number-parse";

describe("experience certificate", () => {
  const cert = buildExperienceCertificate({
    fullName: "Sara Ali",
    competencies: [
      { name_en: "VAT", name_ar: "الضريبة", level: 3, evidence: 2 },
      { name_en: "Journals", name_ar: "القيود", level: 5, evidence: 1 },
      { name_en: "Payroll", name_ar: "الرواتب", level: 3, evidence: 9 },
      { name_en: "Untested", level: 0 },
    ],
    evidence: { tasks: 4, journalEntries: 7, invoices: 0, meetings: 2, hours: "2.0", promotions: 1 },
    certificates: [{ reference_no: "BMK-A1", title_en: "IFRS" }, { reference_no: "BMK-A1", title_en: "dup" }],
  });
  it("ranks tested competencies by level then evidence and drops untested ones", () => {
    expect(cert.competencies.map((c) => [c.rank, c.name.en, c.level])).toEqual([[1, "Journals", 5], [2, "Payroll", 3], [3, "VAT", 3]]);
    expect(cert.competencies[0]?.levelLabel.en).toBe("Expert");
  });
  it("lists only evidence that exists and links each certificate to /verify", () => {
    expect(cert.evidence.map((e) => e.key)).toEqual(["tasks", "journalEntries", "meetings", "hours", "promotions"]);
    expect(cert.verification).toEqual([{ reference: "BMK-A1", title: { ar: "IFRS", en: "IFRS" }, path: "/verify/BMK-A1" }]);
  });
  it("is honest: simulated, not accreditation, no job guarantee, never an email as the name", () => {
    expect(cert.disclaimer.en).toMatch(/simulated/);
    expect(cert.disclaimer.en).toMatch(/not external professional accreditation/);
    expect(cert.disclaimer.en).toMatch(/does not guarantee a job/);
    const empty = buildExperienceCertificate({ fullName: "a@b.c", competencies: [], evidence: {}, certificates: [] });
    expect(empty.holder).toBe("BMK Learner");
    expect(empty.hasEvidence).toBe(false);
  });
});

describe("country packs", () => {
  it("UAE: AED, VAT 5%, AED 375,000 thresholds, 9% corporate tax, WPS, 21/30-day gratuity", () => {
    const p = getCountryPack("ae");
    const text = JSON.stringify(p);
    expect(p?.currency.code).toBe("AED");
    expect(p?.vatRatePercent).toBe(5);
    for (const needle of ["375,000", "9%", "WPS", "21 days", "30 days"]) expect(text).toContain(needle);
    expect(uaeCorporateTax(375_000)).toBe(0);
    expect(uaeCorporateTax(475_000)).toBe(9000);
    expect(uaeEndOfService(3000, 5)).toBe(10500);
    expect(uaeEndOfService(3000, 7)).toBe(16500);
    expect(uaeEndOfService(3000, 0.5)).toBe(0);
    expect(uaeEndOfService(3000, 40)).toBe(72000);
  });
  it("Saudi: SAR, VAT 15%, zakat 2.5%, income tax 20%, GOSI, end of service, e-invoicing", () => {
    const p = getCountryPack("SA");
    const text = JSON.stringify(p);
    expect(p?.currency.code).toBe("SAR");
    expect(p?.vatRatePercent).toBe(15);
    for (const needle of ["2.5%", "20%", "GOSI", "FATOORA", "120 days"]) expect(text).toContain(needle);
    expect(ksaEndOfService(6000, 5)).toBe(15000);
    expect(ksaEndOfService(6000, 8)).toBe(33000);
  });
  it("every pack is dated, sourced from official sites and mapped to accounts 1150/2050/1100", () => {
    for (const p of COUNTRY_PACKS) {
      expect(p.asOf).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(p.sources.length).toBeGreaterThanOrEqual(3);
      for (const s of p.sources) expect(s.url).toMatch(/^https:\/\/([a-z0-9-]+\.)*(gov\.ae|gov\.sa)\//);
      expect(p.coaNotes.map((n) => n.account).sort()).toEqual(["1100", "1150", "2050"]);
      expect(p.calendar.length).toBeGreaterThanOrEqual(3);
    }
    expect(getCountryPack("EG")).toBeNull();
  });
});

describe("virtual colleagues and manager brief", () => {
  it("has four fictional colleagues with roles and an escalation path", () => {
    expect(VIRTUAL_COLLEAGUES.map((c) => c.key)).toEqual(["senior_accountant", "treasury", "sales", "auditor"]);
    for (const c of VIRTUAL_COLLEAGUES) {
      expect(c.escalation.en.length).toBeGreaterThan(20);
      expect(["manager", ...VIRTUAL_COLLEAGUES.map((x) => x.key)]).toContain(c.escalatesTo);
    }
  });
  const clock = virtualClock(new Date("2026-12-01T00:00:00Z"), new Date("2026-12-10T00:00:00Z"));
  const base = { step: "task" as const, taskTitle: "Post supplier payment", tasksDone: 3, lessonsPassed: 0, certificates: 1, clock, auditOpen: false };
  it("is deterministic and built from the learner's own progress", () => {
    const a = buildManagerBrief(base);
    expect(buildManagerBrief(base)).toEqual(a);
    expect(a.greeting.en).toContain("day 10 of 30");
    expect(a.priority.en).toContain("Post supplier payment");
    expect(a.points.map((p) => p.en).join(" ")).toMatch(/3 work task/);
    expect(a.askColleague).toBe("treasury");
  });
  it("puts an open surprise audit first", () => {
    const b = buildManagerBrief({ ...base, auditOpen: true });
    expect(b.priority.en).toMatch(/audit/);
    expect(b.askColleague).toBe("auditor");
    expect(b.urgency).toBe("urgent");
  });
});

describe("pressure mechanics", () => {
  const start = new Date("2026-01-01T12:00:00Z");
  it("runs a 30-day virtual month", () => {
    expect(virtualClock(start, new Date("2026-01-01T23:00:00Z"))).toMatchObject({ day: 1, monthIndex: 0, daysToMonthEnd: 29, closeOpen: false });
    expect(virtualClock(start, new Date("2026-01-26T00:00:00Z"))).toMatchObject({ day: 26, closeOpen: true, daysToMonthEnd: 4 });
    expect(virtualClock(start, new Date("2026-01-30T00:00:00Z"))).toMatchObject({ day: 30, daysToMonthEnd: 0 });
    expect(virtualClock(start, new Date("2026-01-31T00:00:00Z"))).toMatchObject({ day: 1, monthIndex: 1 });
  });
  it("has a six-item month-end checklist with consequences by completion", () => {
    expect(MONTH_END_CHECKLIST).toHaveLength(6);
    const all = MONTH_END_CHECKLIST.map((i) => i.key);
    expect(closeOutcome(all, 0).rating).toBe("clean");
    expect(closeOutcome(all.slice(0, 5), 2).rating).toBe("minor");
    expect(closeOutcome(all.slice(0, 2), 2).rating).toBe("late");
    expect(closeOutcome(all.slice(0, 4), 0).rating).toBe("late");
    expect(closeOutcome([], 0).rating).toBe("failed");
    expect(closeOutcome([], 29)).toMatchObject({ rating: "minor" });
    expect(closeOutcome([], 29).consequence.en).toMatch(/opens on day 26/);
    expect(closeOutcome([], 0).feedback.en).toMatch(/inside the simulation only/);
    expect(closeOutcome(["bank_rec"], 3).feedback.en).toContain("Agree customer and supplier balances");
  });
  it("generates the same surprise audit for the same learner and month", () => {
    const a = surpriseAudit("user-1", 2);
    expect(surpriseAudit("user-1", 2)).toEqual(a);
    expect(["vat", "receivables", "payroll", "inventory"]).toContain(a.area);
    expect(a.day).toBeGreaterThanOrEqual(5);
    expect(a.day).toBeLessThanOrEqual(20);
    expect(a.requests).toHaveLength(3);
    const areas = new Set(Array.from({ length: 60 }, (_, i) => surpriseAudit(`u${i}`, i).area));
    expect(areas.size).toBe(4);
    expect(auditStatus(a, a.day - 1)).toBe("upcoming");
    expect(auditStatus(a, a.dueDay)).toBe("open");
    expect(auditStatus(a, a.dueDay + 1)).toBe("overdue");
    expect(auditFeedback(3, 3, "open").en).toMatch(/no findings/);
    expect(auditFeedback(1, 3, "overdue").en).toMatch(/missing-documents/);
  });
  it("raises urgency as a deadline approaches", () => {
    expect([10, 4, 1, -1].map(deadlineUrgency)).toEqual(["calm", "watch", "urgent", "overdue"]);
  });
});

describe("professional email training", () => {
  it("has the four scenarios and a rubric totalling 100", () => {
    expect(EMAIL_SCENARIOS.map((s) => s.id)).toEqual(["invoice-payment-request", "vat-clarification", "audit-documents", "variance-explanation"]);
    expect(Object.keys(RUBRIC_WEIGHTS)).toEqual(["subject", "greeting", "structure", "numbers", "facts", "closing"]);
    expect(Object.values(RUBRIC_WEIGHTS).reduce((a, b) => a + b, 0)).toBe(100);
  });
  const vat = EMAIL_SCENARIOS[1]!;
  it("gives full marks to a complete reply and explains each mark", () => {
    const body = "Dear Al Waha Services team,\n\nThank you for your message. The quotation of AED 10,000 was the net amount excluding VAT. VAT at 5% adds AED 500, which brings the invoice total to AED 10,500.\n\nPlease let me know if you need a copy of the tax invoice.\n\nKind regards,\nAccounts team";
    const s = scoreEmail(vat, "Re: VAT on your invoice", body);
    expect(s.total).toBe(100);
    expect(s.band).toBe("strong");
    expect(s.lines.every((l) => l.missing.length === 0)).toBe(true);
  });
  it("is deterministic and names what is missing", () => {
    const s = scoreEmail(vat, "", "the difference is tax");
    expect(scoreEmail(vat, "", "the difference is tax")).toEqual(s);
    expect(s.band).toBe("needs_work");
    const numbers = s.lines.find((l) => l.key === "numbers");
    expect(numbers?.earned).toBe(0);
    expect(numbers?.missing).toHaveLength(4);
    expect(s.lines.find((l) => l.key === "greeting")?.earned).toBe(0);
  });
  it("scores an Arabic email with Arabic-Indic digits", () => {
    const body = "السادة مؤسسة الواحة للخدمات،\n\nنشكركم على رسالتكم. عرض السعر بمبلغ ١٠٬٠٠٠ درهم كان صافيًا قبل الضريبة. ضريبة القيمة المضافة بنسبة ٥٪ تضيف ٥٠٠ درهم، فيصبح إجمالي الفاتورة ١٠٬٥٠٠ درهم.\n\nيسعدنا تزويدكم بنسخة من الفاتورة الضريبية عند الحاجة.\n\nمع التحية،\nقسم الحسابات";
    expect(scoreEmail(vat, "رد: ضريبة القيمة المضافة على الفاتورة", body).total).toBeGreaterThanOrEqual(90);
  });
});

describe("practical Excel tasks", () => {
  it("has the four tasks with starter data, expected values and hints", () => {
    expect(EXCEL_TASKS.map((t) => t.id)).toEqual(["vat-summary", "receivables-ageing", "net-payroll", "budget-variance"]);
    for (const t of EXCEL_TASKS) {
      expect(t.starterCsv.split("\n").length).toBeGreaterThan(3);
      for (const a of t.answers) expect(a.hint.en.length).toBeGreaterThan(3);
    }
  });
  it("expected values follow from the starter data", () => {
    const rows = (id: string) => EXCEL_TASKS.find((t) => t.id === id)!.starterCsv.trim().split("\n").slice(1).map((r) => r.split(","));
    const exp = (id: string, key: string) => EXCEL_TASKS.find((t) => t.id === id)!.answers.find((a) => a.key === key)!.expected;
    const vat = rows("vat-summary");
    const sales = vat.filter((r) => r[0] === "Sale").reduce((s, r) => s + Number(r[2]), 0);
    const purchases = vat.filter((r) => r[0] === "Purchase").reduce((s, r) => s + Number(r[2]), 0);
    expect(exp("vat-summary", "output_vat")).toBe(sales * 0.05);
    expect(exp("vat-summary", "net_vat")).toBe(sales * 0.05 - purchases * 0.05);
    const asAt = Date.UTC(2026, 11, 31);
    const aged = rows("receivables-ageing").map((r) => ({ days: (asAt - Date.parse(`${r[2]}T00:00:00Z`)) / 86_400_000, amount: Number(r[3]) }));
    const bucket = (lo: number, hi: number) => aged.filter((a) => a.days > lo && a.days <= hi).reduce((s, a) => s + a.amount, 0);
    expect([bucket(-1, 30), bucket(30, 60), bucket(60, 90), bucket(90, 9999)]).toEqual([6500, 3000, 2500, 4000]);
    expect(exp("receivables-ageing", "total")).toBe(15000);
    const pay = rows("net-payroll");
    expect(exp("net-payroll", "net")).toBe(pay.reduce((s, r) => s + Number(r[1]) + Number(r[2]) - Number(r[3]), 0));
    const bud = rows("budget-variance");
    expect(exp("budget-variance", "expense_variance")).toBe(bud.slice(1).reduce((s, r) => s + Number(r[2]) - Number(r[1]), 0));
    expect(exp("budget-variance", "marketing_pct")).toBe(((6400 - 8000) / 8000) * 100);
  });
  it("checks entered values, including separators, percentages and Arabic digits", () => {
    const task = EXCEL_TASKS[3]!;
    const ok = checkExcelTask(task, { revenue_variance: "-8,000", revenue_pct: "-8%", salaries_pct: "0.05", marketing_pct: "(20)", expense_variance: "٤٠٠" });
    expect(ok.passed).toBe(true);
    const bad = checkExcelTask(task, { revenue_variance: "8000", revenue_pct: "" });
    expect(bad.passed).toBe(false);
    expect(bad.correct).toBe(0);
    expect(bad.lines[1]?.entered).toBeNull();
  });
  it("accepts a pasted CSV by key or by label", () => {
    const task = EXCEL_TASKS[0]!;
    const parsed = parseAnswersCsv(task, "total_sales,24,800\nOutput VAT (2050),1240\nضريبة المدخلات (1150);460\nnet_vat\t780\nunknown,1");
    expect(parsed).toEqual({ total_sales: "24800", output_vat: "1240", input_vat: "460", net_vat: "780" });
    expect(checkExcelTask(task, parsed).passed).toBe(true);
  });
  it("parses learner numbers safely", () => {
    expect(parseLearnerNumber("AED 1,240.50")).toBe(1240.5);
    expect(parseLearnerNumber("abc")).toBeNull();
    expect(parseLearnerNumber("1.2.3")).toBeNull();
  });
});
