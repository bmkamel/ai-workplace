import { describe, expect, it } from "vitest";
import {
  applyWorkflow,
  bktUpdate,
  buildXapiStatement,
  checkpointsDue,
  masteryBand,
  mergeOfflineQueue,
  runScenario,
  scenarioScore,
  selectNextActivity,
  type ScenarioNode,
} from "@/lib/interactive-learning";

describe("BKT mastery", () => {
  it("rises on correct, falls on wrong, assisted success counts less", () => {
    expect(bktUpdate(0.25, true)).toBeGreaterThan(0.25);
    expect(bktUpdate(0.25, false)).toBeLessThan(0.25);
    expect(bktUpdate(0.25, true, { assisted: true })).toBeLessThan(bktUpdate(0.25, true));
  });
  it("bands require attempts", () => {
    expect(masteryBand(0.99, 0)).toBe("not_started");
    expect(masteryBand(0.95, 5)).toBe("mastered");
  });
});

describe("adaptive selection", () => {
  const skills = [
    { skillId: "journal", pKnown: 0.8, attempts: 5 },
    { skillId: "vat", pKnown: 0.3, attempts: 2 },
    { skillId: "judgment", pKnown: 0.1, attempts: 0 },
    { skillId: "controls", pKnown: 0.2, attempts: 1 },
  ];
  it("due review beats weakest skill", () => {
    const next = selectNextActivity({
      now: new Date("2026-12-19T12:00:00Z"),
      skills,
      candidates: [
        { id: "a", skillId: "vat", kind: "adaptive", difficulty: 2 },
        {
          id: "b",
          skillId: "journal",
          kind: "adaptive",
          difficulty: 3,
          dueAt: "2026-12-19T00:00:00Z",
        },
      ],
    });
    expect(next?.activity.id).toBe("b");
    expect(next?.reason).toBe("due_review");
  });
  it("blocked prerequisites are not selected", () => {
    const next = selectNextActivity({
      now: new Date(),
      skills: skills.map((s) => (s.skillId === "controls" ? { ...s, pKnown: 0.1 } : s)),
      candidates: [
        { id: "judge", skillId: "judgment", kind: "branching", difficulty: 4 },
        { id: "vat-item", skillId: "vat", kind: "adaptive", difficulty: 2 },
      ],
    });
    expect(next?.activity.id).toBe("vat-item");
  });
});

const nodes: ScenarioNode[] = [
  {
    id: "n1",
    prompt: { ar: "أ", en: "A" },
    choices: [
      {
        id: "good",
        label: { ar: "جيد", en: "Good" },
        nextNodeId: "n2",
        quality: 50,
        effects: { cash: 0, trust: 5, risk: -5, deadlineDays: 0 },
        feedback: { ar: "", en: "" },
      },
      {
        id: "bad",
        label: { ar: "سيئ", en: "Bad" },
        nextNodeId: "n2",
        quality: 0,
        effects: { cash: -1000, trust: -5, risk: 20, deadlineDays: 3 },
        feedback: { ar: "", en: "" },
      },
    ],
  },
  {
    id: "n2",
    prompt: { ar: "ب", en: "B" },
    choices: [
      {
        id: "end",
        label: { ar: "نهاية", en: "End" },
        nextNodeId: null,
        quality: 50,
        effects: { cash: 0, trust: 0, risk: 0, deadlineDays: 0 },
        feedback: { ar: "", en: "" },
      },
    ],
  },
];

describe("branching scenario", () => {
  it("consequences persist and score is deterministic", () => {
    const good = runScenario(nodes, ["good", "end"]);
    expect(good.finished).toBe(true);
    expect(scenarioScore(good)).toBe(100);
    expect(good.state.trust).toBe(75);
    const bad = runScenario(nodes, ["bad", "end"]);
    expect(scenarioScore(bad)).toBe(50);
    expect(bad.state.cash).toBe(99_000);
    expect(bad.state.risk).toBe(50);
  });
  it("unknown choices throw", () => {
    expect(() => runScenario(nodes, ["nope"])).toThrow();
  });
});

describe("video checkpoints", () => {
  it("only due unanswered checkpoints surface", () => {
    const cps = [
      { id: "a", atSeconds: 10, question: { ar: "", en: "" }, options: [] },
      { id: "b", atSeconds: 60, question: { ar: "", en: "" }, options: [] },
    ];
    expect(checkpointsDue(cps, 30, []).map((c) => c.id)).toEqual(["a"]);
    expect(checkpointsDue(cps, 90, ["a"]).map((c) => c.id)).toEqual(["b"]);
  });
});

describe("maker/checker/approver", () => {
  it("independent chain approves", () => {
    const r = applyWorkflow([
      { role: "maker", actorId: "a", action: "prepare" },
      { role: "checker", actorId: "b", action: "check" },
      { role: "approver", actorId: "c", action: "approve" },
    ]);
    expect(r.step).toBe("approved");
    expect(r.violations).toEqual([]);
  });
  it("self-check and self-approve are violations", () => {
    const r = applyWorkflow([
      { role: "maker", actorId: "a", action: "prepare" },
      { role: "checker", actorId: "a", action: "check" },
      { role: "checker", actorId: "b", action: "check" },
      { role: "approver", actorId: "a", action: "approve" },
    ]);
    expect(r.violations).toContain("maker_cannot_check_own_work");
    expect(r.violations).toContain("approver_must_be_independent");
    expect(r.step).not.toBe("approved");
  });
});

describe("xAPI + offline queue", () => {
  it("statement is actor-verb-object with scaled score", () => {
    const s = buildXapiStatement({
      learnerId: "u1",
      verb: "passed",
      activityId: "interactive-adaptive-x",
      activityName: { ar: "تدريب", en: "Practice" },
      score: 90,
      passed: true,
      skillIds: ["vat"],
      lang: "ar",
      timestamp: "2026-12-19T12:00:00Z",
    });
    expect(s.verb.id).toContain("passed");
    expect(s.result?.score?.scaled).toBe(0.9);
    expect(s.actor.account.name).toBe("u1");
  });
  it("queue dedupes and caps", () => {
    const item = (id: string) => ({
      clientId: id,
      kind: "adaptive",
      payload: {},
      queuedAt: "2026-12-19T00:00:00Z",
    });
    expect(mergeOfflineQueue([item("a")], [item("a"), item("b")]).map((i) => i.clientId)).toEqual([
      "a",
      "b",
    ]);
    expect(
      mergeOfflineQueue([], [item("1"), item("2"), item("3")], 2).map((i) => i.clientId),
    ).toEqual(["2", "3"]);
  });
});
