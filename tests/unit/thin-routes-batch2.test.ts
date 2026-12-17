import { describe, it, expect } from "vitest";
import {
  workforceSummary,
  filterWorkforceMembers,
  countOpenWorkTasks,
  validateListing,
  listingKindLabel,
  validateOrgTrial,
  buildOrgTrialMessage,
  SIMULATOR_CATALOG,
  gradeSimulationCheck,
} from "../../src/lib/thin-routes-batch2";

describe("workforce summary", () => {
  const now = "2026-12-17T10:00:00Z";
  it("summarises chats per role with presence from recency", () => {
    const rows = workforceSummary(
      ["CEO", "CFO", "MGR"],
      [
        { role_code: "ceo", messages: [{ role: "user" }, { role: "assistant" }], updated_at: "2026-12-16T10:00:00Z" },
        { role_code: "CFO", messages: [{ role: "user" }], updated_at: "2026-11-01T10:00:00Z" },
      ],
      now,
    );
    expect(rows[0]).toMatchObject({ messageCount: 2, userMessageCount: 1, presence: "recent" });
    expect(rows[1].presence).toBe("stale");
    expect(rows[2]).toMatchObject({ messageCount: 0, lastAt: null, presence: "none" });
  });
  it("filters by search text and contacted state", () => {
    const members = [
      { role_code: "CEO", display_name: "Tariq", title_ar: "الرئيس التنفيذي", title_en: "Chief Executive" },
      { role_code: "CFO", display_name: "Bassem", title_ar: "المدير المالي", title_en: "Chief Financial" },
    ];
    const summaries = workforceSummary(["CEO", "CFO"], [
      { role_code: "CEO", messages: [{ role: "user" }], updated_at: now },
    ], now);
    expect(filterWorkforceMembers(members, summaries, "مالي", "all")).toHaveLength(1);
    expect(filterWorkforceMembers(members, summaries, "", "contacted")[0].role_code).toBe("CEO");
    expect(filterWorkforceMembers(members, summaries, "", "not-contacted")[0].role_code).toBe("CFO");
    expect(filterWorkforceMembers(members, summaries, "zzz", "all")).toEqual([]);
  });
  it("counts only non-completed work tasks as open", () => {
    expect(countOpenWorkTasks(["completed", "in_progress", "submitted", "Completed"])).toBe(2);
    expect(countOpenWorkTasks([])).toBe(0);
  });
});

describe("marketplace listing validation", () => {
  const valid = {
    title: "منهج المحاسبة المالية",
    description: "منهج تدريبي كامل يغطي القيود والقوائم المالية مع تمارين مقيّمة.",
    kind: "curriculum",
    priceCredits: 250,
    rightsConfirmed: true,
  };
  it("accepts a complete listing and labels kinds in Arabic", () => {
    expect(validateListing(valid)).toEqual([]);
    expect(listingKindLabel("mentor_pack", true)).toBe("باقة إرشاد");
    expect(listingKindLabel("unknown", true)).toBe("unknown");
  });
  it("rejects short text, bad kind, out-of-range price and missing rights", () => {
    const errors = validateListing({ title: "ab", description: "قصير", kind: "x", priceCredits: -5, rightsConfirmed: false });
    expect(errors.map((e) => e.field)).toEqual(["title", "description", "kind", "price", "rights"]);
    expect(validateListing({ ...valid, priceCredits: 10.5 }).map((e) => e.field)).toEqual(["price"]);
    expect(validateListing({ ...valid, priceCredits: 0 })).toEqual([]);
  });
});

describe("organization trial request", () => {
  const valid = {
    organization: "جامعة النيل",
    contactName: "أستاذة سارة",
    email: "sara@example.edu",
    orgType: "university",
    seats: 40,
    goal: "تأهيل خريجي المحاسبة لسوق العمل خلال فصل دراسي واحد.",
  };
  it("accepts a qualified request and builds the persisted message", () => {
    expect(validateOrgTrial(valid)).toEqual([]);
    const msg = buildOrgTrialMessage(valid, true);
    expect(msg).toContain("طلب تجربة مؤسسية");
    expect(msg).toContain("40");
    expect(msg.length).toBeGreaterThanOrEqual(10);
  });
  it("rejects bad email, zero seats and short goal", () => {
    const errors = validateOrgTrial({ ...valid, email: "nope", seats: 0, goal: "قصير" });
    expect(errors.map((e) => e.field)).toEqual(["email", "seats", "goal"]);
  });
});

describe("simulation catalogue and mini-check", () => {
  it("lists eight simulators with unique direct routes and tasks", () => {
    expect(SIMULATOR_CATALOG).toHaveLength(8);
    expect(new Set(SIMULATOR_CATALOG.map((s) => s.href)).size).toBe(8);
    for (const s of SIMULATOR_CATALOG) {
      expect(s.href.startsWith("/erp-")).toBe(true);
      expect(s.task.ar.length).toBeGreaterThan(10);
    }
  });
  it("grades the assessed check deterministically", () => {
    expect(gradeSimulationCheck(null)).toEqual({ answered: false, correct: false });
    expect(gradeSimulationCheck("b").correct).toBe(true);
    expect(gradeSimulationCheck("a").correct).toBe(false);
  });
});
