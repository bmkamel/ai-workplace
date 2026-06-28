// Detailed training catalog used by the AI-recommended Training Plan flow.
// Every item exposes: curriculum (modules/topics) + learning_methods + hours + level + route.

export type Bilingual = { ar: string; en: string };
export type LearningMethod =
  | "videos"
  | "readings"
  | "live_simulator"
  | "case_studies"
  | "quizzes"
  | "assignments"
  | "ai_mentor"
  | "peer_review"
  | "certification_exam";

export type TrainingCatalogItem = {
  key: string;
  type: "academy" | "module";
  title: Bilingual;
  tagline: Bilingual;
  level: "beginner" | "intermediate" | "advanced";
  estimated_hours: number;
  route: string;
  curriculum: { title: Bilingual; topics: Bilingual }[];
  learning_methods: LearningMethod[];
  deliverables: Bilingual;
  tags: string[];
};

const lm = (...m: LearningMethod[]): LearningMethod[] => m;

export const TRAINING_CATALOG: TrainingCatalogItem[] = [
  // ===== Academies =====
  {
    key: "ifrs",
    type: "academy",
    title: { ar: "أكاديمية IFRS", en: "IFRS Academy" },
    tagline: { ar: "إتقان معايير التقارير المالية الدولية بالتطبيق العملي", en: "Master IFRS through hands-on application" },
    level: "intermediate",
    estimated_hours: 40,
    route: "/academy/ifrs",
    curriculum: [
      { title: { ar: "الإطار المفاهيمي", en: "Conceptual Framework" }, topics: { ar: "الأهداف · الخصائص النوعية · عناصر القوائم المالية · الإثبات والقياس", en: "Objectives · qualitative characteristics · elements · recognition & measurement" } },
      { title: { ar: "IFRS 15 — الإيرادات", en: "IFRS 15 — Revenue" }, topics: { ar: "النموذج الخماسي · التزامات الأداء · سعر المعاملة · حالات عملية", en: "5-step model · performance obligations · transaction price · worked cases" } },
      { title: { ar: "IFRS 16 — الإيجارات", en: "IFRS 16 — Leases" }, topics: { ar: "حق الاستخدام · التزام الإيجار · الإثبات والقياس اللاحق", en: "ROU asset · lease liability · subsequent measurement" } },
      { title: { ar: "IFRS 9 — الأدوات المالية", en: "IFRS 9 — Financial Instruments" }, topics: { ar: "التصنيف والقياس · ECL · محاسبة التحوط", en: "Classification & measurement · ECL · hedge accounting" } },
      { title: { ar: "IAS 36 — انخفاض القيمة", en: "IAS 36 — Impairment" }, topics: { ar: "CGU · القيمة القابلة للاسترداد · اختبارات الانخفاض", en: "CGU · recoverable amount · impairment tests" } },
    ],
    learning_methods: lm("videos", "readings", "case_studies", "quizzes", "assignments", "ai_mentor", "certification_exam"),
    deliverables: { ar: "شهادة BMK IFRS Practitioner معتمدة + ملف حالات عملية محلولة", en: "BMK IFRS Practitioner certificate + portfolio of solved cases" },
    tags: ["accounting", "reporting", "audit", "finance"],
  },
  {
    key: "ipsas",
    type: "academy",
    title: { ar: "أكاديمية IPSAS", en: "IPSAS Academy" },
    tagline: { ar: "محاسبة القطاع الحكومي وفقاً للمعايير الدولية", en: "Public sector accounting under IPSAS" },
    level: "intermediate",
    estimated_hours: 30,
    route: "/academy/ipsas",
    curriculum: [
      { title: { ar: "الانتقال من النقدي للاستحقاق", en: "Cash → Accrual transition" }, topics: { ar: "خارطة الطريق · فجوات البيانات · IPSAS 33", en: "Roadmap · data gaps · IPSAS 33" } },
      { title: { ar: "إثبات الإيرادات الحكومية", en: "Government revenue" }, topics: { ar: "IPSAS 23 · الضرائب · التحويلات", en: "IPSAS 23 · taxes · transfers" } },
      { title: { ar: "الأصول العامة", en: "Public assets" }, topics: { ar: "IPSAS 17 · البنية التحتية · التراث", en: "IPSAS 17 · infrastructure · heritage assets" } },
      { title: { ar: "الموازنة والأداء", en: "Budget & performance" }, topics: { ar: "IPSAS 24 · تقارير الأداء", en: "IPSAS 24 · performance reports" } },
    ],
    learning_methods: lm("videos", "case_studies", "quizzes", "assignments", "ai_mentor", "certification_exam"),
    deliverables: { ar: "تقرير مالي حكومي مكتمل وفق IPSAS", en: "Complete IPSAS-compliant government financial report" },
    tags: ["public-sector", "government", "ipsas"],
  },

  // ===== Simulator modules =====
  {
    key: "erp",
    type: "module",
    title: { ar: "محاكي النظام المحاسبي ERP", en: "ERP Accounting Simulator" },
    tagline: { ar: "قيود مزدوجة، دورة محاسبية كاملة من المستند إلى التقرير", en: "Full double-entry cycle from source document to report" },
    level: "beginner",
    estimated_hours: 25,
    route: "/erp",
    curriculum: [
      { title: { ar: "دليل الحسابات", en: "Chart of Accounts" }, topics: { ar: "البنية · الترميز · مراكز التكلفة", en: "Hierarchy · coding · cost centers" } },
      { title: { ar: "القيود اليومية", en: "Journal Entries" }, topics: { ar: "المستندات · القيد المزدوج · المراجعة والاعتماد", en: "Documents · double-entry · review & approval" } },
      { title: { ar: "الترحيل والتقفيل", en: "Posting & Closing" }, topics: { ar: "ميزان المراجعة · التسويات · إغلاق الفترة", en: "Trial balance · adjustments · period close" } },
    ],
    learning_methods: lm("live_simulator", "videos", "assignments", "ai_mentor", "quizzes"),
    deliverables: { ar: "دورة محاسبية كاملة موثقة + ميزان مراجعة معتمد", en: "Documented full accounting cycle + signed-off trial balance" },
    tags: ["erp", "core", "accounting"],
  },
  {
    key: "financial-reports",
    type: "module",
    title: { ar: "إعداد التقارير المالية", en: "Financial Reporting" },
    tagline: { ar: "بناء القوائم المالية الأساسية وتحليلها", en: "Build & analyze the primary financial statements" },
    level: "intermediate",
    estimated_hours: 20,
    route: "/financial-reports",
    curriculum: [
      { title: { ar: "قائمة المركز المالي", en: "Statement of Financial Position" }, topics: { ar: "التصنيف · العرض · الإفصاحات", en: "Classification · presentation · disclosures" } },
      { title: { ar: "قائمة الدخل الشامل", en: "Statement of Comprehensive Income" }, topics: { ar: "الأداء التشغيلي · OCI", en: "Operating performance · OCI" } },
      { title: { ar: "قائمة التدفقات النقدية", en: "Cash Flow Statement" }, topics: { ar: "الطريقة المباشرة وغير المباشرة", en: "Direct & indirect methods" } },
      { title: { ar: "تحليل النسب", en: "Ratio analysis" }, topics: { ar: "السيولة · الربحية · الكفاءة · الرفع المالي", en: "Liquidity · profitability · efficiency · leverage" } },
    ],
    learning_methods: lm("live_simulator", "case_studies", "assignments", "ai_mentor"),
    deliverables: { ar: "حزمة تقارير مالية كاملة + مذكرة تحليل", en: "Complete reporting pack + analysis memo" },
    tags: ["reporting", "analysis"],
  },
  {
    key: "tax",
    type: "module",
    title: { ar: "الضرائب", en: "Tax Module" },
    tagline: { ar: "VAT والضريبة على الدخل والإقرارات الدورية", en: "VAT, income tax & periodic returns" },
    level: "intermediate",
    estimated_hours: 18,
    route: "/tax",
    curriculum: [
      { title: { ar: "ضريبة القيمة المضافة", en: "Value Added Tax" }, topics: { ar: "المخرجات · المدخلات · الإقرار", en: "Output · input · returns" } },
      { title: { ar: "ضريبة الدخل", en: "Income Tax" }, topics: { ar: "الربح المحاسبي والضريبي · الفروق المؤقتة", en: "Accounting vs taxable profit · temporary differences" } },
      { title: { ar: "أسعار التحويل", en: "Transfer pricing" }, topics: { ar: "مبدأ السعر المحايد · التوثيق", en: "Arm's length · documentation" } },
    ],
    learning_methods: lm("live_simulator", "case_studies", "quizzes", "assignments"),
    deliverables: { ar: "إقرارات VAT و دخل معتمدة", en: "Approved VAT & income tax returns" },
    tags: ["tax", "compliance"],
  },
  {
    key: "payroll",
    type: "module",
    title: { ar: "الرواتب والموارد البشرية", en: "Payroll & HR" },
    tagline: { ar: "دورة رواتب كاملة مع الاستقطاعات والتأمينات", en: "Complete payroll cycle with deductions & social security" },
    level: "beginner",
    estimated_hours: 15,
    route: "/payroll",
    curriculum: [
      { title: { ar: "هيكل الراتب", en: "Salary structure" }, topics: { ar: "الأساسي · البدلات · الاستقطاعات", en: "Base · allowances · deductions" } },
      { title: { ar: "تشغيل الرواتب", en: "Payroll run" }, topics: { ar: "الإعداد · المراجعة · الاعتماد · القيد", en: "Prep · review · approve · post" } },
      { title: { ar: "الالتزامات النظامية", en: "Statutory obligations" }, topics: { ar: "التأمينات · ضريبة الدخل", en: "Social security · income tax" } },
    ],
    learning_methods: lm("live_simulator", "assignments", "ai_mentor"),
    deliverables: { ar: "كشف رواتب شهري كامل وموقع", en: "Signed monthly payroll register" },
    tags: ["hr", "payroll"],
  },
  {
    key: "treasury",
    type: "module",
    title: { ar: "الخزينة", en: "Treasury" },
    tagline: { ar: "إدارة النقد والتدفقات والتسويات البنكية", en: "Cash, flows & bank reconciliations" },
    level: "intermediate",
    estimated_hours: 14,
    route: "/treasury",
    curriculum: [
      { title: { ar: "إدارة النقد اليومية", en: "Daily cash management" }, topics: { ar: "موقف السيولة · حدود النقد", en: "Liquidity position · limits" } },
      { title: { ar: "التسويات البنكية", en: "Bank reconciliation" }, topics: { ar: "المطابقة الآلية · المعالجات", en: "Auto-matching · adjustments" } },
      { title: { ar: "التنبؤ بالتدفقات", en: "Cash forecasting" }, topics: { ar: "نماذج التنبؤ · التحوط", en: "Forecast models · hedging" } },
    ],
    learning_methods: lm("live_simulator", "case_studies", "ai_mentor"),
    deliverables: { ar: "تقرير خزينة أسبوعي + تسوية بنكية", en: "Weekly treasury report + bank rec" },
    tags: ["treasury", "cash"],
  },
  {
    key: "procurement",
    type: "module",
    title: { ar: "المشتريات", en: "Procurement" },
    tagline: { ar: "دورة الشراء الكاملة من الطلب إلى السداد", en: "Procure-to-Pay end-to-end" },
    level: "beginner",
    estimated_hours: 12,
    route: "/procurement",
    curriculum: [
      { title: { ar: "طلبات الشراء والاعتماد", en: "PRs & approvals" }, topics: { ar: "مصفوفة الاعتماد · المطالب", en: "Approval matrix · requirements" } },
      { title: { ar: "أوامر الشراء والاستلام", en: "POs & receipts" }, topics: { ar: "GRN · 3-Way Match", en: "GRN · 3-way match" } },
      { title: { ar: "السداد", en: "Payment" }, topics: { ar: "فواتير الموردين · أعمار الديون", en: "Vendor invoices · aging" } },
    ],
    learning_methods: lm("live_simulator", "assignments", "ai_mentor"),
    deliverables: { ar: "دورة P2P موثقة بالكامل", en: "Documented end-to-end P2P cycle" },
    tags: ["procurement", "p2p"],
  },
  {
    key: "inventory",
    type: "module",
    title: { ar: "المخزون", en: "Inventory" },
    tagline: { ar: "تقييم وحركات المخزون والجرد", en: "Valuation, movements & stock counts" },
    level: "beginner",
    estimated_hours: 12,
    route: "/inventory",
    curriculum: [
      { title: { ar: "طرق التقييم", en: "Valuation methods" }, topics: { ar: "FIFO · المتوسط · المعياري", en: "FIFO · weighted average · standard" } },
      { title: { ar: "حركات المخزون", en: "Stock movements" }, topics: { ar: "استلام · صرف · تحويل", en: "Receipt · issue · transfer" } },
      { title: { ar: "الجرد الفعلي", en: "Physical count" }, topics: { ar: "التخطيط · الفروقات · المعالجة", en: "Planning · variances · treatment" } },
    ],
    learning_methods: lm("live_simulator", "assignments"),
    deliverables: { ar: "تقرير جرد + تسوية مخزون", en: "Stock count + inventory adjustment report" },
    tags: ["inventory", "warehouse"],
  },
  {
    key: "budgets",
    type: "module",
    title: { ar: "الموازنات", en: "Budgeting" },
    tagline: { ar: "إعداد الموازنة وتحليل الانحرافات", en: "Budget preparation & variance analysis" },
    level: "intermediate",
    estimated_hours: 14,
    route: "/budgets",
    curriculum: [
      { title: { ar: "أساليب الموازنة", en: "Budgeting methods" }, topics: { ar: "تقليدي · صفري · مرن", en: "Incremental · zero-based · flexible" } },
      { title: { ar: "بناء الموازنة التشغيلية", en: "Operating budget" }, topics: { ar: "المبيعات · الإنتاج · المصاريف", en: "Sales · production · expenses" } },
      { title: { ar: "تحليل الانحرافات", en: "Variance analysis" }, topics: { ar: "الكمية · السعر · المزيج", en: "Quantity · price · mix" } },
    ],
    learning_methods: lm("live_simulator", "case_studies", "assignments"),
    deliverables: { ar: "موازنة سنوية + تقرير انحرافات شهري", en: "Annual budget + monthly variance report" },
    tags: ["budget", "fp&a"],
  },
  {
    key: "analytics",
    type: "module",
    title: { ar: "التحليلات التنفيذية", en: "Executive Analytics" },
    tagline: { ar: "لوحات قيادة ومؤشرات أداء تنفيذية", en: "Executive dashboards & KPIs" },
    level: "advanced",
    estimated_hours: 16,
    route: "/analytics",
    curriculum: [
      { title: { ar: "تصميم لوحات القيادة", en: "Dashboard design" }, topics: { ar: "اختيار المؤشرات · بنية البيانات", en: "KPI selection · data model" } },
      { title: { ar: "التحليل المالي", en: "Financial analysis" }, topics: { ar: "DuPont · EVA · المقارنات", en: "DuPont · EVA · benchmarking" } },
      { title: { ar: "اتخاذ القرار", en: "Decision support" }, topics: { ar: "السيناريوهات · حساسية", en: "Scenarios · sensitivity" } },
    ],
    learning_methods: lm("live_simulator", "case_studies", "ai_mentor"),
    deliverables: { ar: "لوحة قيادة تنفيذية + مذكرة قرار", en: "Executive dashboard + decision memo" },
    tags: ["analytics", "cfo"],
  },
  {
    key: "risk",
    type: "module",
    title: { ar: "إدارة المخاطر", en: "Risk Management" },
    tagline: { ar: "تحديد وتقييم ومعالجة المخاطر المالية والتشغيلية", en: "Identify, assess & treat financial/operational risks" },
    level: "advanced",
    estimated_hours: 12,
    route: "/risk",
    curriculum: [
      { title: { ar: "سجل المخاطر", en: "Risk register" }, topics: { ar: "التصنيف · الاحتمال · الأثر", en: "Categories · likelihood · impact" } },
      { title: { ar: "الضوابط والاستجابة", en: "Controls & response" }, topics: { ar: "تجنب · تخفيف · نقل · قبول", en: "Avoid · mitigate · transfer · accept" } },
      { title: { ar: "الرقابة والمتابعة", en: "Monitoring" }, topics: { ar: "KRIs · لوحات المخاطر", en: "KRIs · risk dashboards" } },
    ],
    learning_methods: lm("case_studies", "assignments", "ai_mentor"),
    deliverables: { ar: "سجل مخاطر معتمد + خطة استجابة", en: "Approved risk register + response plan" },
    tags: ["risk", "governance"],
  },
  {
    key: "fraud-detection",
    type: "module",
    title: { ar: "كشف الاحتيال والتدقيق", en: "Fraud Detection & Forensics" },
    tagline: { ar: "اكتشاف الاحتيال المحاسبي بأدوات تحليل البيانات", en: "Spot accounting fraud with data analytics" },
    level: "advanced",
    estimated_hours: 14,
    route: "/fraud-detection",
    curriculum: [
      { title: { ar: "مثلث الاحتيال", en: "Fraud triangle" }, topics: { ar: "الحافز · الفرصة · التبرير", en: "Pressure · opportunity · rationalization" } },
      { title: { ar: "تقنيات التحليل", en: "Analytics techniques" }, topics: { ar: "Benford · Outliers · مطابقة", en: "Benford · outliers · reconciliation" } },
      { title: { ar: "تقرير التحقيق", en: "Investigation report" }, topics: { ar: "الأدلة · سلسلة الحفظ", en: "Evidence · chain of custody" } },
    ],
    learning_methods: lm("case_studies", "live_simulator", "assignments", "ai_mentor"),
    deliverables: { ar: "تقرير تحقيق احتيال موثق", en: "Documented fraud investigation report" },
    tags: ["audit", "forensics"],
  },
  {
    key: "office-skills",
    type: "module",
    title: { ar: "مهارات المكتب الأساسية", en: "Core Office Skills" },
    tagline: { ar: "Excel وكتابة التقارير والتواصل المهني", en: "Excel, business writing & professional communication" },
    level: "beginner",
    estimated_hours: 10,
    route: "/office-skills",
    curriculum: [
      { title: { ar: "Excel للمحاسبين", en: "Excel for accountants" }, topics: { ar: "VLOOKUP · Pivot · Power Query", en: "VLOOKUP · pivots · Power Query" } },
      { title: { ar: "كتابة التقارير", en: "Business writing" }, topics: { ar: "المذكرات · ملخصات تنفيذية", en: "Memos · executive summaries" } },
      { title: { ar: "البريد المهني والاجتماعات", en: "Email & meetings" }, topics: { ar: "آداب البريد · محاضر الاجتماعات", en: "Email etiquette · minutes" } },
    ],
    learning_methods: lm("assignments", "peer_review", "ai_mentor"),
    deliverables: { ar: "حقيبة مكتب: 5 تمارين موثقة", en: "Office portfolio: 5 documented exercises" },
    tags: ["soft-skills", "office"],
  },
];

export const CATALOG_BY_KEY: Record<string, TrainingCatalogItem> = Object.fromEntries(
  TRAINING_CATALOG.map((i) => [i.key, i]),
);

export const LEARNING_METHOD_LABELS: Record<LearningMethod, Bilingual> = {
  videos: { ar: "فيديوهات تعليمية", en: "Video lessons" },
  readings: { ar: "قراءات ومراجع", en: "Readings & references" },
  live_simulator: { ar: "محاكي تفاعلي مباشر", en: "Live interactive simulator" },
  case_studies: { ar: "دراسات حالة", en: "Case studies" },
  quizzes: { ar: "اختبارات قصيرة", en: "Quizzes" },
  assignments: { ar: "تكليفات عملية", en: "Practical assignments" },
  ai_mentor: { ar: "موجّه AI شخصي", en: "Personal AI mentor" },
  peer_review: { ar: "مراجعة أقران", en: "Peer review" },
  certification_exam: { ar: "اختبار شهادة معتمدة", en: "Certification exam" },
};
