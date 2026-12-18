import { describe,it,expect } from "vitest";
import { cellValue, tutorCheck } from "../src/lib/spreadsheet-engine";
const s={A1:"10000",A2:"25000",A3:"7500",A4:"17500",B1:"=SUM(A1:A4)",B2:"=B1*5%",B3:"=B1+B2"};
describe("embedded spreadsheet",()=>{
 it("formulas",()=>{expect(cellValue(s,"B1")).toBe(60000);expect(cellValue(s,"B2")).toBe(3000);expect(cellValue(s,"B3")).toBe(63000);});
 it("tutor corrects constant",()=>{expect(tutorCheck({B1:"60000"},"B1",60000,"SUM").ok).toBe(false);expect(tutorCheck(s,"B1",60000,"SUM").ok).toBe(true);});
});

describe("formula injection safety", () => {
  it("never executes code from a learner formula", () => {
    expect(Number.isNaN(cellValue({ A1: "=IF(alert(1),1,2)" }, "A1"))).toBe(true);
    expect(Number.isNaN(cellValue({ A1: "=globalThis.process.exit()" }, "A1"))).toBe(true);
    expect(cellValue({ A1: "10", A2: "=IF(A1>5,1,2)" }, "A2")).toBe(1);
    expect(cellValue({ A1: "=(2+3)*4-10/2" }, "A1")).toBe(15);
  });
});
