import { ACCOUNTS, PostingError, checkDate, type SapState } from "./sap-posting";

export function monthlyBalances(state: SapState, account: string, year: number) {
  if (!Object.hasOwn(ACCOUNTS, account) || !Number.isInteger(year) || year < 1000 || year > 9999)
    throw new PostingError("Enter a valid account and fiscal year");
  const months = Array.from({ length: 12 }, (_, i) => ({
    period: i + 1,
    debit: 0,
    credit: 0,
    documents: [] as string[],
  }));
  let opening = 0;
  for (const doc of state.documents) {
    if (doc.status === "parked" || doc.fiscalYear > year) continue;
    for (const l of doc.lines) {
      if (l.account !== account) continue;
      if (doc.fiscalYear < year) {
        if (!["expense", "revenue"].includes(ACCOUNTS[account].type))
          opening += l.dc === "D" ? l.amountCents : -l.amountCents;
      } else {
        const month = months[Number(doc.postingDate.slice(5, 7)) - 1];
        month[l.dc === "D" ? "debit" : "credit"] += l.amountCents;
        if (!month.documents.includes(doc.docNumber)) month.documents.push(doc.docNumber);
      }
    }
  }
  let balance = opening;
  return {
    opening,
    months: months.map((m) => ({ ...m, balance: (balance += m.debit - m.credit) })),
  };
}

export function financialStatements(state: SapState, from: string, to: string) {
  checkDate(from, "start date");
  checkDate(to, "end date");
  if (from > to) throw new PostingError("Invalid reporting interval");
  const balances = new Map<string, number>();
  let broughtForward = 0;
  for (const doc of state.documents) {
    if (doc.status === "parked" || doc.postingDate > to) continue;
    for (const l of doc.lines) {
      const signed = l.dc === "D" ? l.amountCents : -l.amountCents;
      const type = ACCOUNTS[l.account].type;
      if (doc.postingDate < from && (type === "revenue" || type === "expense"))
        broughtForward -= signed;
      else balances.set(l.account, (balances.get(l.account) ?? 0) + signed);
    }
  }
  const rows = Object.values(ACCOUNTS)
    .filter((a) => balances.has(a.code))
    .map((a) => ({
      ...a,
      amount: (balances.get(a.code) ?? 0) * (["asset", "expense"].includes(a.type) ? 1 : -1),
    }));
  const total = (type: string) =>
    rows.filter((r) => r.type === type).reduce((s, r) => s + r.amount, 0);
  const profit = total("revenue") - total("expense");
  const assets = total("asset"),
    liabilities = total("liability"),
    equity = total("equity") + broughtForward + profit;
  return {
    rows,
    profit,
    assets,
    liabilities,
    equity,
    broughtForward,
    difference: assets - liabilities - equity,
  };
}
