import { describe, it, expect } from "vitest";
import { P2P_STAGES, P2P_CASE, scoreP2p } from "../../src/data/practice";

describe("procure-to-pay drill", () => {
  it("has five ordered stages with a single correct option each", () => {
    expect(P2P_STAGES.map((s) => s.id)).toEqual(["requisition", "po", "receipt", "invoice", "payment"]);
    for (const s of P2P_STAGES) {
      expect(s.options.some((o) => o.id === s.answer)).toBe(true);
      expect(s.options.filter((o) => o.id === s.answer)).toHaveLength(1);
      expect(s.options.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("case amounts are internally consistent (net + VAT = gross)", () => {
    expect(P2P_CASE.net).toBe(30000);
    expect(P2P_CASE.vat).toBe(4500);
    expect(P2P_CASE.gross).toBe(34500);
  });

  it("scores only exact answers", () => {
    expect(scoreP2p({})).toBe(0);
    const all = Object.fromEntries(P2P_STAGES.map((s) => [s.id, s.answer]));
    expect(scoreP2p(all)).toBe(5);
    const oneWrong = { ...all, payment: "bank_ap" };
    expect(scoreP2p(oneWrong)).toBe(4);
  });
});
