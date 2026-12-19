/**
 * Meetings + colleague memory + manager follow-up (deterministic core).
 *
 * Pure functions only — no paid AI call, no I/O. A meeting is a fixed agenda
 * template spoken by the declared fictional colleagues; the learner picks a
 * decision per agenda item and confirms action items. Minutes, colleague
 * memory (tasks, decisions and the learner's risky/error decisions they
 * remember) and the manager's follow-up are all
 * derived deterministically from those choices and from previously stored
 * meeting records, so colleagues genuinely recall earlier commitments.
 *
 * Persistence lives in meeting-memory.functions.ts and reuses the existing
 * mini_challenge_attempts table — no new schema / live DDL.
 */
import type { Bilingual } from "@/data/country-pack-meta";
import { VIRTUAL_COLLEAGUES } from "@/data/virtual-colleagues";

export type MeetingKind = "standup" | "weekly" | "month-end" | "audit-review";
export type DecisionQuality = "good" | "ok" | "risky";

export type DecisionOption = {
  id: string;
  label: Bilingual;
  quality: DecisionQuality;
  consequence: Bilingual;
};

export type AgendaItem = {
  id: string;
  speakerId: string; // VIRTUAL_COLLEAGUES id
  topic: Bilingual;
  statement: Bilingual;
  options: DecisionOption[];
  /** Action item proposed when this item is discussed. ownerId: "self" or a colleague id. */
  action: { title: Bilingual; ownerId: string; dueDays: number };
};

export type MeetingTemplate = {
  kind: MeetingKind;
  title: Bilingual;
  durationMin: number;
  agenda: AgendaItem[];
};

const opt = (
  id: string,
  ar: string,
  en: string,
  quality: DecisionQuality,
  cAr: string,
  cEn: string,
): DecisionOption => ({
  id,
  label: { ar, en },
  quality,
  consequence: { ar: cAr, en: cEn },
});

export const MEETING_TEMPLATES: MeetingTemplate[] = [
  {
    kind: "standup",
    title: { ar: "اجتماع صباحي سريع", en: "Morning stand-up" },
    durationMin: 15,
    agenda: [
      {
        id: "standup-priorities",
        speakerId: "senior-accountant",
        topic: { ar: "أولويات اليوم", en: "Today's priorities" },
        statement: {
          ar: "عندنا قيود أمس غير مرحّلة وفواتير تنتظر المراجعة. من أين نبدأ؟",
          en: "Yesterday's journals are unposted and invoices await review. Where do we start?",
        },
        options: [
          opt("post-first", "نرحّل القيود أولاً ثم نراجع الفواتير", "Post journals first, then review invoices", "good", "ترتيب سليم: الأرصدة محدثة قبل أي مراجعة.", "Sound order: balances are current before any review."),
          opt("invoices-first", "نراجع الفواتير أولاً", "Review invoices first", "ok", "مقبول، لكن الأرصدة تبقى قديمة أثناء المراجعة.", "Acceptable, but balances stay stale during review."),
          opt("defer", "نؤجل الاثنين لآخر اليوم", "Defer both to end of day", "risky", "خطر تراكم: الإقفال سيضغط أكثر غداً.", "Backlog risk: tomorrow's close gets tighter."),
        ],
        action: { title: { ar: "ترحيل قيود الأمس ومراجعة الفواتير المعلقة", en: "Post yesterday's journals and clear pending invoices" }, ownerId: "self", dueDays: 1 },
      },
      {
        id: "standup-cash",
        speakerId: "treasurer",
        topic: { ar: "السيولة والمدفوعات", en: "Cash and payments" },
        statement: {
          ar: "مدفوعات موردين تستحق غداً والرصيد ضيق. هل نجدول أم نؤجل؟",
          en: "Supplier payments fall due tomorrow and cash is tight. Schedule or defer?",
        },
        options: [
          opt("schedule-critical", "نجدول الحرجة ونؤجل غير العاجلة باتفاق", "Schedule critical ones, agree deferral for the rest", "good", "حماية للعلاقة مع الموردين دون كسر السيولة.", "Protects supplier relations without breaking liquidity."),
          opt("pay-all", "ندفع الكل اليوم", "Pay everything today", "risky", "قد يهبط الرصيد تحت الحد الآمن.", "Balance may drop below the safe floor."),
          opt("defer-all", "نؤجل الكل أسبوعاً", "Defer everything a week", "ok", "يريح السيولة لكنه يضر بثقة الموردين.", "Eases cash but hurts supplier trust."),
        ],
        action: { title: { ar: "جدولة مدفوعات الموردين الحرجة وإشعار الباقين", en: "Schedule critical supplier payments and notify the rest" }, ownerId: "treasurer", dueDays: 2 },
      },
      {
        id: "standup-blocker",
        speakerId: "sales-lead",
        topic: { ar: "عائق من المبيعات", en: "Sales blocker" },
        statement: {
          ar: "عميل كبير يطلب خصماً استثنائياً قبل إصدار الفاتورة. أوافق بسرعة؟",
          en: "A key customer wants an exceptional discount before invoicing. Approve quickly?",
        },
        options: [
          opt("policy-check", "نتحقق من سياسة الخصم وحدود الاعتماد أولاً", "Check discount policy and approval limits first", "good", "التزام بالسياسة قبل أي التزام للعميل.", "Policy discipline before any customer commitment."),
          opt("approve-now", "نوافق فوراً حفاظاً على العميل", "Approve now to keep the customer", "risky", "خصم بلا اعتماد قد يُرفض عند التدقيق.", "Unapproved discount may fail audit."),
          opt("refuse", "نرفض دون شرح", "Refuse without explanation", "ok", "يحمي الهامش لكنه يخسر فرصة تفاوض.", "Protects margin but loses negotiation room."),
        ],
        action: { title: { ar: "مراجعة طلب الخصم مقابل السياسة والرد على العميل", en: "Review the discount request against policy and reply to the customer" }, ownerId: "self", dueDays: 2 },
      },
    ],
  },
  {
    kind: "weekly",
    title: { ar: "اجتماع أسبوعي للفريق المالي", en: "Weekly finance team meeting" },
    durationMin: 30,
    agenda: [
      {
        id: "weekly-ageing",
        speakerId: "senior-accountant",
        topic: { ar: "أعمار الذمم المدينة", en: "Receivables ageing" },
        statement: {
          ar: "ذمم فوق 60 يوماً ارتفعت. هل نشدد التحصيل أم نراجع شروط الائتمان؟",
          en: "Receivables over 60 days rose. Tighten collection or review credit terms?",
        },
        options: [
          opt("both", "الاثنان: تحصيل فوري ومراجعة شروط للجدد", "Both: chase now, review terms for new customers", "good", "يعالج المخزون القديم ويمنع تكراره.", "Fixes the old stock and prevents recurrence."),
          opt("chase-only", "تحصيل فقط", "Collection only", "ok", "يخفف المشكلة دون منع سببها.", "Eases the problem without stopping its cause."),
          opt("wait", "ننتظر نهاية الربع", "Wait until quarter-end", "risky", "الذمم القديمة تتحول لمشكوك فيها.", "Old receivables turn doubtful."),
        ],
        action: { title: { ar: "إرسال مطالبات الذمم فوق 60 يوماً وتقرير أسبوعي", en: "Send 60+ day receivable chasers with a weekly report" }, ownerId: "self", dueDays: 3 },
      },
      {
        id: "weekly-vat",
        speakerId: "auditor",
        topic: { ar: "جاهزية إقرار ضريبة القيمة المضافة", en: "VAT return readiness" },
        statement: {
          ar: "موعد الإقرار يقترب. هل طابقنا ضريبة المدخلات والمخرجات؟",
          en: "The VAT filing date approaches. Have we reconciled input vs output tax?",
        },
        options: [
          opt("reconcile-now", "نطابق الآن ونجهز الفواتير الداعمة", "Reconcile now and prepare supporting invoices", "good", "إقرار دقيق بلا مفاجآت أخيرة.", "Accurate return with no last-minute surprises."),
          opt("reconcile-later", "نطابق قبل الموعد بيوم", "Reconcile the day before deadline", "risky", "أي فرق سيكون بلا وقت للتصحيح.", "Any difference leaves no time to fix."),
          opt("estimate", "نقدّر ونعدّل لاحقاً", "Estimate and adjust later", "risky", "تقدير في إقرار رسمي مخاطرة غرامات.", "Estimating a formal return risks penalties."),
        ],
        action: { title: { ar: "مطابقة ضريبة المدخلات والمخرجات وتجهيز ملف الإقرار", en: "Reconcile input/output VAT and prepare the filing pack" }, ownerId: "self", dueDays: 4 },
      },
      {
        id: "weekly-forecast",
        speakerId: "treasurer",
        topic: { ar: "توقع التدفق النقدي", en: "Cash-flow forecast" },
        statement: {
          ar: "توقع الأسبوعين القادمين يظهر فجوة. ما خطتنا؟",
          en: "The two-week forecast shows a gap. What is our plan?",
        },
        options: [
          opt("accelerate-collect", "نسرّع تحصيل عميلين ونعيد جدولة دفعة", "Accelerate two collections and reschedule one payment", "good", "يسد الفجوة من الطرفين دون اقتراض.", "Closes the gap from both sides without borrowing."),
          opt("borrow", "نسحب من التسهيل البنكي فوراً", "Draw the bank facility immediately", "ok", "حل سريع لكنه يكلف فائدة.", "Fast fix, but costs interest."),
          opt("ignore", "نتجاهل التوقع، قد يتحسن", "Ignore the forecast, it may improve", "risky", "الفجوات لا تختفي بالتجاهل.", "Gaps do not vanish by ignoring them."),
        ],
        action: { title: { ar: "تحديث توقع التدفق النقدي لأسبوعين ومتابعة التحصيل", en: "Update the two-week cash forecast and chase collections" }, ownerId: "treasurer", dueDays: 5 },
      },
    ],
  },
  {
    kind: "month-end",
    title: { ar: "اجتماع إقفال نهاية الشهر", en: "Month-end close meeting" },
    durationMin: 45,
    agenda: [
      {
        id: "close-checklist",
        speakerId: "senior-accountant",
        topic: { ar: "قائمة إقفال الشهر", en: "Close checklist" },
        statement: {
          ar: "تبقى تسويات بنكية واستحقاقات. هل نلتزم بموعد الإقفال؟",
          en: "Bank reconciliations and accruals remain. Do we hold the close date?",
        },
        options: [
          opt("hold-date", "نلتزم بالموعد ونوزع التسويات اليوم", "Hold the date and split reconciliations today", "good", "إقفال منضبط يبني ثقة الإدارة.", "A disciplined close builds management trust."),
          opt("slip-week", "نؤجل الإقفال أسبوعاً", "Slip the close by a week", "ok", "أدق ربما، لكن التقارير تتأخر.", "Maybe more accurate, but reporting slips."),
          opt("skip-accruals", "نتخطى الاستحقاقات هذه المرة", "Skip accruals this time", "risky", "أرباح الشهر ستكون مضللة.", "Monthly profit will be misstated."),
        ],
        action: { title: { ar: "إتمام التسويات البنكية وقيود الاستحقاق قبل الإقفال", en: "Complete bank reconciliations and accrual journals before close" }, ownerId: "self", dueDays: 3 },
      },
      {
        id: "close-inventory",
        speakerId: "auditor",
        topic: { ar: "فروق الجرد", en: "Inventory variances" },
        statement: {
          ar: "جرد المخزون أظهر فروقاً. نرحّلها مباشرة أم نحقق أولاً؟",
          en: "Stocktake shows variances. Post them directly or investigate first?",
        },
        options: [
          opt("investigate", "نحقق في الفروق الكبيرة قبل الترحيل", "Investigate large variances before posting", "good", "يحمي من إخفاء خطأ أو فقد.", "Protects against hiding error or loss."),
          opt("post-all", "نرحّل كل الفروق فوراً", "Post all variances immediately", "risky", "قد نرحّل خطأ عدّ كخسارة حقيقية.", "May post a counting error as a real loss."),
          opt("ignore-small", "نتجاهل الفروق كلها", "Ignore all variances", "risky", "المخزون الدفتري يبتعد عن الواقع.", "Book inventory drifts from reality."),
        ],
        action: { title: { ar: "التحقيق في فروق الجرد الكبيرة وتوثيق النتيجة", en: "Investigate large stocktake variances and document findings" }, ownerId: "auditor", dueDays: 4 },
      },
      {
        id: "close-reporting",
        speakerId: "treasurer",
        topic: { ar: "تقرير الإدارة", en: "Management reporting" },
        statement: {
          ar: "الإدارة تطلب شرحاً لانحراف المصروفات. كيف نقدمه؟",
          en: "Management wants an expense variance explanation. How do we present it?",
        },
        options: [
          opt("bridge", "جسر انحراف: سعر وحجم وتوقيت بأرقام", "Variance bridge: price, volume, timing with numbers", "good", "شرح قابل للتحقق لا انطباعات.", "Verifiable explanation, not impressions."),
          opt("narrative", "سرد عام دون أرقام تفصيلية", "General narrative without detail", "ok", "سريع لكنه يولّد أسئلة أكثر.", "Fast, but invites more questions."),
          opt("blame", "نلقي اللوم على المبيعات", "Blame sales", "risky", "يضر بالثقة ولا يشرح شيئاً.", "Hurts trust and explains nothing."),
        ],
        action: { title: { ar: "إعداد جسر انحراف المصروفات لتقرير الإدارة", en: "Prepare the expense variance bridge for management" }, ownerId: "self", dueDays: 2 },
      },
    ],
  },
  {
    kind: "audit-review",
    title: { ar: "اجتماع مراجعة التدقيق", en: "Audit review meeting" },
    durationMin: 40,
    agenda: [
      {
        id: "audit-evidence",
        speakerId: "auditor",
        topic: { ar: "أدلة القيود الكبيرة", en: "Evidence for large journals" },
        statement: {
          ar: "أحتاج دليلاً على أكبر ثلاثة قيود هذا الشهر قبل اعتمادها.",
          en: "I need evidence for this month's three largest journals before sign-off.",
        },
        options: [
          opt("pack", "نجهز ملف أدلة مرتباً لكل قيد", "Prepare an ordered evidence pack per journal", "good", "اعتماد سريع وثقة بالرقابة.", "Fast sign-off and control confidence."),
          opt("partial", "نرسل ما توفر الآن ونكمل لاحقاً", "Send what exists now, complete later", "ok", "يبدأ المراجعة لكنه يطيلها.", "Starts the review but prolongs it."),
          opt("verbal", "نشرح شفهياً دون مستندات", "Explain verbally without documents", "risky", "التدقيق لا يعتمد على الذاكرة.", "Audit does not rely on memory."),
        ],
        action: { title: { ar: "تجميع أدلة أكبر ثلاثة قيود وتسليمها للمدقق", en: "Compile evidence for the three largest journals for the auditor" }, ownerId: "self", dueDays: 3 },
      },
      {
        id: "audit-controls",
        speakerId: "senior-accountant",
        topic: { ar: "فصل المهام", en: "Segregation of duties" },
        statement: {
          ar: "نفس الشخص يجهز الدفعات ويعتمدها عند غيابي. كيف نعالجها؟",
          en: "The same person prepares and approves payments when I am away. How do we fix it?",
        },
        options: [
          opt("delegate-approve", "نفصل: تجهيز عندك واعتماد عند بديل مسمى", "Split: you prepare, a named deputy approves", "good", "رقابة حقيقية حتى في الغياب.", "Real control even during absence."),
          opt("review-after", "نراجع بعد الدفع أسبوعياً", "Review after payment weekly", "ok", "يكشف الخطأ بعد وقوعه.", "Detects errors after they happen."),
          opt("trust", "نثق بالشخص، لا حاجة لتغيير", "Trust the person, no change needed", "risky", "الثقة ليست ضابط رقابة.", "Trust is not a control."),
        ],
        action: { title: { ar: "توثيق فصل تجهيز واعتماد المدفوعات وتسمية بديل", en: "Document payment prepare/approve split and name a deputy" }, ownerId: "senior-accountant", dueDays: 5 },
      },
      {
        id: "audit-findings",
        speakerId: "sales-lead",
        topic: { ar: "ملاحظات على الفواتير", en: "Invoice findings" },
        statement: {
          ar: "التدقيق وجد فواتير بلا أوامر شراء. هل نوقف الإصدار؟",
          en: "Audit found invoices without purchase orders. Stop issuing?",
        },
        options: [
          opt("fix-process", "نكمل الإصدار مع إلزام أمر الشراء من اليوم", "Keep issuing but mandate POs from today", "good", "يصلح العملية دون شل المبيعات.", "Fixes the process without halting sales."),
          opt("stop-all", "نوقف كل الفواتير أسبوعاً", "Stop all invoicing for a week", "ok", "نظيف رقابياً ومكلف تجارياً.", "Clean for control, costly commercially."),
          opt("ignore", "نتجاهل الملاحظة", "Ignore the finding", "risky", "تتكرر الملاحظة أشد في التدقيق القادم.", "The finding returns stronger next audit."),
        ],
        action: { title: { ar: "إلزام أمر شراء لكل فاتورة ومراجعة الفواتير الناقصة", en: "Mandate a PO per invoice and review incomplete invoices" }, ownerId: "sales-lead", dueDays: 4 },
      },
    ],
  },
];

export function getMeetingTemplate(kind: string): MeetingTemplate | null {
  return MEETING_TEMPLATES.find((t) => t.kind === kind) ?? null;
}

export function colleagueName(id: string): Bilingual {
  if (id === "self") return { ar: "أنت", en: "You" };
  if (id === "ai-manager") return { ar: "مديرك", en: "Your manager" };
  return VIRTUAL_COLLEAGUES.find((c) => c.id === id)?.name ?? { ar: id, en: id };
}

/* ---------------- Stored records & colleague memory ---------------- */

export type StoredActionItem = {
  actionId: string;
  title: Bilingual;
  ownerId: string;
  dueAt: string; // ISO
};

export type StoredMeeting = {
  instanceId: string;
  kind: MeetingKind;
  heldAt: string; // ISO
  decisions: { itemId: string; optionId: string; quality: DecisionQuality }[];
  actionItems: StoredActionItem[];
  score: number;
};

export type ActionStatus = "open" | "done" | "overdue";

export type MemoryEntry = {
  id: string;
  colleagueId: string;
  kind: "task" | "decision" | "error";
  text: Bilingual;
  status: ActionStatus;
  dueAt: string | null;
  at: string; // ISO when remembered
  meetingInstanceId: string;
};

export type MeetingMemoryState = {
  meetings: StoredMeeting[];
  /** actionId -> done timestamp (latest completion event wins) */
  completedActions: Record<string, string>;
  memory: MemoryEntry[];
  openActions: (StoredActionItem & { status: ActionStatus; meetingInstanceId: string })[];
};

const QUALITY_POINTS: Record<DecisionQuality, number> = { good: 100, ok: 60, risky: 25 };

export function scoreDecisions(
  template: MeetingTemplate,
  decisions: { itemId: string; optionId: string }[],
): { score: number; resolved: StoredMeeting["decisions"] } {
  const resolved: StoredMeeting["decisions"] = [];
  for (const item of template.agenda) {
    const picked = decisions.find((d) => d.itemId === item.id);
    const option = item.options.find((o) => o.id === picked?.optionId);
    if (option) resolved.push({ itemId: item.id, optionId: option.id, quality: option.quality });
  }
  if (!resolved.length) return { score: 0, resolved };
  const avg = resolved.reduce((s, d) => s + QUALITY_POINTS[d.quality], 0) / resolved.length;
  const completeness = resolved.length / template.agenda.length;
  return { score: Math.round(avg * completeness), resolved };
}

/**
 * Build the minutes + action items for a held meeting. Action items come from
 * the agenda items the learner confirmed; every risky decision additionally
 * creates a manager-review action so follow-up is never silently dropped.
 */
export function buildMinutes(input: {
  instanceId: string;
  kind: MeetingKind;
  heldAt: string;
  decisions: { itemId: string; optionId: string }[];
  confirmedItemIds: string[];
}): { meeting: StoredMeeting; minutes: Bilingual[] } | null {
  const template = getMeetingTemplate(input.kind);
  if (!template) return null;
  const { score, resolved } = scoreDecisions(template, input.decisions);
  if (resolved.length !== template.agenda.length) return null;

  const held = new Date(input.heldAt).getTime();
  const actionItems: StoredActionItem[] = [];
  template.agenda.forEach((item, i) => {
    if (input.confirmedItemIds.includes(item.id)) {
      actionItems.push({
        actionId: `${input.instanceId}:${i}`,
        title: item.action.title,
        ownerId: item.action.ownerId,
        dueAt: new Date(held + item.action.dueDays * 86400000).toISOString(),
      });
    }
  });
  resolved.forEach((d, i) => {
    if (d.quality === "risky") {
      const item = template.agenda.find((a) => a.id === d.itemId);
      actionItems.push({
        actionId: `${input.instanceId}:review-${i}`,
        title: {
          ar: `مراجعة مدير لقرار محفوف بالمخاطر: ${item?.topic.ar ?? d.itemId}`,
          en: `Manager review of risky decision: ${item?.topic.en ?? d.itemId}`,
        },
        ownerId: "ai-manager",
        dueAt: new Date(held + 2 * 86400000).toISOString(),
      });
    }
  });

  const minutes: Bilingual[] = template.agenda.map((item) => {
    const d = resolved.find((r) => r.itemId === item.id)!;
    const option = item.options.find((o) => o.id === d.optionId)!;
    return {
      ar: `${item.topic.ar}: قررنا «${option.label.ar}». ${option.consequence.ar}`,
      en: `${item.topic.en}: decided "${option.label.en}". ${option.consequence.en}`,
    };
  });

  return {
    meeting: {
      instanceId: input.instanceId,
      kind: input.kind,
      heldAt: input.heldAt,
      decisions: resolved,
      actionItems,
      score,
    },
    minutes,
  };
}

/** Fold stored meetings + completion events into colleague memory. */
export function foldMeetingMemory(
  meetings: StoredMeeting[],
  completedActions: Record<string, string>,
  nowIso: string,
): MeetingMemoryState {
  const now = new Date(nowIso).getTime();
  // Latest record per instance wins (idempotent re-submit).
  const byInstance = new Map<string, StoredMeeting>();
  for (const m of [...meetings].sort((a, b) => a.heldAt.localeCompare(b.heldAt))) {
    byInstance.set(m.instanceId, m);
  }
  const unique = [...byInstance.values()].sort((a, b) => b.heldAt.localeCompare(a.heldAt));

  const memory: MemoryEntry[] = [];
  const openActions: MeetingMemoryState["openActions"] = [];
  for (const m of unique) {
    const template = getMeetingTemplate(m.kind);
    for (const d of m.decisions) {
      const item = template?.agenda.find((a) => a.id === d.itemId);
      const option = item?.options.find((o) => o.id === d.optionId);
      if (!item || !option) continue;
      memory.push({
        id: `${m.instanceId}:decision:${d.itemId}`,
        colleagueId: item.speakerId,
        kind: "decision",
        text: {
          ar: `اتفقنا في «${item.topic.ar}» على: ${option.label.ar}`,
          en: `We agreed on "${item.topic.en}": ${option.label.en}`,
        },
        status: "done",
        dueAt: null,
        at: m.heldAt,
        meetingInstanceId: m.instanceId,
      });
      if (d.quality === "risky") {
        memory.push({
          id: `${m.instanceId}:error:${d.itemId}`,
          colleagueId: item.speakerId,
          kind: "error",
          text: {
            ar: `في «${item.topic.ar}» اخترت سابقاً: ${option.label.ar}. ${option.consequence.ar}`,
            en: `On "${item.topic.en}" you previously chose: ${option.label.en}. ${option.consequence.en}`,
          },
          status: "open",
          dueAt: null,
          at: m.heldAt,
          meetingInstanceId: m.instanceId,
        });
      }
    }
    for (const a of m.actionItems) {
      const done = Boolean(completedActions[a.actionId]);
      const status: ActionStatus = done ? "done" : new Date(a.dueAt).getTime() < now ? "overdue" : "open";
      memory.push({
        id: a.actionId,
        colleagueId: a.ownerId,
        kind: "task",
        text: a.title,
        status,
        dueAt: a.dueAt,
        at: m.heldAt,
        meetingInstanceId: m.instanceId,
      });
      if (status !== "done") openActions.push({ ...a, status, meetingInstanceId: m.instanceId });
    }
  }
  memory.sort((a, b) => b.at.localeCompare(a.at));
  openActions.sort((a, b) => a.dueAt.localeCompare(b.dueAt));
  return { meetings: unique, completedActions, memory, openActions };
}

/** What a colleague remembers most recently — used to open their next agenda item. */
export function colleagueRecall(colleagueId: string, state: MeetingMemoryState): Bilingual | null {
  const mine = state.memory.filter((e) => e.colleagueId === colleagueId);
  const overdue = mine.find((e) => e.kind === "task" && e.status === "overdue");
  if (overdue) {
    return {
      ar: `قبل أن نبدأ: ما زال «${overdue.text.ar}» متأخراً عن موعده.`,
      en: `Before we start: "${overdue.text.en}" is still overdue.`,
    };
  }
  const open = mine.find((e) => e.kind === "task" && e.status === "open");
  if (open) {
    return {
      ar: `أتابع معك بندنا المفتوح: «${open.text.ar}».`,
      en: `Following up our open item: "${open.text.en}".`,
    };
  }
  const errors = mine.filter((e) => e.kind === "error");
  if (errors.length >= 2) {
    return {
      ar: `لاحظت نمطاً: ${errors.length} قرارات محفوفة بالمخاطر في اجتماعاتنا. آخرها: ${errors[0].text.ar} لنراجعها معاً قبل قرار جديد.`,
      en: `I notice a pattern: ${errors.length} risky decisions in our meetings. Latest: ${errors[0].text.en} Let us review before a new decision.`,
    };
  }
  if (errors.length === 1) {
    return {
      ar: `أتذكر من اجتماعنا السابق: ${errors[0].text.ar} دعنا لا نكررها.`,
      en: `I remember from our last meeting: ${errors[0].text.en} Let us not repeat it.`,
    };
  }
  const decision = mine.find((e) => e.kind === "decision");
  if (decision) return decision.text;
  return null;
}

/* ---------------- Manager follow-up ---------------- */

export type ManagerFollowUp = {
  level: "clear" | "watch" | "escalate";
  message: Bilingual;
  overdue: MeetingMemoryState["openActions"];
  dueSoon: MeetingMemoryState["openActions"];
  doneCount: number;
  suggestedKind: MeetingKind;
};

export function buildManagerFollowUp(state: MeetingMemoryState, nowIso: string): ManagerFollowUp {
  const now = new Date(nowIso).getTime();
  const overdue = state.openActions.filter((a) => a.status === "overdue");
  const dueSoon = state.openActions.filter(
    (a) => a.status === "open" && new Date(a.dueAt).getTime() - now <= 2 * 86400000,
  );
  const doneCount = state.memory.filter((e) => e.kind === "task" && e.status === "done").length;

  if (overdue.length >= 2) {
    return {
      level: "escalate",
      overdue, dueSoon, doneCount, suggestedKind: "standup",
      message: {
        ar: `عندك ${overdue.length} بنود متأخرة من اجتماعات سابقة، أولها «${overdue[0].title.ar}». نعقد اجتماعاً صباحياً اليوم ونغلقها قبل أي عمل جديد.`,
        en: `You have ${overdue.length} overdue items from past meetings, starting with "${overdue[0].title.en}". We hold a stand-up today and close them before new work.`,
      },
    };
  }
  if (overdue.length === 1) {
    return {
      level: "watch",
      overdue, dueSoon, doneCount, suggestedKind: "standup",
      message: {
        ar: `بند واحد متأخر: «${overdue[0].title.ar}» (المسؤول: ${colleagueName(overdue[0].ownerId).ar}). أغلقه اليوم أو أعد جدولته في اجتماع.`,
        en: `One overdue item: "${overdue[0].title.en}" (owner: ${colleagueName(overdue[0].ownerId).en}). Close it today or reschedule it in a meeting.`,
      },
    };
  }
  if (dueSoon.length) {
    return {
      level: "watch",
      overdue, dueSoon, doneCount, suggestedKind: "weekly",
      message: {
        ar: `${dueSoon.length} بند يستحق خلال يومين، أولها «${dueSoon[0].title.ar}». راجعه قبل موعده.`,
        en: `${dueSoon.length} item(s) due within two days, starting with "${dueSoon[0].title.en}". Review before the deadline.`,
      },
    };
  }
  if (!state.meetings.length) {
    return {
      level: "clear",
      overdue, dueSoon, doneCount, suggestedKind: "standup",
      message: {
        ar: "لم نعقد اجتماعاً بعد. ابدأ باجتماع صباحي قصير: سأوزع بنود عمل ويتذكرها زملاؤك ويتابعونها معك.",
        en: "We have not met yet. Start with a short stand-up: I will assign action items your colleagues remember and follow up.",
      },
    };
  }
  return {
    level: "clear",
    overdue, dueSoon, doneCount, suggestedKind: "weekly",
    message: {
      ar: `كل بنود الاجتماعات مغلقة أو في موعدها (${doneCount} منجزة). أحسنت — الاجتماع الأسبوعي التالي يبقي الإيقاع.`,
      en: `All meeting items are closed or on schedule (${doneCount} done). Well done — the next weekly meeting keeps the rhythm.`,
    },
  };
}
