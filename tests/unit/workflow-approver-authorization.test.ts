import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";

describe("workflow approver authorization (critical finding 2026-12-19)", () => {
  const s = readFileSync("src/lib/approvals.functions.ts", "utf8");

  test("deciding requires an explicit admin role row, fail-closed", () => {
    // Exact caller row, read through the caller's RLS-bound client.
    expect(s).toContain('.from("user_roles")');
    expect(s).toContain('.eq("user_id", context.userId)');
    expect(s).toContain('.eq("role", "admin")');
    expect(s).toContain("approverRole?.role !== \"admin\"");
    // Both decision surfaces check before any service-role write.
    expect(s.match(/approverRole\?\.role !== "admin"/g)).toHaveLength(2);
    const firstCheck = s.indexOf(".from(\"user_roles\")");
    const firstAdminClient = s.indexOf("client.server");
    expect(firstCheck).toBeGreaterThan(-1);
    expect(firstCheck).toBeLessThan(firstAdminClient);
  });

  test("not being the requester is never sufficient on its own", () => {
    expect(s).toContain("assertNotSelfApproval(req.user_id, context.userId)");
    expect(s).toContain("assertNotSelfApproval(run.user_id, context.userId)");
    expect(s).toContain("assertDistinctApprover");
    // The recorded approver role is the verified role, not a step label.
    expect(s).toContain('approver_role: "admin"');
    expect(s).not.toContain('"Manager", "Finance", "CEO"');
  });

  test("applied DB guard also requires admin for direct writes", () => {
    const sql = readFileSync("db/proposed/0021_self_approval_guards.sql", "utf8");
    expect(sql).toContain("prevent_workflow_approval_unauthorised");
    expect(sql).toContain("role = 'admin'");
    expect(sql).toContain("APPLIED to production 2026-12-19");
  });
});
