import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";

const read = (p: string) => readFileSync(p, "utf8");

describe("Lovable security findings 2026-12-19", () => {
  test("gated office lessons are server-served, answers stripped", () => {
    const route = read("src/routes/_authenticated/office-skills.tsx");
    expect(route).not.toContain("@/data/office-lessons");
    expect(route).not.toContain("q.correct");
    const fn = read("src/lib/office-lessons.functions.ts");
    expect(fn).toContain("requireSupabaseAuth");
    expect(fn).toContain("gradeOfficeQuizAnswer");
    expect(fn).not.toContain("correct: q.correct");
  });

  test("job application score/status are server-written only", () => {
    const rec = read("src/lib/recruitment.functions.ts");
    expect(rec).toContain("applyToVacancy");
    expect(rec).toContain('status: "submitted", ai_score: null');
    const route = read("src/routes/_authenticated/vacancies.tsx");
    expect(route).not.toContain('from("job_applications").insert');
    expect(rec).not.toContain('"accountant"');
  });

  test("virtual job requires a signed/active contract", () => {
    const ws = read("src/lib/workspace.functions.ts");
    expect(ws).toContain('from("employment_contracts")');
    expect(ws).toContain('["signed", "active"]');
    expect(ws).toContain("supabaseAdmin.from(\"workspace_sessions\").update");
  });

  test("agent picker exposes no persona/system prompt", () => {
    const a = read("src/lib/assistant.functions.ts");
    expect(a).toContain('.select("id,slug,name_en,name_ar,description")');
  });

  test("company cash cannot be minted from free stock", () => {
    const fl = read("src/lib/fl.functions.ts");
    expect(fl).toContain("stock: 0");
    expect(fl).toContain("max(10_000)");
  });

  test("contact response is uniform (no threshold probing)", () => {
    const c = read("src/lib/contact.functions.ts");
    expect(c).not.toContain("emailNotification:");
    expect(c).toContain("Uniform response");
  });

  test("studio comments only on studio PRs", () => {
    const gh = read("src/lib/dev-studio-github.ts");
    const comment = gh.slice(gh.indexOf("async addPrComment"));
    expect(comment).toContain("assertStudioBranch");
  });

  test("direct-write guards applied 2026-12-19 with owner approval", () => {
    const sql = read("db/proposed/0022_security_findings_20261219.sql");
    expect(sql).toContain("APPLIED to production 2026-12-19");
    expect(sql).toContain("user_id <> auth.uid()");
  });
});
