import { describe, it, expect } from "vitest";

function vat(net: number, rate: number): { tax: number; gross: number } {
  const tax = +(net * rate).toFixed(2);
  return { tax, gross: +(net + tax).toFixed(2) };
}

function whtOnPayment(gross: number, rate: number): { wht: number; netPaid: number } {
  const wht = +(gross * rate).toFixed(2);
  return { wht, netPaid: +(gross - wht).toFixed(2) };
}

describe("Tax calculations", () => {
  it("KSA VAT 15% on 1000 SAR", () => {
    expect(vat(1000, 0.15)).toEqual({ tax: 150, gross: 1150 });
  });

  it("UAE VAT 5% on 200 AED", () => {
    expect(vat(200, 0.05)).toEqual({ tax: 10, gross: 210 });
  });

  it("Egypt WHT 5% on consulting invoice 10000", () => {
    expect(whtOnPayment(10000, 0.05)).toEqual({ wht: 500, netPaid: 9500 });
  });
});
