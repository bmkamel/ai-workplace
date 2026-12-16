import { describe,it,expect } from "vitest";
import { cellValue, tutorCheck } from "../src/lib/spreadsheet-engine";
const s={A1:"10000",A2:"25000",A3:"7500",A4:"17500",B1:"=SUM(A1:A4)",B2:"=B1*5%",B3:"=B1+B2"};
describe("embedded spreadsheet",()=>{
 it("formulas",()=>{expect(cellValue(s,"B1")).toBe(60000);expect(cellValue(s,"B2")).toBe(3000);expect(cellValue(s,"B3")).toBe(63000);});
 it("tutor corrects constant",()=>{expect(tutorCheck({B1:"60000"},"B1",60000,"SUM").ok).toBe(false);expect(tutorCheck(s,"B1",60000,"SUM").ok).toBe(true);});
});
