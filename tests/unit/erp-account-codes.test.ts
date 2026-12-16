import { createSeedState } from "../../src/lib/sap-posting";
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const coa = readFileSync(new URL("../../src/lib/erp.functions.ts", import.meta.url), "utf8");
const sap = readFileSync(new URL("../../src/lib/erp-sap.functions.ts", import.meta.url), "utf8");

describe("ERP account codes", () => {
  it("seeds a dedicated GR/IR clearing account 2015", () => {
    expect(coa).toContain('{ code: "2015", en: "GR/IR Clearing"');
  });
  it("MIGO credits GR/IR clearing, never accounts payable", () => {
    const receipt = createSeedState("2026-12-16").documents.find((d) => d.docType === "WE");
    expect(receipt?.lines.map((l) => [l.account, l.dc])).toEqual([
      ["1200", "D"],
      ["2015", "C"],
    ]);
    expect(sap).not.toContain('from("erp_journal_entries").insert');
  });
});
