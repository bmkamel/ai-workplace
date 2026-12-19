/**
 * Virtual colleagues + AI manager presence (Phase B foundation).
 * Defined fictional personas with clear functions — declared fictional,
 * never impersonating real people. The manager daily brief is deterministic
 * from the learner's own progress: no new paid AI call by default.
 */
import type { Bilingual } from "@/data/country-pack-meta";

export type VirtualColleague = {
  id: string;
  name: Bilingual;
  role: Bilingual;
  function: Bilingual;
  asksYouFor: Bilingual[];
  escalatesTo: string;
};

export const VIRTUAL_COLLEAGUES: VirtualColleague[] = [
  { id: "senior-accountant", name: { ar: "سارة — محاسب أول", en: "Sara — Senior Accountant" }, role: { ar: "مراجعة القيود والإقفال", en: "Journal review & month-end close" }, function: { ar: "تراجع قيودك وتطلب تصحيحاً قبل الترحيل وتشرح سبب كل ملاحظة.", en: "Reviews your journals, requests corrections before posting, and explains each note." }, asksYouFor: [{ ar: "تسوية بنكية شهرية", en: "Monthly bank reconciliation" }, { ar: "مراجعة أرصدة الذمم", en: "Receivables ageing review" }], escalatesTo: "ai-manager" },
  { id: "treasurer", name: { ar: "عمر — أمين خزينة", en: "Omar — Treasurer" }, role: { ar: "النقدية والمدفوعات", en: "Cash & payments" }, function: { ar: "يرسل طلبات دفع ويتابع الاستحقاقات وضغط السيولة.", en: "Sends payment requests and tracks due dates and cash pressure." }, asksYouFor: [{ ar: "جدولة مدفوعات الموردين", en: "Supplier payment scheduling" }, { ar: "توقع تدفق نقدي أسبوعي", en: "Weekly cash-flow forecast" }], escalatesTo: "ai-manager" },
  { id: "sales-lead", name: { ar: "ليلى — مسؤولة مبيعات", en: "Layla — Sales Lead" }, role: { ar: "الفواتير والعملاء", en: "Invoices & customers" }, function: { ar: "تطلب فواتير وخصومات عاجلة وتختبر التزامك بالسياسات.", en: "Requests urgent invoices/discounts and tests your policy discipline." }, asksYouFor: [{ ar: "إصدار فاتورة عميل", en: "Issue a customer invoice" }, { ar: "متابعة عميل متأخر", en: "Chase an overdue customer" }], escalatesTo: "senior-accountant" },
  { id: "auditor", name: { ar: "كريم — مدقق داخلي", en: "Karim — Internal Auditor" }, role: { ar: "رقابة وتدقيق مفاجئ", en: "Controls & surprise audit" }, function: { ar: "يطلب أدلة ومطابقات ويكشف أخطاء متعمدة في السيناريوهات.", en: "Requests evidence and reconciliations; surfaces planted errors in scenarios." }, asksYouFor: [{ ar: "دليل على قيد كبير", en: "Evidence for a large journal" }, { ar: "مطابقة ثلاثية", en: "Three-way match" }], escalatesTo: "ai-manager" },
];

export const AI_MANAGER = {
  id: "ai-manager",
  name: { ar: "مديرك — ذكاء اصطناعي", en: "Your manager — AI" } as Bilingual,
  function: { ar: "يوزع مهام اليوم، يراجع التسليمات، يجري اجتماعاً صباحياً قصيراً، ويقيّم أداءك من سجل فعلي. لا يدرّس المنهج؛ يحيلك للمرشد عند الحاجة.", en: "Assigns today's work, reviews deliverables, runs a short morning stand-up, and rates performance from real records. Does not teach the syllabus; refers you to the mentor." } as Bilingual,
};

export type ManagerBriefInput = {
  completedTasks: number;
  journalEntries: number;
  meetings: number;
  certificates: number;
  competencyCount: number;
  hasWorkspace: boolean;
};

export type ManagerBrief = { focus: Bilingual; priorities: Bilingual[]; colleague: VirtualColleague };

/** Deterministic daily brief from progress — zero AI cost, always available. */
export function buildManagerDailyBrief(input: ManagerBriefInput, dayIndex = 0): ManagerBrief {
  const colleague = VIRTUAL_COLLEAGUES[Math.abs(dayIndex) % VIRTUAL_COLLEAGUES.length];
  if (!input.hasWorkspace) {
    return {
      colleague,
      focus: { ar: "ابدأ توظيفك الافتراضي اليوم: قدّم على عرض ووقّع عقدك.", en: "Start your virtual employment today: apply for an offer and sign your contract." },
      priorities: [
        { ar: "اختر عرضاً يناسب دولتك ومستواك", en: "Pick an offer matching your country and level" },
        { ar: "استعد لمقابلة التوظيف الافتراضية", en: "Prepare for the virtual hiring interview" },
      ],
    };
  }
  if (input.completedTasks < 3) {
    return {
      colleague,
      focus: { ar: "أول أيامك: أنجز أول 3 مهام مكتب لتفتح شهادة الخبرة.", en: "First days: complete your first 3 office tasks to unlock the experience certificate." },
      priorities: colleague.asksYouFor,
    };
  }
  if (input.journalEntries < 10) {
    return {
      colleague,
      focus: { ar: "ركّز على القيود اليومية الدقيقة قبل الإقفال الشهري.", en: "Focus on accurate daily journals before month-end close." },
      priorities: [
        { ar: "رحّل قيود اليوم وراجع حسابات VAT والذمم", en: "Post today's journals; check VAT and receivables accounts" },
        ...colleague.asksYouFor.slice(0, 1),
      ],
    };
  }
  return {
    colleague,
    focus: { ar: "أداء مستقر: ارفع مستوى الكفاءات واستعد لتدقيق مفاجئ.", en: "Steady performance: raise competency levels and prepare for a surprise audit." },
    priorities: [
      { ar: "راجع سجل كفاءاتك وشهادة خبرتك", en: "Review your competency transcript and experience certificate" },
      ...colleague.asksYouFor.slice(0, 1),
    ],
  };
}
