/**
 * Manager morning brief. Deterministic: built only from the learner's own
 * progress and the virtual clock, with no AI call.
 */
import type { Bi } from "@/data/country-packs";
import type { ColleagueKey } from "@/data/virtual-colleagues";
import type { LearnerStep } from "@/lib/learning-rules";
import { deadlineUrgency, type VirtualClock, type Urgency } from "@/lib/pressure";

export type BriefInput = {
  step: LearnerStep;
  taskTitle: string | null;
  tasksDone: number;
  lessonsPassed: number;
  certificates: number;
  clock: VirtualClock;
  auditOpen: boolean;
};

export type ManagerBrief = { greeting: Bi; priority: Bi; points: Bi[]; askColleague: ColleagueKey; urgency: Urgency };

export const VIRTUAL_MANAGER: { name: Bi; role: Bi } = {
  name: { ar: "أ. سامي الخطيب", en: "Mr. Sami Al-Khatib" },
  role: { ar: "المدير المالي الافتراضي (شخصية خيالية)", en: "Virtual finance manager (fictional character)" },
};

export function buildManagerBrief(input: BriefInput): ManagerBrief {
  const { clock } = input;
  const urgency = input.auditOpen ? "urgent" : clock.closeOpen ? deadlineUrgency(clock.daysToMonthEnd) : "calm";
  const greeting: Bi = {
    ar: `صباح الخير. اليوم ${clock.day} من 30 في الشهر الافتراضي.`,
    en: `Good morning. It is day ${clock.day} of 30 in the virtual month.`,
  };

  let priority: Bi;
  let askColleague: ColleagueKey = "senior_accountant";
  if (input.auditOpen) {
    priority = { ar: "أولوية اليوم: الرد على طلبات التدقيق المفاجئ قبل انتهاء مهلتها.", en: "Today's priority: answer the surprise-audit requests before their deadline." };
    askColleague = "auditor";
  } else if (input.step === "onboarding") {
    priority = { ar: "أولوية اليوم: اختر وظيفتك المستهدفة وأكمل الإعداد لأحدد لك مهامك.", en: "Today's priority: choose your target job and finish onboarding so I can set your tasks." };
  } else if (input.step === "assessment") {
    priority = { ar: "أولوية اليوم: أكمل تقييم المهارات لأعرف من أين نبدأ.", en: "Today's priority: complete the skills assessment so I know where we start." };
  } else if (input.step === "task" && input.taskTitle) {
    priority = { ar: `أولوية اليوم: أنهِ المهمة المفتوحة «${input.taskTitle}».`, en: `Today's priority: finish the open task “${input.taskTitle}”.` };
  } else if (clock.closeOpen) {
    priority = { ar: `أولوية اليوم: إقفال الشهر. بقي ${clock.daysToMonthEnd} يومًا افتراضيًا.`, en: `Today's priority: the month-end close. ${clock.daysToMonthEnd} virtual day(s) remain.` };
  } else if (input.step === "plan") {
    priority = { ar: "أولوية اليوم: اختر عرض عمل افتراضيًا لنبني خطة تدريبك.", en: "Today's priority: choose a virtual job offer so we can build your training plan." };
  } else if (input.step === "practice") {
    priority = { ar: "أولوية اليوم: أنجز تمرينًا عمليًا واحدًا ودرسًا واحدًا.", en: "Today's priority: complete one practical drill and one lesson." };
  } else {
    priority = { ar: "أولوية اليوم: راجع سجل خبرتك وحدّد المهارة التالية التي تريد إثباتها.", en: "Today's priority: review your experience record and pick the next skill to prove." };
  }

  const points: Bi[] = [];
  points.push(input.tasksDone > 0
    ? { ar: `أنجزت حتى الآن ${input.tasksDone} من مهام العمل.`, en: `You have completed ${input.tasksDone} work task(s) so far.` }
    : { ar: "لم تُنجز أي مهمة عمل بعد؛ المهمة الأولى هي الأهم.", en: "No work task is completed yet; the first one matters most." });
  points.push(input.lessonsPassed > 0
    ? { ar: `اجتزت ${input.lessonsPassed} من الدروس.`, en: `You have passed ${input.lessonsPassed} lesson(s).` }
    : { ar: "لم تجتز أي درس بعد.", en: "No lesson is passed yet." });
  if (input.certificates > 0) points.push({ ar: `لديك ${input.certificates} من الشهادات الموثّقة على المنصة.`, en: `You hold ${input.certificates} certificate(s) verifiable on the platform.` });
  if (clock.closeOpen && !input.auditOpen) {
    points.push({ ar: "نافذة إقفال الشهر مفتوحة: راجع قائمة البنود الستة.", en: "The month-end close window is open: work through the six-item checklist." });
    if (priority.en.includes("close")) askColleague = "senior_accountant";
  }
  if (!input.auditOpen && input.step === "task" && /invoice|فاتور|collect|تحصيل/i.test(input.taskTitle ?? "")) askColleague = "sales";
  if (!input.auditOpen && input.step === "task" && /payment|bank|دفع|بنك|سداد/i.test(input.taskTitle ?? "")) askColleague = "treasury";

  return { greeting, priority, points, askColleague, urgency };
}
