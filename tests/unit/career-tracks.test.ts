import { describe, expect, it } from "vitest";
import { CAREER_TRACKS, TRACK_IP_DISCLAIMER } from "@/data/career-tracks";
import {
  buildMockExam,
  buildTrackEvidence,
  evaluateReadiness,
  questionsForTrack,
  scoreMockExam,
  validateQuestionBank,
} from "@/lib/career-tracks";
import { buildExperienceCertificate } from "@/lib/experience-certificate";

describe("career tracks curriculum + bank", () => {
  it("has both tracks, bilingual, with IP disclaimer", () => {
    expect(CAREER_TRACKS.map((t) => t.id)).toEqual([
      "non-accountants",
      "cma-foundation",
    ]);
    for (const t of CAREER_TRACKS) {
      expect(t.modules.length).toBeGreaterThanOrEqual(6);
      for (const m of t.modules) {
        expect(m.title.ar && m.title.en).toBeTruthy();
        expect(m.outcomes.ar.length).toBe(m.outcomes.en.length);
      }
    }
    expect(TRACK_IP_DISCLAIMER.en).toContain("not affiliated");
    expect(TRACK_IP_DISCLAIMER.ar).toContain("غير منتسبة");
  });

  it("question bank is valid and covers every module", () => {
    expect(validateQuestionBank()).toEqual([]);
    expect(questionsForTrack("non-accountants")).toHaveLength(16);
    expect(questionsForTrack("cma-foundation")).toHaveLength(18);
  });
});

describe("mock exam + readiness gate", () => {
  it("builds a deterministic, module-balanced exam", () => {
    const a = buildMockExam("cma-foundation", 7, 12);
    const b = buildMockExam("cma-foundation", 7, 12);
    expect(a.map((q) => q.id)).toEqual(b.map((q) => q.id));
    expect(new Set(a.map((q) => q.moduleId)).size).toBe(6);
  });

  it("scores all-correct at 100 and all-wrong at 0", () => {
    const bank = questionsForTrack("non-accountants");
    const right = Object.fromEntries(bank.map((q) => [q.id, q.correct]));
    const wrong = Object.fromEntries(bank.map((q) => [q.id, (q.correct + 1) % 4]));
    expect(scoreMockExam("non-accountants", right).scorePct).toBe(100);
    expect(scoreMockExam("non-accountants", wrong).scorePct).toBe(0);
  });

  it("gate needs two mocks, 75% best, and no weak module", () => {
    const bank = questionsForTrack("cma-foundation");
    const right = Object.fromEntries(bank.map((q) => [q.id, q.correct]));
    const perfect = scoreMockExam("cma-foundation", right);
    expect(evaluateReadiness([perfect]).ready).toBe(false);
    expect(evaluateReadiness([perfect, perfect]).ready).toBe(true);
    const weak = { ...perfect, weakModules: ["cma-cost"] };
    expect(evaluateReadiness([weak, weak]).ready).toBe(false);
  });
});

describe("certificate evidence", () => {
  it("flows track evidence into the experience certificate", () => {
    const evidence = buildTrackEvidence([
      { trackId: "cma-foundation", scorePct: 83, correct: 15, total: 18, weakModules: [], takenAt: "2026-12-16T00:00:00Z", serverVerified: false },
      { trackId: "cma-foundation", scorePct: 78, correct: 14, total: 18, weakModules: [], takenAt: "2026-12-16T01:00:00Z", serverVerified: false },
    ]);
    expect(evidence).toHaveLength(1);
    expect(evidence[0].readinessGatePassed).toBe(true);
    expect(evidence[0].serverVerified).toBe(false);
    const cert = buildExperienceCertificate({
      summary: { completed_tasks: 0, journal_entries: 0, invoices: 0, emails: 0, meetings: 0, reviews: 0, certificates: 0, work_hours: 0 },
      competencies: [],
      certificates: [],
      progression: [],
      trackEvidence: evidence,
    });
    expect(cert.trackEvidence[0].bestMockPct).toBe(83);
    expect(cert.evidence.trackMockAttempts).toBe(2);
    expect(cert.honesty.en).toContain("no employment guarantee");
  });
});
