import { describe, expect, it } from "vitest";
import { summarizeAiUsage } from "@/lib/ai-analytics";

describe("AI usage analytics", () => {
  it("counts success and failure per feature and the success rate", () => {
    const s = summarizeAiUsage([
      { operation: "evaluate", status: "success", latency_ms: 100 },
      { operation: "evaluate", status: "error", latency_ms: 50 },
      { operation: "task", status: "success", latency_ms: 300 },
    ]);
    const ev = s.find((x) => x.feature === "evaluate")!;
    expect([ev.total, ev.success, ev.failed, ev.successRate]).toEqual([2, 1, 1, 0.5]);
  });
  it("measures latency from successful calls only", () => {
    const [ev] = summarizeAiUsage([
      { operation: "evaluate", status: "success", latency_ms: 100 },
      { operation: "evaluate", status: "success", latency_ms: 300 },
      { operation: "evaluate", status: "error", latency_ms: 9000 },
    ]);
    expect(ev.avgLatencyMs).toBe(200);
    expect(ev.p95LatencyMs).toBe(300);
  });
});
