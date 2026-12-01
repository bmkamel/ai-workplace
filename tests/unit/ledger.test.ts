import { describe, expect, it } from "vitest";
import {
  buildStatements,
  buildTrialBalance,
  numericToCents,
  type AccountTotals,
  type AccountType,
} from "@/lib/ledger";

/**
 * Independent verification: a complete small-company cycle computed by hand, posted as
 * journal lines, aggregated per account (as the DB function does) and compared with the
 * expected statements. Numbers chosen so float arithmetic would drift (0.1/0.2/0.7 cents).
 *
 * 1. Owner invests 50,000.00 cash            Dr Cash 50,000.00 / Cr Capital 50,000.00
 * 2. Buy inventory on credit 12,000.10 + VAT 15% 1,800.02  Dr Inventory, Dr VAT in / Cr AP 13,800.12
 * 3. Sell goods 20,000.20 + VAT 15% 3,000.03 on credit     Dr AR 23,000.23 / Cr Revenue, Cr VAT out
 * 4. Cost of goods sold 8,000.07             Dr COGS / Cr Inventory
 * 5. Pay supplier 13,800.12                   Dr AP / Cr Cash
 * 6. Collect from customer 10,000.00          Dr Cash / Cr AR
 * 7. Salaries paid 4,500.30                    Dr Salaries / Cr Cash
 * 8. Depreciation 1,250.00                     Dr Depreciation / Cr Accumulated depreciation (contra asset)
 * 9. Equipment bought for cash 15,000.00       Dr Equipment / Cr Cash
 */
type L = [code: string, debit: string, credit: string];
const ACC: Record<string, AccountType> = {
  "1010": "asset",
  "1100": "asset",
  "1150": "asset",
  "1200": "asset",
  "1500": "asset",
  "1590": "asset",
  "2010": "liability",
  "2050": "liability",
  "3000": "equity",
  "4000": "revenue",
  "5000": "expense",
  "6100": "expense",
  "6500": "expense",
};
const LINES: L[] = [
  ["1010", "50000.00", "0"],
  ["3000", "0", "50000.00"],
  ["1200", "12000.10", "0"],
  ["1150", "1800.02", "0"],
  ["2010", "0", "13800.12"],
  ["1100", "23000.23", "0"],
  ["4000", "0", "20000.20"],
  ["2050", "0", "3000.03"],
  ["5000", "8000.07", "0"],
  ["1200", "0", "8000.07"],
  ["2010", "13800.12", "0"],
  ["1010", "0", "13800.12"],
  ["1010", "10000.00", "0"],
  ["1100", "0", "10000.00"],
  ["6100", "4500.30", "0"],
  ["1010", "0", "4500.30"],
  ["6500", "1250.00", "0"],
  ["1590", "0", "1250.00"],
  ["1500", "15000.00", "0"],
  ["1010", "0", "15000.00"],
];

function aggregate(lines: L[]): AccountTotals[] {
  const m = new Map<string, { d: number; c: number }>();
  for (const [code, d, c] of lines) {
    const cur = m.get(code) ?? { d: 0, c: 0 };
    cur.d += numericToCents(d);
    cur.c += numericToCents(c);
    m.set(code, cur);
  }
  return [...m].map(([code, t]) => ({
    account_id: code,
    code,
    name_en: code,
    name_ar: code,
    type: ACC[code],
    debit: (t.d / 100).toFixed(2),
    credit: (t.c / 100).toFixed(2),
  }));
}

describe("ledger — independent accounting cycle", () => {
  const tb = buildTrialBalance(aggregate(LINES));
  const st = buildStatements(tb.rows);

  it("trial balance balances to the cent", () => {
    expect(tb.balanced).toBe(true);
    expect(tb.totalDebitCents).toBe(13935084); // 139,350.84 = sum of all debits above (hand-added)
  });

  it("account balances match hand computation", () => {
    const bal = Object.fromEntries(tb.rows.map((r) => [r.code, r.balanceCents]));
    expect(bal["1010"]).toBe(5000000 - 1380012 + 1000000 - 450030 - 1500000); // 26,699.58
    expect(bal["1100"]).toBe(2300023 - 1000000); // 13,000.23
    expect(bal["1200"]).toBe(1200010 - 800007); // 4,000.03
    expect(bal["1590"]).toBe(-125000); // contra asset reduces assets
    expect(bal["2010"]).toBe(0);
    expect(bal["2050"]).toBe(300003);
  });

  it("profit or loss: revenue − COGS − salaries − depreciation", () => {
    expect(st.incomeStatement).toEqual({
      revenueCents: 2000020,
      expenseCents: 800007 + 450030 + 125000,
      netIncomeCents: 624983,
    });
  });

  it("statement of financial position satisfies A = L + E + current earnings", () => {
    expect(st.balanceSheet.assetsCents).toBe(
      2669958 + 1300023 + 180002 + 400003 + 1500000 - 125000,
    );
    expect(st.balanceSheet.liabilitiesCents).toBe(300003);
    expect(st.balanceSheet.equityCents).toBe(5000000);
    expect(st.balanceSheet.differenceCents).toBe(0);
  });

  it("detects an unbalanced ledger instead of hiding it", () => {
    const broken = aggregate([...LINES, ["1010", "0.01", "0"]]);
    const t = buildTrialBalance(broken);
    expect(t.balanced).toBe(false);
    expect(buildStatements(t.rows).balanceSheet.differenceCents).toBe(1);
  });
});

describe("numericToCents", () => {
  it("parses DB numerics exactly", () => {
    expect(numericToCents("0.10")).toBe(10);
    expect(numericToCents("12000.1")).toBe(1200010);
    expect(numericToCents("13800.120000")).toBe(1380012);
    expect(numericToCents(0.3)).toBe(30);
    expect(numericToCents("-5.5")).toBe(-550);
  });
  it("rejects sub-cent and malformed values", () => {
    expect(() => numericToCents("1.005")).toThrow(/Sub-cent/);
    expect(() => numericToCents("abc")).toThrow();
  });
});
