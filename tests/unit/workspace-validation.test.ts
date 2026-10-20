import { it, expect } from "vitest";
import { TaskEvaluation, GeneratedTask } from "../../src/lib/workspace-validation";
it("rejects missing AI grades rather than inventing a score", () => expect(TaskEvaluation.safeParse({ feedback: "Review needed" }).success).toBe(false));
it("rejects grades outside 0–100", () => expect(TaskEvaluation.safeParse({ score: 101, feedback: "Review needed" }).success).toBe(false));
it("accepts a reviewable grade and feedback", () => expect(TaskEvaluation.parse({ score: 82, feedback: "Recheck the bank charge." }).score).toBe(82));
it("rejects generated tasks without an actionable brief", () => expect(GeneratedTask.safeParse({ title: "Journal", description: "", category: "journal", difficulty: "easy" }).success).toBe(false));