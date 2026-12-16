/**
 * Pressure mechanics for the simulation. Pure and deterministic: the same
 * learner on the same date always gets the same clock, audit and feedback.
 * Consequences exist only inside the simulation.
 */
import type { Bi } from "@/data/country-packs";

export const VIRTUAL_MONTH_DAYS = 30;
/** Month-end close opens on this virtual day. */
export const CLOSE_STARTS_ON_DAY = 26;

export type VirtualClock = {
  /** 1..30 */
  day: number;
  /** Counts 30-day months since the learner's start date. */
  monthIndex: number;
  daysToMonthEnd: number;
  closeOpen: boolean;
};

const DAY_MS = 86_400_000;
const utcDay = (d: Date) => Math.floor(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) / DAY_MS);

/** One real day is one virtual day; every virtual month has exactly 30 days. */
export function virtualClock(startedAt: Date, now: Date): VirtualClock {
  const elapsed = Math.max(0, utcDay(now) - utcDay(startedAt));
  const day = (elapsed % VIRTUAL_MONTH_DAYS) + 1;
  return {
    day,
    monthIndex: Math.floor(elapsed / VIRTUAL_MONTH_DAYS),
    daysToMonthEnd: VIRTUAL_MONTH_DAYS - day,
    closeOpen: day >= CLOSE_STARTS_ON_DAY,
  };
}

export type CloseItem = { key: string; label: Bi };
export const MONTH_END_CHECKLIST: readonly CloseItem[] = [
  { key: "bank_rec", label: { ar: "تسوية الحسابات البنكية", en: "Reconcile the bank accounts" } },
  { key: "ar_ap", label: { ar: "مطابقة أرصدة العملاء والموردين", en: "Agree customer and supplier balances" } },
  { key: "accruals", label: { ar: "تسجيل المستحقات والمدفوعات المقدمة", en: "Post accruals and prepayments" } },
  { key: "depreciation", label: { ar: "تسجيل الإهلاك الشهري", en: "Post monthly depreciation" } },
  { key: "vat", label: { ar: "مطابقة ضريبة المدخلات 1150 والمخرجات 2050", en: "Reconcile input VAT 1150 and output VAT 2050" } },
  { key: "trial_balance", label: { ar: "مراجعة ميزان المراجعة وتوازنه", en: "Review the trial balance and that it balances" } },
];

export type Urgency = "calm" | "watch" | "urgent" | "overdue";
export function deadlineUrgency(daysLeft: number): Urgency {
  if (daysLeft < 0) return "overdue";
  if (daysLeft <= 1) return "urgent";
  if (daysLeft <= 4) return "watch";
  return "calm";
}

export const URGENCY_LABEL: Record<Urgency, Bi> = {
  calm: { ar: "الوقت كافٍ", en: "On track" },
  watch: { ar: "الموعد يقترب", en: "Deadline approaching" },
  urgent: { ar: "عاجل", en: "Urgent" },
  overdue: { ar: "متأخر", en: "Overdue" },
};

export type CloseOutcome = { rating: "clean" | "minor" | "late" | "failed"; done: number; total: number; percent: number; consequence: Bi; feedback: Bi };

/** In-simulation consequence of the month-end close, from how much of the checklist is done and the time left. */
export function closeOutcome(doneKeys: readonly string[], daysToMonthEnd: number): CloseOutcome {
  const total = MONTH_END_CHECKLIST.length;
  const done = MONTH_END_CHECKLIST.filter((i) => doneKeys.includes(i.key)).length;
  const percent = Math.round((done / total) * 100);
  const missing = MONTH_END_CHECKLIST.filter((i) => !doneKeys.includes(i.key));
  const firstMissing = missing[0]?.label;
  if (done === total) {
    return { rating: "clean", done, total, percent,
      consequence: { ar: "أُقفل الشهر في موعده داخل المحاكاة، ويستلم مديرك الافتراضي التقارير دون ملاحظات.", en: "The month closed on time in the simulation, and your virtual manager receives the reports with no findings." },
      feedback: { ar: "أنجزت البنود الستة. حافظ على هذا الترتيب في الشهر القادم.", en: "All six items are done. Keep the same order next month." } };
  }
  if (daysToMonthEnd >= VIRTUAL_MONTH_DAYS - CLOSE_STARTS_ON_DAY + 1) {
    // The close window has not opened yet: nothing is late.
    return { rating: "minor", done, total, percent,
      consequence: { ar: `يبدأ الإقفال في اليوم ${CLOSE_STARTS_ON_DAY}. أُنجز ${done} من ${total} بنود حتى الآن.`, en: `The close opens on day ${CLOSE_STARTS_ON_DAY}. ${done} of ${total} items are done so far.` },
      feedback: { ar: `يمكنك التحضير مبكرًا بـ: ${firstMissing?.ar ?? ""}.`, en: `You can prepare early with: ${firstMissing?.en ?? ""}.` } };
  }
  if (daysToMonthEnd > 0) {
    const few = total - done <= 2;
    return { rating: few ? "minor" : "late", done, total, percent,
      consequence: few
        ? { ar: `بقي ${total - done} من البنود و${daysToMonthEnd} يومًا افتراضيًا. الإقفال ما زال ممكنًا في موعده.`, en: `${total - done} item(s) and ${daysToMonthEnd} virtual day(s) remain. An on-time close is still possible.` }
        : { ar: `بقي ${total - done} بنود و${daysToMonthEnd} يومًا افتراضيًا فقط. الإقفال مهدد بالتأخر داخل المحاكاة.`, en: `${total - done} items and only ${daysToMonthEnd} virtual day(s) remain. The close is at risk of running late in the simulation.` },
      feedback: { ar: `ابدأ بـ: ${firstMissing?.ar ?? ""}.`, en: `Start with: ${firstMissing?.en ?? ""}.` } };
  }
  return { rating: done >= total / 2 ? "late" : "failed", done, total, percent,
    consequence: done >= total / 2
      ? { ar: "انتهى الشهر الافتراضي وبعض البنود مفتوحة: تُصدر التقارير متأخرة ويطلب مديرك الافتراضي تفسيرًا.", en: "The virtual month ended with items open: reports go out late and your virtual manager asks for an explanation." }
      : { ar: "انتهى الشهر الافتراضي ومعظم البنود مفتوحة: لا تُعتمد تقارير الشهر داخل المحاكاة حتى تكتمل.", en: "The virtual month ended with most items open: the month's reports are not approved in the simulation until they are complete." },
    feedback: { ar: `هذه نتيجة تدريبية داخل المحاكاة فقط. ابدأ بـ: ${firstMissing?.ar ?? ""}.`, en: `This is a training outcome inside the simulation only. Start with: ${firstMissing?.en ?? ""}.` } };
}

// ---------- Surprise audit ----------

export type AuditArea = "vat" | "receivables" | "payroll" | "inventory";
export type SurpriseAudit = { area: AuditArea; title: Bi; requests: Bi[]; day: number; dueDay: number };

const AUDITS: Record<AuditArea, { title: Bi; requests: Bi[] }> = {
  vat: {
    title: { ar: "تدقيق مفاجئ: ضريبة القيمة المضافة", en: "Surprise audit: VAT" },
    requests: [
      { ar: "مطابقة رصيد حساب 1150 مع فواتير المشتريات للفترة.", en: "Agree the account 1150 balance to the period's purchase invoices." },
      { ar: "مطابقة رصيد حساب 2050 مع فواتير المبيعات للفترة.", en: "Agree the account 2050 balance to the period's sales invoices." },
      { ar: "عيّنة من ثلاث فواتير ضريبية مكتملة البيانات.", en: "A sample of three tax invoices with complete details." },
    ],
  },
  receivables: {
    title: { ar: "تدقيق مفاجئ: الذمم المدينة", en: "Surprise audit: receivables" },
    requests: [
      { ar: "تقرير أعمار الذمم ومطابقته مع رصيد حساب 1100.", en: "The ageing report agreed to the account 1100 balance." },
      { ar: "تفسير الأرصدة المتأخرة أكثر من 90 يومًا.", en: "An explanation of balances overdue by more than 90 days." },
      { ar: "دليل متابعة التحصيل لأكبر عميلين.", en: "Evidence of collection follow-up for the two largest customers." },
    ],
  },
  payroll: {
    title: { ar: "تدقيق مفاجئ: الرواتب", en: "Surprise audit: payroll" },
    requests: [
      { ar: "مطابقة مسير الرواتب مع قيد الرواتب للشهر.", en: "Agree the payroll register to the month's payroll journal." },
      { ar: "احتساب الاستقطاعات لموظفَين اختيرا عشوائيًا.", en: "The deductions calculation for two employees picked at random." },
      { ar: "دليل اعتماد المسير قبل الصرف.", en: "Evidence the register was approved before payment." },
    ],
  },
  inventory: {
    title: { ar: "تدقيق مفاجئ: المخزون", en: "Surprise audit: inventory" },
    requests: [
      { ar: "مطابقة رصيد حساب 1200 مع تقرير تقييم المخزون.", en: "Agree the account 1200 balance to the inventory valuation report." },
      { ar: "تفسير أرصدة حساب GR/IR رقم 2015 المفتوحة.", en: "An explanation of open balances on GR/IR account 2015." },
      { ar: "نتيجة جرد عيّنة من خمسة أصناف.", en: "The count result for a sample of five items." },
    ],
  },
};
const AREAS: readonly AuditArea[] = ["vat", "receivables", "payroll", "inventory"];

/** Small stable hash (FNV-1a) so the generator needs no randomness. */
export function stableHash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  // Final mixing so the low bits are well spread for short, similar inputs.
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
  return h >>> 0;
}

/** One surprise audit per virtual month, on a day and in an area fixed by the learner and the month. */
export function surpriseAudit(seed: string, monthIndex: number): SurpriseAudit {
  const h = stableHash(`${seed}|${monthIndex}`);
  const area = AREAS[h % AREAS.length] ?? "vat";
  const day = 5 + ((h >>> 8) % 16); // virtual day 5..20
  return { area, title: AUDITS[area].title, requests: AUDITS[area].requests, day, dueDay: day + 3 };
}

export type AuditStatus = "upcoming" | "open" | "overdue";
/** The audit is hidden until its day arrives; that is what makes it a surprise. */
export function auditStatus(audit: SurpriseAudit, clockDay: number): AuditStatus {
  if (clockDay < audit.day) return "upcoming";
  return clockDay <= audit.dueDay ? "open" : "overdue";
}

export function auditFeedback(answered: number, total: number, status: AuditStatus): Bi {
  if (answered >= total && status !== "overdue") return { ar: "سلّمت كل المطلوب في موعده: لا ملاحظات في هذا التدقيق داخل المحاكاة.", en: "Everything requested was delivered on time: no findings for this audit in the simulation." };
  if (answered >= total) return { ar: "سلّمت كل المطلوب لكن بعد الموعد: يسجّل المدقق الافتراضي ملاحظة تأخير.", en: "Everything was delivered, but late: the virtual auditor records a lateness finding." };
  if (status === "overdue") return { ar: `انتهت المهلة وبقي ${total - answered} من الطلبات: يسجّل المدقق الافتراضي ملاحظة نقص مستندات.`, en: `The deadline passed with ${total - answered} request(s) open: the virtual auditor records a missing-documents finding.` };
  return { ar: `بقي ${total - answered} من الطلبات قبل انتهاء المهلة.`, en: `${total - answered} request(s) remain before the deadline.` };
}
