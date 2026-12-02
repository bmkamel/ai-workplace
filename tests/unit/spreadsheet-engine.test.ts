import { describe, expect, it } from "vitest";
import {
  evaluateFormula,
  recalculate,
  parseRef,
  expandRange,
  type Sheet,
} from "@/lib/spreadsheet-engine";

describe("spreadsheet-engine", () => {
  it("evaluates SUM over a range", () => {
    const sheet: Sheet = { A1: 100, A2: 200, A3: 300 };
    expect(evaluateFormula(sheet, "SUM(A1:A3)")).toBe(600);
  });

  it("evaluates AVERAGE", () => {
    const sheet: Sheet = { A1: 10, A2: 20, A3: 30 };
    expect(evaluateFormula(sheet, "AVERAGE(A1:A3)")).toBe(20);
  });

  it("evaluates nested formulas", () => {
    const sheet: Sheet = { A1: 5, A2: 3, A3: "=SUM(A1,A2)" };
    expect(evaluateFormula(sheet, "SUM(A1:A3)")).toBe(16);
  });

  it("evaluates IF", () => {
    const sheet: Sheet = { A1: 100 };
    expect(evaluateFormula(sheet, "IF(A1,1,0)")).toBe(1);
    const sheet2: Sheet = { A1: 0 };
    expect(evaluateFormula(sheet2, "IF(A1,1,0)")).toBe(0);
  });

  it("evaluates ROUND", () => {
    const sheet: Sheet = {};
    expect(evaluateFormula(sheet, "ROUND(3.456,2)")).toBe(3.46);
  });

  it("evaluates arithmetic", () => {
    const sheet: Sheet = { A1: 10, B1: 3 };
    expect(evaluateFormula(sheet, "A1+B1")).toBe(13);
    expect(evaluateFormula(sheet, "A1*B1")).toBe(30);
  });

  it("detects circular references", () => {
    const sheet: Sheet = { A1: "=B1", B1: "=A1" };
    const results = recalculate(sheet);
    expect(results["A1"]).toBe("#ERROR");
  });

  it("recalculates full sheet", () => {
    const sheet: Sheet = {
      A1: 1000,
      A2: 2000,
      A3: "=SUM(A1:A2)",
      B1: "=A3*0.15",
    };
    const r = recalculate(sheet);
    expect(r["A3"]).toBe(3000);
    expect(r["B1"]).toBe(450);
  });

  it("parseRef works", () => {
    expect(parseRef("A1")).toEqual({ col: "A", row: 1 });
    expect(parseRef("Z99")).toEqual({ col: "Z", row: 99 });
    expect(parseRef("bad")).toBeNull();
  });

  it("expandRange works", () => {
    const refs = expandRange("A1:A3");
    expect(refs).toEqual(["A1", "A2", "A3"]);
  });

  it("handles MIN and MAX", () => {
    const sheet: Sheet = { A1: 5, A2: 2, A3: 8 };
    expect(evaluateFormula(sheet, "MIN(A1:A3)")).toBe(2);
    expect(evaluateFormula(sheet, "MAX(A1:A3)")).toBe(8);
  });
});
