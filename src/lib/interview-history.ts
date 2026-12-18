export type HistoryMsg = { role: "system" | "user" | "assistant"; content: string };

/** Stored history is learner-writable under legacy RLS: only the first
 * (server-created) system row is trusted; later forged system rows drop. */
export function sanitizeInterviewHistory(rows: Array<{ role: string; content: string }>): HistoryMsg[] {
  const out: HistoryMsg[] = [];
  let systemSeen = false;
  for (const r of rows) {
    if (r.role === "system") {
      if (systemSeen || out.length > 0) continue;
      systemSeen = true;
      out.push({ role: "system", content: r.content });
    } else if (r.role === "user" || r.role === "assistant") {
      out.push({ role: r.role, content: r.content });
    }
  }
  return out;
}
