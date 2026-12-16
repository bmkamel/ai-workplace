/**
 * Retention loop + progress value report (pure, deterministic, no paid AI).
 * Why a learner returns here instead of a generic chatbot: a living virtual
 * job — manager/colleagues who remember open items, pressure events, country
 * + program personalisation, an evidence certificate that only grows with
 * graded work, and anti-churn milestones. Honest ROI: money value is shown
 * ONLY from an explicit learner-supplied hourly value; otherwise null.
 */
import type { Bilingual } from "@/data/microsoft-suite";
import type { PracticeEvidenceSummary } from "@/lib/practice-evidence";

export type RetentionInput = {
  evidence: PracticeEvidenceSummary;
  /** ISO date of last graded attempt, or null */
  lastActiveAt: string | null;
  now: Date;
  country: string; program: string;
  openActionItems?: number; overdueActionItems?: number;
  /** learner-supplied value of one practice hour; omit = no money claim */
  hourlyValue?: number | null; currency?: string;
  subscriptionMonthly?: number | null;
};
export const MILESTONES: { id: string; target: number; label: Bilingual }[] = [
  { id: "first-evidence", target: 1, label: { ar: "أول دليل مقيّم في شهادتك", en: "First graded evidence on your certificate" } },
  { id: "five-passed", target: 5, label: { ar: "5 مهام ناجحة", en: "5 passed tasks" } },
  { id: "suite-starter", target: 8, label: { ar: "مهمة ناجحة في كل تطبيق Microsoft", en: "One passed task in every Microsoft app" } },
  { id: "fifteen-passed", target: 15, label: { ar: "15 مهمة ناجحة — جاهز لمراجعة صاحب عمل", en: "15 passed tasks — employer-review ready" } },
  { id: "twentyfour-passed", target: 24, label: { ar: "إكمال حزمة Microsoft كاملة (24)", en: "Full Microsoft suite complete (24)" } },
];
export function buildRetentionLoop(input: RetentionInput) {
  const passed = input.evidence.itemsPassed;
  const attempts = input.evidence.totalAttempts;
  const daysInactive = input.lastActiveAt
    ? Math.max(0, Math.floor((input.now.getTime() - new Date(input.lastActiveAt).getTime()) / 86400000))
    : null;
  const churnRisk: "new" | "active" | "cooling" | "at-risk" =
    daysInactive === null ? "new" : daysInactive >= 7 ? "at-risk" : daysInactive >= 3 ? "cooling" : "active";
  const nextMilestone = MILESTONES.find((m) => passed < m.target) ?? null;
  const overdue = input.overdueActionItems ?? 0;
  const managerBrief: Bilingual = overdue >= 2
    ? { ar: `مديرك: لديك ${overdue} بنود متأخرة من اجتماعات سابقة — أغلقها قبل مهمة جديدة.`, en: `Your manager: ${overdue} overdue items from past meetings — close them before a new task.` }
    : churnRisk === "at-risk"
      ? { ar: "مديرك لاحظ غيابك أسبوعاً: مهمة قصيرة اليوم تعيدك لمسار الشهادة دون فقدان تقدمك.", en: "Your manager noticed a week away: one short task today restores your certificate path; progress is kept." }
      : nextMilestone
        ? { ar: `مديرك: التالي «${nextMilestone.label.ar}» — بقي ${nextMilestone.target - passed}. سياقك: ${input.country} · ${input.program}.`, en: `Your manager: next is "${nextMilestone.label.en}" — ${nextMilestone.target - passed} to go. Context: ${input.country} · ${input.program}.` }
        : { ar: "مديرك: أكملت المعالم الحالية — وقت مهمة ضغط/إقفال شهري.", en: "Your manager: milestones complete — time for a pressure/month-end task." };
  // ~35 min average graded task; stated as an estimate, not measured time.
  const estimatedPracticeHours = Math.round((attempts * 35 / 60) * 10) / 10;
  const valueReport = {
    gradedArtifacts: attempts, passedTasks: passed,
    competenciesEvidenced: input.evidence.byKind.filter((k) => k.attempts > 0).length,
    estimatedPracticeHours,
    estimateNote: { ar: "تقدير: 35 دقيقة لكل محاولة مقيّمة، ليس قياساً فعلياً لوقتك.", en: "Estimate: 35 min per graded attempt, not measured time." } as Bilingual,
    moneyValue: input.hourlyValue ? Math.round(estimatedPracticeHours * input.hourlyValue) : null,
    currency: input.hourlyValue ? (input.currency ?? "") : null,
    roiMultiple: input.hourlyValue && input.subscriptionMonthly
      ? Math.round((estimatedPracticeHours * input.hourlyValue / input.subscriptionMonthly) * 10) / 10 : null,
    honesty: { ar: "لا ندّعي عائداً مالياً دون قيمة ساعة تدخلها أنت؛ الشهادة خبرة محاكاة موثقة لا اعتماد خارجي.", en: "No money ROI is claimed without your own hourly value; the certificate is documented simulation experience, not external accreditation." } as Bilingual,
  };
  return {
    churnRisk, daysInactive, nextMilestone, managerBrief, valueReport,
    colleagueRecall: {
      ar: `زملاؤك يتذكرون ${input.openActionItems ?? 0} بنود مفتوحة و${passed} مهام ناجحة — المحادثة تكمل من حيث توقفت، لا تبدأ من الصفر.`,
      en: `Colleagues remember ${input.openActionItems ?? 0} open items and ${passed} passed tasks — the conversation continues, never restarts from zero.`,
    } as Bilingual,
    differentiators: [
      { ar: "وظيفة افتراضية حية: مدير وزملاء وذاكرة اجتماعات وضغط مواعيد", en: "Living virtual job: manager, colleagues, meeting memory, deadline pressure" },
      { ar: "شهادة أدلة تنمو فقط بعمل مقيّم قابل للتحقق", en: "Evidence certificate that grows only with graded, verifiable work" },
      { ar: `تخصيص دولة وبرنامج: ${input.country} · ${input.program}`, en: `Country + program personalisation: ${input.country} · ${input.program}` },
      { ar: "تقرير قيمة تقدم صريح الافتراضات", en: "Progress value report with explicit assumptions" },
    ] as Bilingual[],
    winback: churnRisk === "at-risk" || churnRisk === "cooling"
      ? { ar: "عد بمهمة 15 دقيقة واحدة؛ تقدمك وشهادتك محفوظان.", en: "Return with one 15-minute task; your progress and certificate are preserved." } as Bilingual
      : null,
  };
}
export type RetentionLoop = ReturnType<typeof buildRetentionLoop>;
