import { describe, expect, it } from "vitest";
import { filterStandards, officialStandardUrl } from "../../src/lib/standards-registry";
import type { StandardRow } from "../../src/lib/standards-admin.functions";
const row = (code: string, status: string, date: string): StandardRow => ({ id: code, standard_code: code, status, framework: "IPSAS", name_ar: "عقود الإيجار", name_en: "Leases", current_version: "1", published_date: null, effective_date: date, official_source_url: null, summary_ar: null, summary_en: null, last_checked_at: null, updated_at: "" });
const rows = [row("IPSAS 13", "superseded", "2003-01-01"), row("IPSAS 18", "active", "2003-07-01"), row("IPSASB-SRS1", "not_yet_effective", "2028-01-01")];
describe("registry visibility", () => {
  it("includes superseded and future rows by default", () => {
    expect(filterStandards(rows, { status: "all", framework: "all", q: "" }).map((r) => r.standard_code)).toEqual(["IPSAS 13", "IPSAS 18", "IPSASB-SRS1"]);
  });
  it("does not revive superseded IPSAS 13 because its effective date is in the past", () => {
    expect(filterStandards(rows, { status: "active", framework: "all", q: "" }).map((r) => r.standard_code)).toEqual(["IPSAS 18"]);
  });
  it("retains the future SRS1 date and status", () => {
    expect(filterStandards(rows, { status: "not_yet_effective", framework: "all", q: "" })[0]?.effective_date).toBe("2028-01-01");
  });
  it("searches Arabic names and English codes", () => {
    expect(filterStandards(rows, { status: "all", framework: "all", q: "عقود" })).toHaveLength(3);
    expect(filterStandards(rows, { status: "all", framework: "all", q: "ipsas 13" })).toHaveLength(1);
  });
  it("rejects unofficial or unsafe source URLs", () => {
    expect(officialStandardUrl("https://www.ifrs.org/issued-standards/")).toBe("https://www.ifrs.org/issued-standards/");
    expect(officialStandardUrl("https://ifrs.org.evil.example/")).toBeNull();
    expect(officialStandardUrl("javascript:alert(1)")).toBeNull();
  });
});
