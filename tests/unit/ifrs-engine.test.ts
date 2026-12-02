import { describe, it, expect } from "vitest";
import { allocateTransactionPrice, computeRecognizedRevenue, computeLeaseliability, computeExpectedCreditLoss, type IFRS15Contract } from "@/lib/ifrs-engine";

describe("IFRS Engine", () => {
  it("IFRS 15: allocates transaction price by standalone prices", () => {
    const contract: IFRS15Contract = {
      contract_id: "c1",
      transaction_price: 10000,
      performance_obligations: [
        { id: "po1", standalone_price: 8000, satisfied: true },
        { id: "po2", standalone_price: 2000, satisfied: false },
      ],
    };
    const alloc = allocateTransactionPrice(contract);
    expect(alloc[0].allocated_price).toBe(8000);
    expect(alloc[1].allocated_price).toBe(2000);
    expect(computeRecognizedRevenue(contract)).toBe(8000);
  });

  it("IFRS 16: lease liability PV", () => {
    const r = computeLeaseliability({ lease_payments: [12000, 12000, 12000], discount_rate: 5 });
    expect(r.present_value).toBeCloseTo(32679, -1);
    expect(r.total_payments).toBe(36000);
  });

  it("IFRS 9: expected credit loss", () => {
    const r = computeExpectedCreditLoss({ gross_carrying: 100000, probability_of_default: 5, loss_given_default: 40 });
    expect(r.expected_credit_loss).toBe(2000);
    expect(r.net_carrying).toBe(98000);
  });
});
