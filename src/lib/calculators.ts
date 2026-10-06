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
