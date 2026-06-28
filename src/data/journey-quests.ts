export type QuestTask = {
  key: string;
  ar: string;
  en: string;
  xp: number;
  link?: { to: string; ar: string; en: string };
};

export type QuestStage = {
  key: string;
  titleAr: string;
  titleEn: string;
  bonusXp: number; // bonus on completing all tasks
  tasks: QuestTask[];
};

export const JOURNEY_QUESTS: QuestStage[] = [
  {
    key: "discover",
    titleAr: "اكتشف نفسك",
    titleEn: "Discover Yourself",
    bonusXp: 50,
    tasks: [
      { key: "fill_country", ar: "حدّد الدولة المستهدفة", en: "Set your target country", xp: 10, link: { to: "/onboarding", ar: "افتح", en: "Open" } },
      { key: "upload_cv", ar: "ارفع سيرتك الذاتية أو ألصق نصها", en: "Upload or paste your CV", xp: 30, link: { to: "/onboarding", ar: "افتح", en: "Open" } },
      { key: "ai_analysis", ar: "احصل على تحليل AI لمهاراتك", en: "Get AI analysis of your skills", xp: 30, link: { to: "/onboarding", ar: "افتح", en: "Open" } },
      { key: "pick_level", ar: "اختر المستوى الوظيفي المستهدف", en: "Pick your target job level", xp: 20 },
    ],
  },
  {
    key: "jobs",
    titleAr: "اختر وظيفتك الافتراضية",
    titleEn: "Pick a Virtual Job",
    bonusXp: 30,
    tasks: [
      { key: "browse_jobs", ar: "تصفّح ٥ وظائف على الأقل", en: "Browse at least 5 jobs", xp: 10, link: { to: "/virtual-jobs", ar: "تصفّح", en: "Browse" } },
      { key: "read_requirements", ar: "اقرأ شروط ومتطلبات وظيفة كاملة", en: "Read one job's full requirements", xp: 15, link: { to: "/virtual-jobs", ar: "افتح", en: "Open" } },
      { key: "shortlist", ar: "ضع وظيفة في قائمتك المختصرة", en: "Shortlist one role", xp: 15 },
      { key: "apply", ar: "قدّم على وظيفة افتراضية", en: "Apply to a virtual job", xp: 20, link: { to: "/applications", ar: "طلباتي", en: "My applications" } },
    ],
  },
  {
    key: "interview",
    titleAr: "قابلات الذكاء الاصطناعي",
    titleEn: "AI Interviews",
    bonusXp: 80,
    tasks: [
      { key: "pick_mode", ar: "اختر نمط المقابلة (نص/صوت/كاميرا)", en: "Choose interview mode (text/voice/camera)", xp: 10 },
      { key: "answer_sarah", ar: "أجب أسئلة Sarah (HR)", en: "Answer Sarah's (HR) questions", xp: 30 },
      { key: "answer_mohamed", ar: "أجب أسئلة Mohamed (Manager)", en: "Answer Mohamed's (Manager) questions", xp: 30 },
      { key: "answer_khaled", ar: "أجب أسئلة Khaled (Director)", en: "Answer Khaled's (Director) questions", xp: 30 },
      { key: "review_score", ar: "راجع تقرير التقييم النهائي", en: "Review the final scorecard", xp: 20 },
    ],
  },
  {
    key: "training",
    titleAr: "خطة تدريب ذكية",
    titleEn: "Smart Training Plan",
    bonusXp: 100,
    tasks: [
      { key: "generate_plan", ar: "ولّد خطة تدريب مخصصة", en: "Generate a personalized plan", xp: 30 },
      { key: "customize_plan", ar: "أضف/احذف مسارًا واحدًا على الأقل", en: "Add or remove at least one path", xp: 20 },
      { key: "first_lesson", ar: "أكمل أول درس", en: "Complete your first lesson", xp: 30, link: { to: "/academies", ar: "الأكاديميات", en: "Academies" } },
      { key: "first_quiz", ar: "اجتز أول اختبار", en: "Pass your first quiz", xp: 30 },
    ],
  },
  {
    key: "contract",
    titleAr: "عقد العمل الافتراضي",
    titleEn: "Virtual Employment Contract",
    bonusXp: 50,
    tasks: [
      { key: "review_offer", ar: "اقرأ عرض العمل بالكامل", en: "Read the full offer", xp: 15, link: { to: "/virtual-offers", ar: "العروض", en: "Offers" } },
      { key: "review_terms", ar: "راجع الشروط وساعات العمل", en: "Review terms and working hours", xp: 15 },
      { key: "review_training", ar: "تأكد من خطة التدريب المرفقة", en: "Confirm the attached training plan", xp: 15 },
      { key: "sign", ar: "وقّع العقد", en: "Sign the contract", xp: 25 },
    ],
  },
  {
    key: "workspace",
    titleAr: "سطح المكتب الافتراضي",
    titleEn: "Virtual Workspace",
    bonusXp: 200,
    tasks: [
      { key: "open_workspace", ar: "افتح سطح المكتب لأول مرة", en: "Open the workspace for the first time", xp: 20, link: { to: "/dashboard", ar: "لوحتي", en: "Dashboard" } },
      { key: "read_email", ar: "اقرأ بريدًا داخليًا", en: "Read one internal email", xp: 15 },
      { key: "complete_task", ar: "أنجز مهمة يومية واحدة", en: "Complete one daily task", xp: 40 },
      { key: "use_erp", ar: "سجّل قيد محاسبي في الـ ERP", en: "Record a journal entry in the ERP", xp: 50, link: { to: "/erp", ar: "ERP", en: "ERP" } },
      { key: "weekly_meeting", ar: "احضر اجتماعًا أسبوعيًا", en: "Attend a weekly meeting", xp: 30 },
    ],
  },
  {
    key: "certificate",
    titleAr: "الشهادة الموثّقة",
    titleEn: "Verified Certificate",
    bonusXp: 300,
    tasks: [
      { key: "finish_path", ar: "أكمل مسارك التدريبي", en: "Finish your training path", xp: 100 },
      { key: "pass_assessment", ar: "اجتز التقييم النهائي", en: "Pass the final assessment", xp: 100 },
      { key: "generate_certificate", ar: "ولّد شهادتك بصيغة PDF", en: "Generate your PDF certificate", xp: 80, link: { to: "/certificates", ar: "شهاداتي", en: "My certificates" } },
      { key: "share_link", ar: "انسخ رابط التحقق العام", en: "Copy the public verification link", xp: 20 },
    ],
  },
];

export function getStage(key: string) {
  return JOURNEY_QUESTS.find((s) => s.key === key);
}
