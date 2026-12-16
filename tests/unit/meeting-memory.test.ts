import { describe, it, expect } from "vitest";
import {
  MEETING_TEMPLATES,
  buildManagerFollowUp,
  buildMinutes,
  colleagueRecall,
  foldMeetingMemory,
  getMeetingTemplate,
  scoreDecisions,
} from "../../src/lib/meeting-memory";
import { VIRTUAL_COLLEAGUES } from "../../src/data/virtual-colleagues";

const HELD = "2026-12-16T09:00:00.000Z";

function goodDecisions(kind: string) {
  return getMeetingTemplate(kind)!.agenda.map((item) => ({
    itemId: item.id,
    optionId: item.options.find((o) => o.quality === "good")!.id,
  }));
}

describe("meeting templates", () => {
  it("covers standup/weekly/month-end/audit with real colleague speakers and bilingual agenda", () => {
    expect(MEETING_TEMPLATES.map((t) => t.kind)).toEqual([
      "standup", "weekly", "month-end", "audit-review",
    ]);
    const ids = new Set(VIRTUAL_COLLEAGUES.map((c) => c.id));
    for (const t of MEETING_TEMPLATES) {
      expect(t.title.ar && t.title.en).toBeTruthy();
      expect(t.agenda.length).toBeGreaterThanOrEqual(3);
      for (const item of t.agenda) {
        expect(ids.has(item.speakerId)).toBe(true);
        expect(item.options).toHaveLength(3);
        expect(item.options.some((o) => o.quality === "good")).toBe(true);
        expect(item.action.dueDays).toBeGreaterThanOrEqual(1);
        expect(item.statement.ar && item.action.title.en).toBeTruthy();
      }
    }
  });
});

describe("minutes + action items", () => {
  it("builds bilingual minutes, confirmed actions with due dates, score 100 for good decisions", () => {
    const template = getMeetingTemplate("standup")!;
    const built = buildMinutes({
      instanceId: "m1", kind: "standup", heldAt: HELD,
      decisions: goodDecisions("standup"),
      confirmedItemIds: template.agenda.map((a) => a.id),
    })!;
    expect(built.meeting.score).toBe(100);
    expect(built.minutes).toHaveLength(3);
    expect(built.minutes[0].ar).toContain("قررنا");
    expect(built.minutes[0].en).toContain("decided");
    expect(built.meeting.actionItems).toHaveLength(3);
    expect(built.meeting.actionItems[0].dueAt).toBe("2026-12-17T09:00:00.000Z");
    expect(built.meeting.actionItems.map((a) => a.ownerId)).toContain("treasurer");
  });

  it("rejects incomplete/invalid decisions and adds manager review for risky ones", () => {
    expect(buildMinutes({
      instanceId: "m2", kind: "weekly", heldAt: HELD,
      decisions: goodDecisions("weekly").slice(0, 2), confirmedItemIds: [],
    })).toBeNull();
    expect(buildMinutes({
      instanceId: "m2", kind: "weekly", heldAt: HELD,
      decisions: goodDecisions("weekly").map((d) => ({ ...d, optionId: "invented" })),
      confirmedItemIds: [],
    })).toBeNull();

    const risky = getMeetingTemplate("weekly")!.agenda.map((item) => ({
      itemId: item.id,
      optionId: item.options.find((o) => o.quality === "risky")!.id,
    }));
    const built = buildMinutes({
      instanceId: "m3", kind: "weekly", heldAt: HELD,
      decisions: risky, confirmedItemIds: [],
    })!;
    expect(built.meeting.score).toBe(25);
    expect(built.meeting.actionItems).toHaveLength(3);
    expect(built.meeting.actionItems.every((a) => a.ownerId === "ai-manager")).toBe(true);
  });

  it("scores partial agendas down (completeness)", () => {
    const template = getMeetingTemplate("standup")!;
    const { score, resolved } = scoreDecisions(template, goodDecisions("standup").slice(0, 1));
    expect(resolved).toHaveLength(1);
    expect(score).toBe(33);
  });
});

describe("colleague memory", () => {
  it("remembers decisions and tasks per colleague, tracks overdue, dedupes re-submit", () => {
    const template = getMeetingTemplate("standup")!;
    const built = buildMinutes({
      instanceId: "m1", kind: "standup", heldAt: HELD,
      decisions: goodDecisions("standup"),
      confirmedItemIds: template.agenda.map((a) => a.id),
    })!.meeting;
    // Same instance submitted twice + viewed 3 days later.
    const state = foldMeetingMemory([built, built], {}, "2026-12-19T09:00:00.000Z");
    expect(state.meetings).toHaveLength(1);
    expect(state.openActions).toHaveLength(3);
    expect(state.openActions.every((a) => a.status === "overdue")).toBe(true);
    const sara = state.memory.filter((e) => e.colleagueId === "senior-accountant");
    expect(sara.some((e) => e.kind === "decision")).toBe(true);
    const recall = colleagueRecall("treasurer", state)!;
    expect(recall.en).toContain("overdue");
    expect(recall.ar).toContain("متأخراً");
  });

  it("completion closes the item and recall falls back to the remembered decision", () => {
    const template = getMeetingTemplate("standup")!;
    const built = buildMinutes({
      instanceId: "m1", kind: "standup", heldAt: HELD,
      decisions: goodDecisions("standup"),
      confirmedItemIds: template.agenda.map((a) => a.id),
    })!.meeting;
    const done = Object.fromEntries(
      built.actionItems.map((a) => [a.actionId, "2026-12-16T12:00:00.000Z"]),
    );
    const state = foldMeetingMemory([built], done, "2026-12-20T09:00:00.000Z");
    expect(state.openActions).toHaveLength(0);
    expect(colleagueRecall("senior-accountant", state)!.en).toContain("We agreed");
    expect(colleagueRecall("auditor", state)).toBeNull();
  });
});

describe("manager follow-up", () => {
  it("escalates with 2+ overdue, watches 1, clears when done, invites first meeting", () => {
    const empty = foldMeetingMemory([], {}, HELD);
    const first = buildManagerFollowUp(empty, HELD);
    expect(first.level).toBe("clear");
    expect(first.suggestedKind).toBe("standup");
    expect(first.message.ar).toContain("لم نعقد اجتماعاً بعد");

    const template = getMeetingTemplate("weekly")!;
    const built = buildMinutes({
      instanceId: "m9", kind: "weekly", heldAt: HELD,
      decisions: goodDecisions("weekly"),
      confirmedItemIds: template.agenda.map((a) => a.id),
    })!.meeting;
    const late = foldMeetingMemory([built], {}, "2026-12-25T09:00:00.000Z");
    const escalated = buildManagerFollowUp(late, "2026-12-25T09:00:00.000Z");
    expect(escalated.level).toBe("escalate");
    expect(escalated.overdue.length).toBeGreaterThanOrEqual(2);
    expect(escalated.message.en).toContain("overdue");

    const oneDone = Object.fromEntries(
      built.actionItems.slice(1).map((a) => [a.actionId, HELD]),
    );
    const watch = buildManagerFollowUp(
      foldMeetingMemory([built], oneDone, "2026-12-25T09:00:00.000Z"),
      "2026-12-25T09:00:00.000Z",
    );
    expect(watch.level).toBe("watch");

    const allDone = Object.fromEntries(built.actionItems.map((a) => [a.actionId, HELD]));
    const clear = buildManagerFollowUp(
      foldMeetingMemory([built], allDone, "2026-12-25T09:00:00.000Z"),
      "2026-12-25T09:00:00.000Z",
    );
    expect(clear.level).toBe("clear");
    expect(clear.doneCount).toBe(3);
  });
});

describe("colleague error memory", () => {
  function riskyMeeting(instanceId: string, heldAt: string) {
    const decisions = getMeetingTemplate("weekly")!.agenda.map((item) => ({
      itemId: item.id,
      optionId: item.options.find((o) => o.quality === "risky")!.id,
    }));
    return buildMinutes({ instanceId, kind: "weekly", heldAt, decisions, confirmedItemIds: [] })!.meeting;
  }

  it("records risky decisions as per-colleague error memory and recalls them", () => {
    const state = foldMeetingMemory([riskyMeeting("e1", HELD)], {}, "2026-12-17T09:00:00.000Z");
    const errors = state.memory.filter((e) => e.kind === "error");
    expect(errors).toHaveLength(3);
    expect(errors.every((e) => e.text.ar && e.text.en)).toBe(true);
    const speaker = getMeetingTemplate("weekly")!.agenda[0].speakerId;
    const recall = colleagueRecall(speaker, state)!;
    // Manager-review actions belong to ai-manager, so the speaker's recall is the error.
    expect(recall.en).toContain("previously chose");
    expect(recall.ar).toContain("اخترت سابقاً");
  });

  it("flags a repeated-error pattern after two risky meetings, good meetings add none", () => {
    const state = foldMeetingMemory(
      [riskyMeeting("e1", HELD), riskyMeeting("e2", "2026-12-23T09:00:00.000Z")],
      {},
      "2026-12-24T09:00:00.000Z",
    );
    const speaker = getMeetingTemplate("weekly")!.agenda[0].speakerId;
    expect(state.memory.filter((e) => e.kind === "error" && e.colleagueId === speaker)).toHaveLength(2);
    expect(colleagueRecall(speaker, state)!.en).toContain("pattern");
    const good = foldMeetingMemory(
      [buildMinutes({ instanceId: "g1", kind: "weekly", heldAt: HELD, decisions: goodDecisions("weekly"), confirmedItemIds: [] })!.meeting],
      {},
      HELD,
    );
    expect(good.memory.some((e) => e.kind === "error")).toBe(false);
  });
});
