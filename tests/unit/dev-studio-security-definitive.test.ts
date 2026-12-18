import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";

const s = readFileSync("src/lib/dev-studio.functions.ts", "utf8");

describe("dev-studio warning: the three AI spending paths", () => {
  test("proposal, branch review and standards summary are the only AI calls, each retry-free", () => {
    // 4 aiJSON calls across the 3 flagged paths (proposal may ground with a 2nd).
    expect(s.split("await aiJSON({").length - 1).toBe(4);
    expect(s.split("maxRetries: 0").length - 1).toBe(4);
    for (const op of ["dev_studio_proposal", "dev_studio_review", "dev_studio_standards_summary"]) {
      expect(s).toContain(op);
    }
  });

  test("quota is reserved atomically in the shared counter before spending, fail-closed", () => {
    expect(s).toContain("STUDIO_AI_DAILY_CALL_CEILING = 20");
    expect(s).toContain('from("ai_usage_daily")');
    expect(s).toContain("reserveStudioAiQuota(context.userId, 2)"); // grounded proposal = 2 calls
    expect(s.split("reserveStudioAiQuota(context.userId").length - 1).toBe(3);
    // The old per-instance in-memory ceiling could be reset by replicas/restarts.
    expect(s).not.toContain("rateLimit(`dev-studio:");
    // Reservation precedes the first provider call in the file.
    expect(s.indexOf("reserveStudioAiQuota(context.userId, 2)")).toBeLessThan(s.indexOf("await aiJSON({"));
  });

  test("authorization is the exact admin role row, never an opaque RPC", () => {
    expect(s).not.toContain("am_i_admin");
    expect(s).toContain('studioRole?.role !== "admin"');
    // Inlined in every handler so authorization is traceable per surface.
    expect(s.split('studioRole?.role !== "admin"').length - 1).toBe(17);
  });
});
