import { describe, it, expect } from "vitest";
import { EXCEL_CURRICULUM } from "../../src/data/excel-curriculum";
import { EXCEL_SHEET_TASKS } from "../../src/data/excel-sheet-tasks";
import { cellValue, tutorCheck } from "../../src/lib/spreadsheet-engine";

describe("EmbeddedSpreadsheet curriculum tasks (office-skills practice)", () => {
  it("covers all 8 curriculum modules in order", () => {
    expect(EXCEL_SHEET_TASKS.map((t) => t.module.id)).toEqual(EXCEL_CURRICULUM.map((m) => m.id));
    expect(EXCEL_SHEET_TASKS).toHaveLength(8);
  });

  it("every task is solvable: reference solution passes tutorCheck at the curriculum expected value", () => {
    for (const t of EXCEL_SHEET_TASKS) {
      const sheet = { ...t.starter, [t.targetRef]: t.solution };
      expect(cellValue(sheet, t.targetRef), t.module.id).toBeCloseTo(t.expected, 2);
      expect(tutorCheck(sheet, t.targetRef, t.expected, t.formulaPattern).ok, t.module.id).toBe(true);
      // expected comes from the curriculum itself, not a copied number
      expect(t.module.task.expected.find((e) => e.key === t.expectedKey)?.value).toBe(t.expected);
    }
  });

  it("starter grids do not pre-fill the target cell", () => {
    for (const t of EXCEL_SHEET_TASKS) expect(t.starter[t.targetRef]).toBeUndefined();
  });

  it("constant answer is rejected even when the value is right", () => {
    const t = EXCEL_SHEET_TASKS[0];
    const sheet = { ...t.starter, [t.targetRef]: String(t.expected) };
    expect(tutorCheck(sheet, t.targetRef, t.expected, t.formulaPattern).ok).toBe(false);
  });
});

describe("spreadsheet engine: lookup + conditional aggregation", () => {
  it("XLOOKUP and VLOOKUP resolve by key cell and quoted key", () => {
    const sheet = { A1: "P1", B1: "900", A2: "P2", B2: "1500", C2: "P2", D1: "=XLOOKUP(C2,A1:A2,B1:B2)", D2: '=VLOOKUP("P1",A1:B2,2)' };
    expect(cellValue(sheet, "D1")).toBe(1500);
    expect(cellValue(sheet, "D2")).toBe(900);
  });

  it("SUMIFS/SUMIF/COUNTIFS honour numeric and text criteria", () => {
    const ageing = { A1: "30", B1: "5000", A2: "120", B2: "8000", A3: "150", B3: "4000", D1: '=SUMIFS(B1:B3,A1:A3,">90")', D2: '=COUNTIFS(A1:A3,">90")' };
    expect(cellValue(ageing, "D1")).toBe(12000);
    expect(cellValue(ageing, "D2")).toBe(2);
    const branches = { A1: "A", B1: "20000", A2: "B", B2: "25000", A3: "A", B3: "15000", D1: '=SUMIF(A1:A3,"A",B1:B3)' };
    expect(cellValue(branches, "D1")).toBe(35000);
  });
});
