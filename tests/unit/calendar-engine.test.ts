import { describe, expect, it } from "vitest";
import {
  generateWorkWeek,
  getTasksByPriority,
  calculateProductivity,
  type WorkTask,
} from "@/lib/calendar-engine";

describe("calendar-engine", () => {
  const monday = new Date("2026-12-07T00:00:00");

  it("generates a work week with standup and lunch", () => {
    const events = generateWorkWeek(monday, []);
    const standups = events.filter((e) => e.title === "Daily Standup");
    const lunches = events.filter((e) => e.title === "Lunch Break");
    expect(standups.length).toBeGreaterThanOrEqual(4);
    expect(lunches.length).toBeGreaterThanOrEqual(4);
  });

  it("includes weekly review on Friday", () => {
    const events = generateWorkWeek(monday, []);
    const review = events.find((e) => e.title === "Weekly Performance Review");
    expect(review).toBeDefined();
    expect(review!.type).toBe("meeting");
  });

  it("includes task events on due date", () => {
    const tasks: WorkTask[] = [
      {
        id: "t1",
        title: "Post journal",
        description: "Post monthly entries",
        priority: "high",
        status: "pending",
        dueDate: new Date("2026-12-07"),
        tags: ["accounting"],
      },
    ];
    const events = generateWorkWeek(monday, tasks);
    const taskEvents = events.filter((e) => e.type === "task");
    expect(taskEvents.length).toBe(1);
    expect(taskEvents[0].title).toBe("Post journal");
  });

  it("groups tasks by priority", () => {
    const tasks: WorkTask[] = [
      { id: "1", title: "A", description: "", priority: "high", status: "pending", dueDate: new Date(), tags: [] },
      { id: "2", title: "B", description: "", priority: "low", status: "pending", dueDate: new Date(), tags: [] },
      { id: "3", title: "C", description: "", priority: "high", status: "pending", dueDate: new Date(), tags: [] },
    ];
    const groups = getTasksByPriority(tasks);
    expect(groups.high).toHaveLength(2);
    expect(groups.low).toHaveLength(1);
    expect(groups.medium).toHaveLength(0);
  });

  it("calculates productivity metrics", () => {
    const tasks: WorkTask[] = [
      { id: "1", title: "A", description: "", priority: "high", status: "completed", dueDate: new Date(Date.now() + 86400000), tags: [] },
      { id: "2", title: "B", description: "", priority: "medium", status: "pending", dueDate: new Date(), tags: [] },
    ];
    const metrics = calculateProductivity(tasks);
    expect(metrics.completionRate).toBe(0.5);
    expect(metrics.avgPriority).toBe(2.5);
  });

  it("handles empty task list", () => {
    const metrics = calculateProductivity([]);
    expect(metrics.completionRate).toBe(0);
    expect(metrics.onTimeRate).toBe(0);
  });
});
