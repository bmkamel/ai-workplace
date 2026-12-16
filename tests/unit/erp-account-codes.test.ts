import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const coa = readFileSync(new URL("../../src/lib/erp.functions.ts", import.meta.url), "utf8");
const sap = readFileSync(new URL("../../src/lib/erp-sap.functions.ts", import.meta.url), "utf8");

describe("ERP account codes", () => {
  it("seeds a dedicated GR/IR clearing account 2015", () => {
    expect(coa).toContain('{ code: "2015", en: "GR/IR Clearing"');
  });
  it("MIGO credits GR/IR clearing, never accounts payable", () => {
    expect(sap).toContain('in("code", ["1200", "2015"])');
    expect(sap).not.toContain('in("code", ["1200", "2010"])');
  });
});
