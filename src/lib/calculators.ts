// Pure accounting calculators used by the free public /tools page.
const r2 = (n: number) => Math.round(n * 100) / 100;

export type DepRow = { year: number; expense: number; accumulated: number; bookValue: number };

/** Straight-line: (cost - residual) / life each year. */
export function straightLine(cost: number, residual: number, life: number): DepRow[] {
  if (cost <= 0 || life <= 0 || residual < 0 || residual > cost) return [];
  const exp = (cost - residual) / life;
  const rows: DepRow[] = [];
  for (let y = 1; y <= life; y++) {
    const acc = exp * y;
    rows.push({ year: y, expense: r2(exp), accumulated: r2(acc), bookValue: r2(cost - acc) });
  }
  return rows;
}

/** Double-declining balance; never depreciates below residual, last year plugs to residual. */
export function decliningBalance(cost: number, residual: number, life: number): DepRow[] {
  if (cost <= 0 || life <= 0 || residual < 0 || residual > cost) return [];
  const rate = 2 / life;
  let bv = cost;
  let acc = 0;
  const rows: DepRow[] = [];
  for (let y = 1; y <= life; y++) {
    let exp = y === life ? bv - residual : Math.min(bv * rate, bv - residual);
    exp = Math.max(0, exp);
    bv -= exp;
    acc += exp;
    rows.push({ year: y, expense: r2(exp), accumulated: r2(acc), bookValue: r2(bv) });
  }
  return rows;
}

/** VAT: mode "add" treats amount as net, "extract" treats it as gross. */
export function vat(amount: number, ratePct: number, mode: "add" | "extract") {
  const r = ratePct / 100;
  if (mode === "add") {
    const tax = amount * r;
    return { net: r2(amount), tax: r2(tax), gross: r2(amount + tax) };
  }
  const net = amount / (1 + r);
  return { net: r2(net), tax: r2(amount - net), gross: r2(amount) };
}

/** Annuity loan payment per period. */
export function loanPayment(principal: number, annualRatePct: number, months: number) {
  if (principal <= 0 || months <= 0) return { payment: 0, totalInterest: 0 };
  const i = annualRatePct / 100 / 12;
  const payment = i === 0 ? principal / months : (principal * i) / (1 - Math.pow(1 + i, -months));
  return { payment: r2(payment), totalInterest: r2(payment * months - principal) };
}

/** IFRS 16 Lease liability: present value of lease payments + right-of-use asset amortization. */
export type LeaseRow = { period: number; openingLiability: number; interest: number; payment: number; closingLiability: number; rouDepreciation: number; rouBookValue: number };
export function ifrs16Lease(annualPayment: number, discountRatePct: number, termYears: number, initialDirect?: number): LeaseRow[] {
  if (annualPayment <= 0 || termYears <= 0) return [];
  const r = discountRatePct / 100;
  let pv = 0;
  for (let y = 1; y <= termYears; y++) pv += annualPayment / Math.pow(1 + r, y);
  pv = r2(pv);
  const rouInitial = pv + (initialDirect ?? 0);
  const rouDep = rouInitial / termYears;
  let liability = pv;
  let rouBv = rouInitial;
  const rows: LeaseRow[] = [];
  for (let y = 1; y <= termYears; y++) {
    const interest = r2(liability * r);
    const closing = r2(liability + interest - annualPayment);
    rouBv = r2(rouBv - rouDep);
    rows.push({ period: y, openingLiability: r2(liability), interest, payment: r2(annualPayment), closingLiability: Math.max(0, closing), rouDepreciation: r2(rouDep), rouBookValue: Math.max(0, rouBv) });
    liability = Math.max(0, closing);
  }
  return rows;
}

/** Zakat (Saudi GAZT): simplified net-adjusted-assets method. */
export function zakatCalculation(equity: number, longTermDebt: number, provisions: number, netFixedAssets: number, netIncome: number) {
  const zakatBase = r2(equity + longTermDebt + provisions - netFixedAssets);
  const adjustedBase = Math.max(zakatBase, netIncome);
  const zakatDue = r2(adjustedBase * 0.025);
  return { zakatBase: r2(zakatBase), adjustedBase: r2(adjustedBase), zakatDue, rate: 2.5 };
}

/** Currency conversion helper. */
export function convertCurrency(amount: number, rate: number): { converted: number; rate: number } {
  if (rate <= 0) return { converted: 0, rate: 0 };
  return { converted: r2(amount * rate), rate: r2(rate) };
}
