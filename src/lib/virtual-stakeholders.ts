export type StakeholderType = "customer" | "supplier" | "bank" | "regulator" | "partner";

export interface Stakeholder {
  id: string;
  type: StakeholderType;
  name_en: string;
  name_ar: string;
  reliability: number;
  payment_terms_days: number;
  credit_limit: number;
}

export function generateStakeholder(type: StakeholderType, seed: number): Stakeholder {
  const names: Record<StakeholderType, { en: string; ar: string }[]> = {
    customer: [{ en: "Al-Faisal Trading", ar: "تجارة الفيصل" }, { en: "Gulf Supplies", ar: "مؤسسة الخليج" }],
    supplier: [{ en: "Eastern Materials", ar: "المواد الشرقية" }, { en: "National Plastics", ar: "البلاستيك الوطني" }],
    bank: [{ en: "Saudi National Bank", ar: "البنك الأهلي السعودي" }, { en: "Al Rajhi Bank", ar: "مصرف الراجحي" }],
    regulator: [{ en: "ZATCA", ar: "هيئة الزكاة والضريبة" }, { en: "SOCPA", ar: "الهيئة السعودية للمحاسبين" }],
    partner: [{ en: "Tech Solutions", ar: "الحلول التقنية" }, { en: "Advisory Group", ar: "المجموعة الاستشارية" }],
  };
  const pool = names[type];
  const pick = pool[seed % pool.length];
  return {
    id: `${type}-${seed}`, type, name_en: pick.en, name_ar: pick.ar,
    reliability: 0.7 + (seed % 30) / 100,
    payment_terms_days: type === "customer" ? 30 + (seed % 3) * 15 : 45 + (seed % 2) * 15,
    credit_limit: type === "bank" ? 500000 + seed * 100000 : 50000 + seed * 10000,
  };
}

export function simulatePaymentBehavior(stakeholder: Stakeholder, invoiceAmount: number, daysSinceInvoice: number): {
  paid: boolean; amount_paid: number; days_late: number;
} {
  const willPay = Math.random() < stakeholder.reliability;
  const daysLate = Math.max(0, daysSinceInvoice - stakeholder.payment_terms_days);
  if (!willPay && daysLate < 30) return { paid: false, amount_paid: 0, days_late: daysLate };
  const partial = daysLate > 60 ? 0.7 : 1;
  return { paid: true, amount_paid: Math.round(invoiceAmount * partial * 100) / 100, days_late: daysLate };
}
