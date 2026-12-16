import { describe, expect, it } from "vitest";
import { MICROSOFT_APPS, MICROSOFT_TASKS } from "@/data/microsoft-suite";
import { gradeMicrosoftTask, suiteProgress } from "@/lib/microsoft-suite";
import { buildRetentionLoop } from "@/lib/retention-loop";
import { parsePracticeKey, practiceChallengeKey, summarizePracticeEvidence } from "@/lib/practice-evidence";

const good = (id: string) => {
  const t = MICROSOFT_TASKS.find((x) => x.id === id)!;
  const terms = t.checks.filter((c) => c.kind === "keywords").map((c) => c.terms![0]).join(" ");
  return { t, text: `# Title\n## Section one\n## Section two\n${terms} 12345 ${"detailed professional work with numbers and clear next steps for the manager and team ".repeat(6)}` };
};
describe("Microsoft suite foundation", () => {
  it("covers 8 apps x 3 levels, bilingual, honest file types", () => {
    expect(MICROSOFT_APPS).toHaveLength(8);
    expect(MICROSOFT_TASKS).toHaveLength(24);
    for (const a of MICROSOFT_APPS) {
      const ts = MICROSOFT_TASKS.filter((t) => t.app === a.id);
      expect(ts.map((t) => t.level).sort()).toEqual(["advanced", "foundation", "practising"]);
      for (const t of ts) { expect(t.title.ar.length).toBeGreaterThan(2); expect(t.brief.en.length).toBeGreaterThan(10); expect(t.starter.length).toBeGreaterThan(5); }
    }
    expect(new Set(MICROSOFT_TASKS.map((t) => t.id)).size).toBe(24);
  });
  it("grades a complete deliverable as pass and empty as fail", () => {
    const { t, text } = good("excel-vat-recon");
    const g = gradeMicrosoftTask(t, { text, fileName: "recon.xlsx" });
    expect(g.passed).toBe(true); expect(g.score).toBeGreaterThanOrEqual(70);
    expect(gradeMicrosoftTask(t, { text: "hi" }).passed).toBe(false);
  });
  it("grades Arabic submissions", () => {
    const t = MICROSOFT_TASKS.find((x) => x.id === "word-memo")!;
    const g = gradeMicrosoftTask(t, { text: `# مذكرة\n## قرار\n## خلفية\n## أثر\nقرار خلفية أثر موعد 5000 ${"عمل مهني مفصل بأرقام وخطوات واضحة للمدير والفريق والمتابعة ".repeat(8)}`, fileName: "memo.docx" });
    expect(g.passed).toBe(true);
  });
  it("suite progress counts per app", () => {
    expect(suiteProgress(["excel-vat-recon", "powerbi-dax"]).find((x) => x.app === "powerbi")?.passed).toBe(1);
  });
  it("microsoft evidence keys round-trip and summarise", () => {
    expect(parsePracticeKey(practiceChallengeKey("microsoft", "teams-standup"))).toEqual({ kind: "microsoft", itemId: "teams-standup" });
    const s = summarizePracticeEvidence([{ challenge_key: "practice:microsoft:teams-standup", score: 90, created_at: "2026-12-16T00:00:00Z", payload: { title_ar: "تحديث", title_en: "Standup" } }]);
    expect(s.itemsPassed).toBe(1);
    expect(s.byKind.find((k) => k.kind === "microsoft")?.itemsPassed).toBe(1);
  });
});
describe("retention loop + value report", () => {
  const ev = summarizePracticeEvidence([
    { challenge_key: "practice:microsoft:excel-vat-recon", score: 90, created_at: "2026-12-10T00:00:00Z" },
    { challenge_key: "practice:email:x", score: 80, created_at: "2026-12-10T00:00:00Z" },
  ]);
  it("flags at-risk after 7 days and offers winback preserving progress", () => {
    const loop = buildRetentionLoop({ evidence: ev, lastActiveAt: "2026-12-01T00:00:00Z", now: new Date("2026-12-16T00:00:00Z"), country: "UAE", program: "Accounting" });
    expect(loop.churnRisk).toBe("at-risk"); expect(loop.winback?.en).toContain("preserved");
    expect(loop.nextMilestone?.target).toBe(5);
  });
  it("never fabricates money ROI without learner hourly value", () => {
    const loop = buildRetentionLoop({ evidence: ev, lastActiveAt: "2026-12-16T00:00:00Z", now: new Date("2026-12-16T00:00:00Z"), country: "Saudi", program: "Finance" });
    expect(loop.valueReport.moneyValue).toBeNull(); expect(loop.valueReport.roiMultiple).toBeNull();
    const withValue = buildRetentionLoop({ evidence: ev, lastActiveAt: null, now: new Date(), country: "Egypt", program: "HR", hourlyValue: 100, currency: "EGP", subscriptionMonthly: 50 });
    expect(withValue.valueReport.moneyValue).toBeGreaterThan(0); expect(withValue.valueReport.roiMultiple).toBeGreaterThan(0);
  });
  it("manager escalates overdue meeting items (memory, not generic chat)", () => {
    const loop = buildRetentionLoop({ evidence: ev, lastActiveAt: null, now: new Date(), country: "UAE", program: "Accounting", overdueActionItems: 3, openActionItems: 4 });
    expect(loop.managerBrief.en).toContain("3 overdue"); expect(loop.colleagueRecall.en).toContain("4 open");
  });
});
