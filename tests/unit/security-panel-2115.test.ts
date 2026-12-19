import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
const read = (p: string) => readFileSync(p, "utf8");

describe("panel 21:15 assessment scores (2026-12-19)", () => {
  test("0032 makes assessment-score tables server-write-only", () => {
    const sql = read("db/proposed/0032_panel_2115.sql");
    for (const t of ["cv_analyses", "office_submissions", "academy_progress", "interview_scorecards", "fl_transactions"]) {
      expect(sql).toContain(`revoke all on public.${t} from anon, authenticated`);
      expect(sql).toContain(`grant select on public.${t} to authenticated`);
    }
    expect(sql).toContain('drop policy if exists "users manage own cv"');
    expect(sql).toContain('drop policy if exists "office_submissions_insert_own"');
    expect(sql).not.toContain("grant insert");
    expect(sql).not.toContain("to anon using (true)");
  });
  test("CV and office scores are written by the server only", () => {
    const onboarding = read("src/lib/onboarding.functions.ts");
    expect(onboarding).toContain('supabaseAdmin\n      .from("cv_analyses")');
    expect(onboarding).not.toContain('context.supabase\n      .from("cv_analyses")');
    const intelligence = read("src/lib/intelligence.functions.ts");
    expect(intelligence).toContain('supabaseAdmin.from("office_submissions").insert');
    expect(intelligence).not.toContain('supabase.from("office_submissions").insert');
    expect(intelligence).toContain("validateAiGrade(parsed)");
  });
});
