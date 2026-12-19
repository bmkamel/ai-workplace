import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
const read = (p: string) => readFileSync(p, "utf8");

describe("panel 00:06 gated routes", () => {
  it("page visibility is caller-scoped on the server", () => {
    const f = read("src/lib/page-visibility.functions.ts");
    expect(f).toContain("getSignedInUserId");
    expect(f).toContain('if (!signedInUserId) query = query.eq("category", "public")');
    expect(f).not.toContain("Public visibility settings for every registered page");
  });
  it("visibility cache is keyed by auth state", () => {
    const h = read("src/hooks/use-page-visibility.ts");
    expect(h).toContain('queryKey: ["page-visibility", authKey]');
    expect(h).toContain("enabled: authKey !== null");
  });
  it("database policy mirrors the gated-route boundary", () => {
    const sql = read("db/proposed/0036_panel_0006_gated_routes.sql");
    expect(sql).toContain("category = 'public' or auth.uid() is not null");
    expect(sql).toContain("revoke select on public.office_exercises from anon");
    expect(sql).toContain("revoke select on public.daily_case_studies from anon");
    expect(sql).toContain("revoke select on public.live_cohorts from anon");
  });
  it("internal job details only expose open vacancies", () => {
    expect(read("src/lib/job-details.functions.ts")).toContain('.eq("status", "open")');
  });
});
