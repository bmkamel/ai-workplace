import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const doc = readFileSync("docs/reviews/group1-panel-1422-verification-20261219.md", "utf8");
const assistant = readFileSync("src/lib/assistant.functions.ts", "utf8");

describe("Group 1 panel 14:22 verification (0024)", () => {
  it("documents all nine warnings with verdicts", () => {
    for (const w of ["Fake job score","own invoices","Fake training score","company cash","own workflow","own payroll","Steer interview","Public AI","PR comments"]) {
      expect(doc).toContain(w);
    }
    expect(doc).toContain("0024");
    expect(doc).toContain("zero not");
  });
  it("assistant turns are persisted server-side, history excludes system", () => {
    expect(assistant).toContain("supabaseAdmin\n      .from(\"assistant_messages\")");
    expect(assistant).toContain('m.role === "user" || m.role === "assistant"');
  });
});
