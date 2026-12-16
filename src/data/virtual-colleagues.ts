/**
 * Virtual colleagues. Fictional characters written by BMK for the simulation;
 * any resemblance to real people is coincidental.
 */
import type { Bi } from "@/data/country-packs";

export type ColleagueKey = "senior_accountant" | "treasury" | "sales" | "auditor";
export type Colleague = {
  key: ColleagueKey;
  name: Bi;
  role: Bi;
  helpsWith: Bi;
  /** When to go to this person, and who is next if they cannot resolve it. */
  escalation: Bi;
  escalatesTo: ColleagueKey | "manager";
};

export const VIRTUAL_COLLEAGUES: readonly Colleague[] = [
  {
    key: "senior_accountant",
    name: { ar: "نورة الحسن", en: "Noura Al-Hassan" },
    role: { ar: "محاسبة أولى", en: "Senior accountant" },
    helpsWith: { ar: "مراجعة القيود والتسويات وإقفال الشهر.", en: "Reviews journals, reconciliations and the month-end close." },
    escalation: { ar: "اسألها أولًا عن أي قيد أو تسوية؛ وما لا تحسمه يُرفع إلى مديرك.", en: "Ask her first about any journal or reconciliation; what she cannot settle goes to your manager." },
    escalatesTo: "manager",
  },
  {
    key: "treasury",
    name: { ar: "خالد منصور", en: "Khaled Mansour" },
    role: { ar: "مسؤول الخزينة", en: "Treasury officer" },
    helpsWith: { ar: "المدفوعات والأرصدة البنكية وتوقعات النقد.", en: "Payments, bank balances and cash forecasts." },
    escalation: { ar: "راجعه قبل أي دفعة أو عند فرق في رصيد البنك؛ والفروق غير المفسَّرة تُرفع إلى المحاسبة الأولى.", en: "Check with him before any payment or when a bank balance differs; unexplained differences go to the senior accountant." },
    escalatesTo: "senior_accountant",
  },
  {
    key: "sales",
    name: { ar: "ريم عبدالله", en: "Reem Abdullah" },
    role: { ar: "منسقة المبيعات", en: "Sales coordinator" },
    helpsWith: { ar: "فواتير العملاء وشروط السداد ومتابعة التحصيل.", en: "Customer invoices, payment terms and collection follow-up." },
    escalation: { ar: "تواصل معها عند تأخر عميل أو خلاف على فاتورة؛ والديون المتعثرة تُرفع إلى المحاسبة الأولى.", en: "Contact her when a customer is late or disputes an invoice; doubtful debts go to the senior accountant." },
    escalatesTo: "senior_accountant",
  },
  {
    key: "auditor",
    name: { ar: "طارق يوسف", en: "Tarek Youssef" },
    role: { ar: "مدقق داخلي", en: "Internal auditor" },
    helpsWith: { ar: "طلبات المستندات واختبار الضوابط والملاحظات.", en: "Document requests, control testing and findings." },
    escalation: { ar: "ردّ على طلباته بالمستندات في موعدها؛ وأي ملاحظة لا توافق عليها تُرفع إلى مديرك.", en: "Answer his requests with documents on time; any finding you disagree with goes to your manager." },
    escalatesTo: "manager",
  },
];

export const COLLEAGUES_FICTION_NOTE: Bi = {
  ar: "الزملاء شخصيات خيالية من تأليف BMK لأغراض المحاكاة.",
  en: "Colleagues are fictional characters written by BMK for the simulation.",
};

export function getColleague(key: ColleagueKey): Colleague {
  const c = VIRTUAL_COLLEAGUES.find((x) => x.key === key);
  if (!c) throw new Error(`Unknown colleague: ${key}`);
  return c;
}
