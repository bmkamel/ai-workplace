import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
const read = (p: string) => readFileSync(p, "utf8");
describe("panel 20:41 progression/training scores server-only", () => {
  it("journey checklist writes go through catalog-validated server fn", () => {
    const ui = read("src/routes/_authenticated/journey.$stage.tsx");
    expect(ui).not.toContain('from("journey_quest_progress")\n          .delete()');
    expect(ui).not.toContain('from("journey_quest_progress").insert');
    expect(ui).toContain("setJourneyQuestProgress");
    const fn = read("src/lib/quests.functions.ts");
    expect(fn).toContain("Unknown journey task");
    expect(fn).toContain('supabaseAdmin.from("journey_quest_progress")');
  });
  it("0031 revokes client writes on progression/score tables", () => {
    const sql = read("db/proposed/0031_panel_2041.sql");
    for (const t of ["journey_quest_progress","user_scenario_runs","performance_reviews","user_career_history"])
      expect(sql).toContain(`revoke all on public.${t} from anon, authenticated`);
    expect(sql).not.toContain("for all");
    expect(sql).not.toContain("for insert");
  });
});
