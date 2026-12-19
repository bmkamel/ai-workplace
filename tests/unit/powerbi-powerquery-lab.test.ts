import { describe, expect, it } from "vitest";
import { previewCleaned, salesByRegion } from "@/lib/powerbi-lab-shared";
import { gradePowerBiLab } from "@/lib/powerbi-lab-grader";
import { parsePracticeKey } from "@/lib/practice-evidence";

const good = {
  querySteps: ["headers", "types", "trim", "duplicates", "errors"],
  factTable: "FactSales",
  relationship: "one-to-many-single",
  dateTable: "dedicated-marked",
  daxSales: "Total Sales = SUM(FactSales[Sales])",
  daxMargin: "Margin % = DIVIDE([Total Sales] - SUM(FactSales[Cost]), [Total Sales])",
  daxYoy:
    "YoY Growth = DIVIDE([Total Sales] - CALCULATE([Total Sales], SAMEPERIODLASTYEAR(DimDate[Date])), CALCULATE([Total Sales], SAMEPERIODLASTYEAR(DimDate[Date])))",
  totalSales: 6800,
  marginPct: 39.7,
  visuals: ["kpi", "bar", "line", "table"],
  slicers: ["region", "date", "product"],
  governance: ["rls", "refresh", "workspace", "sensitivity"],
  transferTotal: 4500,
  transferStep: "refresh",
};
describe("Power BI + Power Query lab", () => {
  it("preview cleaning removes duplicate and error rows", () => {
    const p = previewCleaned(good.querySteps);
    expect(p.rows).toHaveLength(4);
    expect(p.sales).toBe(6800);
    expect(p.cost).toBe(4100);
    expect(p.marginPct).toBeCloseTo(39.71, 1);
  });
  it("region slicer filters the chart data", () => {
    expect(salesByRegion(good.querySteps, "UAE")).toEqual([{ name: "UAE", value: 1800 }]);
    expect(salesByRegion(good.querySteps, "all")).toHaveLength(3);
  });
  it("perfect answers score 100 and pass", () => {
    const r = gradePowerBiLab(good);
    expect(r.score).toBe(100);
    expect(r.passed).toBe(true);
    expect(r.checks).toHaveLength(13);
  });
  it("harmful steps and public link fail their checks", () => {
    const r = gradePowerBiLab({
      ...good,
      querySteps: [...good.querySteps, "hardcode"],
      governance: [...good.governance, "public-link"],
    });
    expect(r.checks.find((c) => c.id === "pq-steps")?.passed).toBe(false);
    expect(r.checks.find((c) => c.id === "governance")?.passed).toBe(false);
  });
  it("evidence key parses as interactive practice", () => {
    expect(parsePracticeKey("practice:interactive:powerbi-powerquery-lab")).toEqual({
      kind: "interactive",
      itemId: "powerbi-powerquery-lab",
    });
  });
});
