import { describe, it, expect } from "vitest";
import {
  achievementProgress,
  cohortSeats,
  rankLeaderboard,
  mentorBookingState,
  gradeCaseStudy,
} from "../../src/lib/thin-routes";

describe("achievements thresholds", () => {
  it("maps values to levels, remaining and progress", () => {
    expect(achievementProgress(0)).toMatchObject({
      level: 0, nextThreshold: 1, remaining: 1, percentToNext: 0,
    });
    expect(achievementProgress(3)).toMatchObject({
      level: 1, nextThreshold: 5, remaining: 2, percentToNext: 50,
    });
    expect(achievementProgress(10).level).toBe(3);
    expect(achievementProgress(250)).toMatchObject({
      level: 6, nextThreshold: null, remaining: 0, percentToNext: 100,
    });
    expect(achievementProgress(-4).value).toBe(0);
    expect(achievementProgress(1).levelName.ar).toContain("الخطوة");
  });
});

describe("cohort capacity", () => {
  it("computes remaining seats and full state", () => {
    expect(cohortSeats(20, 7)).toMatchObject({ remaining: 13, full: false, percentFull: 35 });
    expect(cohortSeats(20, 20).full).toBe(true);
    expect(cohortSeats(20, 25).remaining).toBe(0);
    expect(cohortSeats(null, 3)).toMatchObject({ capacity: null, remaining: null, full: false });
  });

  it("ranks the weekly leaderboard with shared ranks on ties", () => {
    const ranked = rankLeaderboard([
      { weeklyXp: 50, isMe: false },
      { weeklyXp: 120, isMe: true },
      { weeklyXp: 120, isMe: false },
      { weeklyXp: 10, isMe: false },
    ]);
    expect(ranked.map((r) => r.rank)).toEqual([1, 1, 3, 4]);
    expect(ranked.find((r) => r.isMe)?.rank).toBe(1);
    expect(rankLeaderboard([])).toEqual([]);
  });
});

describe("mentor booking state", () => {
  const future = "2027-01-01T10:00:00Z";
  const past = "2020-01-01T10:00:00Z";
  const now = "2026-12-17T10:00:00Z";
  it("allows booking only open future sessions", () => {
    expect(mentorBookingState({ status: "open", scheduledAt: future, menteeId: null }, "u1", now))
      .toMatchObject({ state: "open", canBook: true });
    expect(mentorBookingState({ status: "open", scheduledAt: past, menteeId: null }, "u1", now).canBook)
      .toBe(false);
    expect(mentorBookingState({ status: "booked", scheduledAt: future, menteeId: "u2" }, "u1", now).state)
      .toBe("booked-by-other");
  });
  it("allows cancelling only my own future booking", () => {
    expect(mentorBookingState({ status: "booked", scheduledAt: future, menteeId: "u1" }, "u1", now))
      .toMatchObject({ state: "mine", canCancel: true });
    expect(mentorBookingState({ status: "booked", scheduledAt: past, menteeId: "u1" }, "u1", now).canCancel)
      .toBe(false);
    expect(mentorBookingState({ status: "cancelled", scheduledAt: future, menteeId: null }, "u1", now).state)
      .toBe("cancelled");
  });
});

describe("case-study grading", () => {
  const questions = ["How is revenue recognised?", "What disclosure is required?"];
  const topics = ["IFRS 15", "IFRS 7"];
  const longAnswer =
    "Under IFRS 15 revenue is recognised when control transfers to the customer, " +
    "measured at the transaction price allocated to each performance obligation. " +
    "The journal debits receivables and credits revenue, with contract liabilities " +
    "for amounts received in advance, and the notes disclose disaggregated revenue, " +
    "contract balances and remaining performance obligations in full detail here.";

  it("passes a complete standards-based answer and reports coverage", () => {
    const g = gradeCaseStudy(questions, [longAnswer, `${longAnswer} IFRS 7 risk disclosure applies.`], topics);
    expect(g.passed).toBe(true);
    expect(g.score).toBeGreaterThanOrEqual(70);
    expect(g.coveredTopics).toEqual(topics);
    expect(g.missedTopics).toEqual([]);
    expect(g.feedback.ar.length).toBeGreaterThan(0);
  });

  it("fails empty or one-word answers and names missed topics", () => {
    const g = gradeCaseStudy(questions, ["", "ok"], topics);
    expect(g.passed).toBe(false);
    expect(g.answeredCount).toBe(0);
    expect(g.missedTopics).toEqual(topics);
  });

  it("falls back to accounting vocabulary when no topics are listed", () => {
    const g = gradeCaseStudy([questions[0]], [longAnswer], []);
    expect(g.score).toBeGreaterThan(50);
  });
});
