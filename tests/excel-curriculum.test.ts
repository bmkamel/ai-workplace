import { describe, it, expect } from "vitest";
import { EXCEL_CURRICULUM, excelLevelProgress } from "../src/data/excel-curriculum";
describe("excel curriculum", () => {
  it("covers 4 levels incl pivot/powerquery/dashboard", () => {
    expect(new Set(EXCEL_CURRICULUM.map(m=>m.level)).size).toBe(4);
    expect(EXCEL_CURRICULUM.map(m=>m.id)).toEqual(expect.arrayContaining(["pivot","power-query","dashboard","financial-model"]));
  });
  it("every module auto-checkable with video+evidence", () => {
    for (const m of EXCEL_CURRICULUM) { expect(m.task.expected.length).toBeGreaterThan(0); expect(m.video.minutes).toBeGreaterThan(0); expect(m.certificateEvidence).toBeTruthy(); }
  });
  it("progress counts", () => { expect(excelLevelProgress(["tables-basics"])[0]).toEqual({level:"beginner",done:1,total:2}); });
});
