/** An explicitly fictional training case, never posted to a learner's ledger. */
export const CYCLE_ACCOUNTS = [
  { id: "bank", ar: "البنك", en: "Bank" },
  { id: "capital", ar: "رأس المال", en: "Capital" },
  { id: "revenue", ar: "إيرادات الخدمات", en: "Service revenue" },
  { id: "expense", ar: "عمولات البنك", en: "Bank charges" },
] as const;
export const CYCLE_ENTRIES = [
  { id: "capital", amount: 10000, debit: "bank", credit: "capital", ar: "أودع المالك رأس مال قدره 10,000 في البنك.", en: "Owner deposits 10,000 capital in the bank." },
  { id: "service", amount: 2000, debit: "bank", credit: "revenue", ar: "تحصيل 2,000 مقابل خدمة مكتملة؛ لا توجد ضريبة في هذا المثال.", en: "Receive 2,000 for a completed service; this example has no tax." },
  { id: "charge", amount: 150, debit: "expense", credit: "bank", ar: "كشف البنك يبين عمولة 150 لم تسجل في الدفاتر؛ سجل قيد التسوية.", en: "Statement shows an unrecorded 150 bank fee; enter the adjustment." },
] as const;
export type CycleAnswer = { debit: string; credit: string };
export function cycleEntryCorrect(id: string, answer?: CycleAnswer) {
  const entry = CYCLE_ENTRIES.find((e) => e.id === id);
  return !!entry && answer?.debit === entry.debit && answer?.credit === entry.credit;
}
export function cycleTrialBalance(answers: Record<string, CycleAnswer>) {
  const totals = new Map<string, number>(CYCLE_ACCOUNTS.map((a) => [a.id, 0]));
  for (const entry of CYCLE_ENTRIES) {
    const a = answers[entry.id];
    if (!a || !totals.has(a.debit) || !totals.has(a.credit) || a.debit === a.credit) continue;
    totals.set(a.debit, (totals.get(a.debit) ?? 0) + entry.amount);
    totals.set(a.credit, (totals.get(a.credit) ?? 0) - entry.amount);
  }
  return CYCLE_ACCOUNTS.map((a) => ({ ...a, debit: Math.max(totals.get(a.id) ?? 0, 0), credit: Math.max(-(totals.get(a.id) ?? 0), 0) }));
}