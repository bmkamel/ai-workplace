import { describe, it, expect } from "vitest";
import { computeDepreciationSchedule, computeDisposalGainLoss, type Asset } from "@/lib/fixed-assets";

const asset: Asset = {
  id: "a1", name_en: "Machine", name_ar: "آلة", cost: 100000, salvage: 10000,
  useful_life_years: 5, method: "straight-line", acquisition_date: "2026-01-01",
  account_code: "1500", depreciation_account_code: "1501",
};

describe("Fixed Assets", () => {
  it("straight-line depreciation: 100k cost, 10k salvage, 5yr = 18k/yr", () => {
    const rows = computeDepreciationSchedule(asset);
    expect(rows).toHaveLength(5);
    expect(rows[0].depreciation).toBe(18000);
    expect(rows[4].closing_nbv).toBe(10000);
  });

  it("declining-balance stops at salvage", () => {
    const rows = computeDepreciationSchedule({ ...asset, method: "declining-balance" });
    expect(rows[rows.length - 1].closing_nbv).toBeGreaterThanOrEqual(10000);
  });

  it("disposal gain after 3 years at 60k sale price", () => {
    const result = computeDisposalGainLoss(asset, 3, 60000);
    expect(result.accumulated_depreciation).toBe(54000);
    expect(result.nbv).toBe(46000);
    expect(result.is_gain).toBe(true);
    expect(result.gain_loss).toBe(14000);
  });
});
