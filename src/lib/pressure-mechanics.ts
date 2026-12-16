/**
 * Pressure mechanics — virtual clock, month-end close and surprise audit.
 * Deterministic from learner state (no paid AI call, no DB schema): the same
 * inputs always produce the same event, so it is testable and explainable.
 * Consequences stay inside the simulation (manager feedback, rework,
 * readiness impact) — never real penalties.
 */
export type Bilingual = { ar: string; en: string };

export type LearnerPressureState = {
  completedTasks: number;
  journalEntries: number;
  openTasks: number;
  /** 0-100, from readiness score if known */
  readiness?: number;
  /** Days since virtual employment started (virtual clock). */
  virtualDay: number;
};

export type VirtualClock = {
  virtualDay: number;
  /** 1-30 day inside the virtual month */
  dayOfMonth: number;
  month: number;
  phase: "normal" | "close-window" | "month-end";
  daysToClose: number;
  label: Bilingual;
};

export function virtualClock(virtualDay: number): VirtualClock {
  const day = Math.max(1, Math.floor(virtualDay) || 1);
  const dayOfMonth = ((day - 1) % 30) + 1;
  const month = Math.floor((day - 1) / 30) + 1;
  const daysToClose = 30 - dayOfMonth;
  const phase = dayOfMonth >= 30 ? "month-end" : dayOfMonth >= 26 ? "close-window" : "normal";
  return {
    virtualDay: day,
    dayOfMonth,
    month,
    phase,
    daysToClose,
    label: {
      ar: `الشهر الافتراضي ${month} — اليوم ${dayOfMonth} من 30${phase === "month-end" ? " (يوم الإقفال)" : phase === "close-window" ? " (نافذة الإقفال)" : ""}`,
      en: `Virtual month ${month} — day ${dayOfMonth} of 30${phase === "month-end" ? " (close day)" : phase === "close-window" ? " (close window)" : ""}`,
    },
  };
}

export type PressureTask = {
  id: string;
  kind: "month-end-close" | "surprise-audit" | "deadline-rush";
  title: Bilingual;
  brief: Bilingual;
  checklist: Bilingual[];
  dueInVirtualDays: number;
  consequence: Bilingual;
  feedbackIfDone: Bilingual;
  feedbackIfMissed: Bilingual;
};

const CLOSE_CHECKLIST: Bilingual[] = [
  { ar: "ترحيل كل قيود الشهر ومراجعة القيود غير المتوازنة", en: "Post all month journals and clear unbalanced entries" },
  { ar: "تسوية البنك ومطابقة كشف الحساب", en: "Bank reconciliation against the statement" },
  { ar: "مطابقة الذمم والدائنين وتقادم الأرصدة", en: "Receivables/payables agreement and ageing review" },
  { ar: "حساب ضريبة القيمة المضافة مدخلات/مخرجات والتحقق من الحسابات الصحيحة", en: "VAT input/output check on the correct accounts" },
  { ar: "إهلاك الأصول الثابتة ومخصص نهاية الخدمة", en: "Fixed-asset depreciation and end-of-service provision" },
  { ar: "مراجعة ميزان المراجعة وشرح أكبر 3 فروقات لمديرك", en: "Trial-balance review; explain the top 3 variances to your manager" },
];

const AUDIT_AREAS: { id: string; title: Bilingual; brief: Bilingual; checklist: Bilingual[] }[] = [
  {
    id: "vat",
    title: { ar: "تدقيق مفاجئ: ضريبة القيمة المضافة", en: "Surprise audit: VAT" },
    brief: { ar: "المدقق طلب عينة فواتير الشهر. أثبت أن الضريبة رُحّلت لحسابات VAT الصحيحة لا لحساب آخر.", en: "The auditor sampled this month's invoices. Prove tax posted to the correct VAT accounts, not elsewhere." },
    checklist: [
      { ar: "اختر 5 فواتير بضريبة وتتبع قيد كل واحدة", en: "Pick 5 taxed invoices and trace each journal" },
      { ar: "طابق مدخلات/مخرجات VAT مع ميزان المراجعة", en: "Agree input/output VAT to the trial balance" },
      { ar: "اكتب رداً مهنياً للمدقق بالمستندات الداعمة", en: "Write a professional auditor reply with supporting evidence" },
    ],
  },
  {
    id: "receivables",
    title: { ar: "تدقيق مفاجئ: الذمم المدينة", en: "Surprise audit: receivables" },
    brief: { ar: "أرصدة عملاء قديمة بلا متابعة. راجع التقادم وبرر المخصص.", en: "Old customer balances with no follow-up. Review ageing and justify the allowance." },
    checklist: [
      { ar: "صنّف الذمم حسب التقادم 30/60/90+", en: "Age receivables 30/60/90+" },
      { ar: "حدد أرصدة مشكوك فيها واقترح مخصصاً بمبرر", en: "Flag doubtful balances and propose a justified allowance" },
      { ar: "جهّز خطابات مطالبة مهنية لأكبر عميلين", en: "Draft professional reminder letters for the top 2 customers" },
    ],
  },
  {
    id: "payroll",
    title: { ar: "تدقيق مفاجئ: الرواتب ونهاية الخدمة", en: "Surprise audit: payroll & end of service" },
    brief: { ar: "عينة رواتب ومخصص نهاية خدمة تحت المراجعة. أعد الحساب من المصدر.", en: "A payroll and gratuity-provision sample is under review. Recalculate from source." },
    checklist: [
      { ar: "أعد حساب صافي راتب 3 موظفين من الأساسي والبدلات", en: "Recalculate net pay for 3 employees from basic + allowances" },
      { ar: "تحقق من مخصص نهاية الخدمة حسب سنوات الخدمة", en: "Verify the end-of-service provision by years of service" },
      { ar: "طابق إجمالي الرواتب مع التحويل البنكي", en: "Agree total payroll to the bank transfer" },
    ],
  },
  {
    id: "inventory",
    title: { ar: "تدقيق مفاجئ: المخزون والجرد", en: "Surprise audit: inventory count" },
    brief: { ar: "فروقات جرد غير مفسرة. حقق ووثّق التسوية.", en: "Unexplained count differences. Investigate and document the adjustment." },
    checklist: [
      { ar: "قارن الجرد الفعلي بالدفتري لأعلى 10 أصناف قيمة", en: "Compare physical vs book for the top 10 value items" },
      { ar: "صنّف الفروقات: تلف، خطأ ترحيل، أو فقد", en: "Classify differences: damage, posting error, or loss" },
      { ar: "اقترح قيد التسوية مع اعتماد مديرك", en: "Propose the adjustment journal for manager approval" },
    ],
  },
];

/** Deterministic event for today: close beats audit beats rush. */
export function buildPressureEvent(state: LearnerPressureState): PressureTask {
  const clock = virtualClock(state.virtualDay);
  if (clock.phase !== "normal") {
    return {
      id: `close-m${clock.month}`,
      kind: "month-end-close",
      title: { ar: `إقفال الشهر الافتراضي ${clock.month}`, en: `Virtual month ${clock.month} close` },
      brief: {
        ar: `باقي ${clock.daysToClose} يوم افتراضي على الإقفال وعندك ${state.openTasks} مهمة مفتوحة. الإقفال النظيف في موعده هو ما يميز المحاسب الجاهز.`,
        en: `${clock.daysToClose} virtual day(s) to close with ${state.openTasks} open task(s). A clean on-time close is what marks a job-ready accountant.`,
      },
      checklist: CLOSE_CHECKLIST,
      dueInVirtualDays: clock.daysToClose,
      consequence: { ar: "تأخير الإقفال يخفض تقييم مديرك ويؤجل ترقيتك الافتراضية حتى إقفال نظيف.", en: "A late close lowers your manager rating and delays virtual promotion until a clean close." },
      feedbackIfDone: { ar: "إقفال نظيف في الموعد — مديرك يعتمد ميزان المراجعة ويضيفه لسجل كفاءاتك.", en: "Clean on-time close — your manager approves the trial balance and logs it to your competency record." },
      feedbackIfMissed: { ar: "فات الإقفال: إعادة عمل موجهة واجتماع مراجعة مع مديرك قبل فتح الشهر التالي.", en: "Close missed: guided rework and a manager review meeting before the next month opens." },
    };
  }
  // Surprise audit every ~17 virtual days once the learner has real work.
  if (state.completedTasks >= 8 && state.virtualDay % 17 === 0) {
    const area = AUDIT_AREAS[Math.floor(state.virtualDay / 17) % AUDIT_AREAS.length];
    return {
      id: `audit-${area.id}-d${state.virtualDay}`,
      kind: "surprise-audit",
      title: area.title,
      brief: area.brief,
      checklist: area.checklist,
      dueInVirtualDays: 2,
      consequence: { ar: "ملاحظة تدقيق غير معالجة تبقى في سجل أدائك حتى تُغلق بمستندات.", en: "An unaddressed audit finding stays on your performance record until closed with evidence." },
      feedbackIfDone: { ar: "أغلقت ملاحظة التدقيق بمستندات — نقطة قوة في تقييم الأداء.", en: "Audit finding closed with evidence — a strength in your performance review." },
      feedbackIfMissed: { ar: "تصعيد لمديرك وخطة تصحيح بموعد نهائي جديد.", en: "Escalated to your manager with a corrective plan and a new deadline." },
    };
  }
  return {
    id: `rush-d${state.virtualDay}`,
    kind: "deadline-rush",
    title: { ar: "ضغط مواعيد: أولويات اليوم", en: "Deadline pressure: today's priorities" },
    brief: {
      ar: `عندك ${state.openTasks} مهمة مفتوحة و${clock.daysToClose} يوم على نافذة الإقفال. رتّب حسب الأثر المالي لا حسب السهولة.`,
      en: `You have ${state.openTasks} open task(s) and ${clock.daysToClose} day(s) to the close window. Prioritise by financial impact, not ease.`,
    },
    checklist: [
      { ar: "أنهِ مهمة واحدة مؤثرة مالياً اليوم", en: "Finish one financially material task today" },
      { ar: "وثّق أي مهمة مؤجلة بسبب واضح لمديرك", en: "Document any deferred task with a clear reason for your manager" },
      { ar: "راجع قيداً واحداً قديماً وتأكد من مستنده", en: "Review one old journal and verify its source document" },
    ],
    dueInVirtualDays: 1,
    consequence: { ar: "تراكم المهام يتحول لضغط إقفال مضاعف نهاية الشهر.", en: "Backlog turns into double close pressure at month-end." },
    feedbackIfDone: { ar: "يوم منضبط — مديرك يلاحظ إدارة الأولويات.", en: "A disciplined day — your manager notices the prioritisation." },
    feedbackIfMissed: { ar: "تذكير مدير واجتماع قصير لإعادة الترتيب.", en: "Manager reminder and a short re-planning meeting." },
  };
}

export function pressureFeedback(task: PressureTask, completedChecklist: number): { score: number; message: Bilingual } {
  const total = Math.max(1, task.checklist.length);
  const done = Math.min(total, Math.max(0, completedChecklist));
  const score = Math.round((done / total) * 100);
  return { score, message: score >= 80 ? task.feedbackIfDone : score >= 40 ? { ar: "تقدم جزئي — أكمل البنود الباقية قبل الموعد النهائي.", en: "Partial progress — finish the remaining items before the deadline." } : task.feedbackIfMissed };
}
