import { describe, it, expect } from "vitest";
import { computeReadiness } from "../../src/lib/readiness";

describe("computeReadiness", () => {
  it("returns zero for a brand-new user", () => {
    const r = computeReadiness({ lessons: [], tasks: [], certificates: 0, hasCvAnalysis: false, competencyCount: 0 });
    expect(r.score).toBe(0);
    expect(r.band).toBe("start");
  });

  it("counts only passed lessons (>=70%) toward the lessons component", () => {
    const r = computeReadiness({
      lessons: [{ score: 7, total: 10 }, { score: 5, total: 10 }, { score: 10, total: 10 }],
      tasks: [], certificates: 0, hasCvAnalysis: true, competencyCount: 0,
    });
    expect(r.lessonsPassed).toBe(2);
    expect(r.parts.lessons).toBe(20); // 2/3 * 30
    expect(r.parts.assessment).toBe(20);
  });

  it("counts only final-status tasks and caps certificate points at 20", () => {
    const r = computeReadiness({
      lessons: [], tasks: [{ status: "completed" }, { status: "pending" }, { status: "reviewed" }, { status: "in_progress" }],
      certificates: 5, hasCvAnalysis: false, competencyCount: 0,
    });
    expect(r.tasksDone).toBe(2);
    expect(r.parts.tasks).toBe(15); // 2/4 * 30
    expect(r.parts.credentials).toBe(20); // capped
  });

  it("reaches the ready band at 70+ and never exceeds 100", () => {
    const r = computeReadiness({
      lessons: [{ score: 10, total: 10 }],
      tasks: [{ status: "approved" }],
      certificates: 2, hasCvAnalysis: true, competencyCount: 3,
    });
    expect(r.score).toBe(100);
    expect(r.band).toBe("ready");
  });
});
