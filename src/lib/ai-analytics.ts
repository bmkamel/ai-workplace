export type AiLogRow = { operation: string | null; status: string | null; latency_ms: number | null };
export type AiFeatureStats = {
  feature: string; total: number; success: number; failed: number;
  successRate: number; avgLatencyMs: number | null; p95LatencyMs: number | null;
};

/** Per-feature usage, success/failure and latency from AI call logs. Latency uses successful calls only. */
export function summarizeAiUsage(rows: AiLogRow[]): AiFeatureStats[] {
  const by = new Map<string, AiLogRow[]>();
  for (const r of rows) {
    const k = r.operation || "unknown";
    (by.get(k) ?? by.set(k, []).get(k)!).push(r);
  }
  return [...by.entries()].map(([feature, rs]) => {
    const success = rs.filter((r) => r.status === "success").length;
    const lat = rs.filter((r) => r.status === "success" && typeof r.latency_ms === "number").map((r) => r.latency_ms as number).sort((a, b) => a - b);
    return {
      feature, total: rs.length, success, failed: rs.length - success,
      successRate: rs.length ? success / rs.length : 0,
      avgLatencyMs: lat.length ? Math.round(lat.reduce((a, b) => a + b, 0) / lat.length) : null,
      p95LatencyMs: lat.length ? lat[Math.min(lat.length - 1, Math.ceil(lat.length * 0.95) - 1)] : null,
    };
  }).sort((a, b) => b.total - a.total);
}
