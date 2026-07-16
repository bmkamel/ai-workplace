import { describe, it, expect } from "vitest";

function straightLine(cost: number, salvage: number, lifeYears: number): number {
  return (cost - salvage) / lifeYears;
}

function decliningBalance(bookValue: number, rate: number): number {
  return bookValue * rate;
}

describe("Depreciation formulas (IAS 16)", () => {
  it("straight-line: 100k cost, 10k salvage, 5 years → 18k/yr", () => {
    expect(straightLine(100000, 10000, 5)).toBe(18000);
  });

  it("declining-balance: 50k BV @ 20% → 10k", () => {
    expect(decliningBalance(50000, 0.2)).toBe(10000);
  });

  it("straight-line respects zero salvage", () => {
    expect(straightLine(60000, 0, 4)).toBe(15000);
  });

  it("declining-balance compounds correctly over 3 years", () => {
    let bv = 100000;
    for (let i = 0; i < 3; i++) bv -= decliningBalance(bv, 0.25);
    expect(Math.round(bv)).toBe(42188); // 100k * 0.75^3
  });
});
