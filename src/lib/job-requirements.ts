// Derives requirements (years of experience, scope, expected skills) for a job level
// from its `rank` and `category`. Shared by the interview AI prompt and the
// virtual-jobs UI so questions and on-screen requirements stay consistent.

export type LevelLike = {
  name_en?: string | null;
  name_ar?: string | null;
  description_en?: string | null;
  description_ar?: string | null;
  rank?: number | null;
  category?: string | null;
};

export type Requirements = {
  minYears: number;
  maxYears: number;
  scope: { ar: string; en: string };
  responsibilities: { ar: string[]; en: string[] };
  mustHaveSkills: { ar: string[]; en: string[] };
  questionDepth: { ar: string; en: string };
};

export function deriveRequirements(level: LevelLike | null | undefined): Requirements {
  const rank = level?.rank ?? 1;

  // Years of experience bands
  let minYears = 0;
  let maxYears = 2;
  if (rank >= 2 && rank <= 3) { minYears = 1; maxYears = 3; }
  else if (rank >= 4 && rank <= 5) { minYears = 3; maxYears = 6; }
  else if (rank >= 6 && rank <= 7) { minYears = 6; maxYears = 10; }
  else if (rank >= 8) { minYears = 10; maxYears = 20; }

  // Scope & depth
  let scopeAr = "تنفيذ مهام يومية تحت إشراف مباشر.";
  let scopeEn = "Execute day-to-day tasks under direct supervision.";
  let depthAr = "أسئلة أساسية: مفاهيم محاسبية، قيود يومية، تسويات بسيطة، Excel.";
  let depthEn = "Entry-level: basic concepts, journal entries, simple reconciliations, Excel.";

  if (rank >= 2 && rank <= 3) {
    scopeAr = "إدارة دورة محاسبية كاملة لقسم محدد مع مراجعة من المشرف.";
    scopeEn = "Own a full accounting cycle for a defined area with supervisor review.";
    depthAr = "قيود معقدة، مطابقات بنكية، ضريبة القيمة المضافة، تقارير شهرية.";
    depthEn = "Complex entries, bank reconciliations, VAT, monthly reports.";
  } else if (rank >= 4 && rank <= 5) {
    scopeAr = "قيادة فريق صغير، إقفال شهري/ربع سنوي، تطبيق معايير IFRS.";
    scopeEn = "Lead a small team, run month/quarter close, apply IFRS standards.";
    depthAr = "IFRS تفصيلية، تحليل انحرافات، إعداد قوائم مالية، رقابة داخلية.";
    depthEn = "Detailed IFRS, variance analysis, financial statements, internal controls.";
  } else if (rank >= 6 && rank <= 7) {
    scopeAr = "إدارة دائرة مالية، علاقات بنوك وضرائب ومدققين، حوكمة وميزانيات.";
    scopeEn = "Run a finance department, manage banks/tax/auditors, budgets & governance.";
    depthAr = "إستراتيجية مالية، إدارة مخاطر، تخطيط ضريبي، تقييم استثمارات، CFO mindset.";
    depthEn = "Financial strategy, risk, tax planning, investment appraisal, CFO mindset.";
  } else if (rank >= 8) {
    scopeAr = "قيادة المالية على مستوى المجموعة، علاقات مساهمين، توجيه إستراتيجي.";
    scopeEn = "Group-level financial leadership, investor relations, strategic direction.";
    depthAr = "اندماج وتملك، هيكل رأس مال، حوكمة مجموعة، علاقات مستثمرين، إستراتيجية.";
    depthEn = "M&A, capital structure, group governance, investor relations, strategy.";
  }

  // Responsibilities (3-4 bullets)
  const responsibilities = ((): { ar: string[]; en: string[] } => {
    if (rank <= 1) return {
      ar: ["إدخال القيود اليومية", "تسويات بسيطة", "إعداد فواتير ومدفوعات", "دعم التقارير الشهرية"],
      en: ["Post daily journal entries", "Simple reconciliations", "Prepare invoices & payments", "Support monthly reports"],
    };
    if (rank <= 3) return {
      ar: ["إدارة دورة AP/AR كاملة", "مطابقة بنكية شهرية", "إقرارات ضريبة القيمة المضافة", "تقارير حسابات أسبوعية"],
      en: ["Own full AP/AR cycle", "Monthly bank reconciliations", "VAT filings", "Weekly account reports"],
    };
    if (rank <= 5) return {
      ar: ["إقفال شهري وربع سنوي", "إعداد قوائم مالية وفق IFRS", "مراجعة عمل المحاسبين", "تحليل انحرافات الموازنة"],
      en: ["Month/quarter close", "IFRS financial statements", "Review junior accountants' work", "Budget variance analysis"],
    };
    if (rank <= 7) return {
      ar: ["إدارة الفريق المالي بالكامل", "علاقات البنوك والمدققين", "إعداد الموازنة السنوية", "الرقابة الداخلية والمخاطر"],
      en: ["Manage the finance team", "Bank & auditor relationships", "Annual budgeting", "Internal control & risk"],
    };
    return {
      ar: ["قيادة المالية على مستوى المجموعة", "علاقات المساهمين", "إستراتيجية رأس المال", "اندماج وتملك وتقييم"],
      en: ["Lead group finance", "Investor relations", "Capital strategy", "M&A and valuation"],
    };
  })();

  // Must-have skills
  const mustHaveSkills = ((): { ar: string[]; en: string[] } => {
    if (rank <= 1) return {
      ar: ["مبادئ المحاسبة", "Excel أساسي", "قيد القيود اليومية", "اللغة الإنجليزية"],
      en: ["Accounting principles", "Basic Excel", "Journal entries", "English"],
    };
    if (rank <= 3) return {
      ar: ["IFRS مدخلية", "ضريبة القيمة المضافة", "ERP أساسي", "تسويات بنكية"],
      en: ["Intro IFRS", "VAT", "Basic ERP", "Bank reconciliations"],
    };
    if (rank <= 5) return {
      ar: ["IFRS متقدم", "إعداد قوائم مالية", "تحليل مالي", "Power BI / Excel متقدم"],
      en: ["Advanced IFRS", "Financial statements", "Financial analysis", "Power BI / Advanced Excel"],
    };
    if (rank <= 7) return {
      ar: ["إدارة الفريق", "Budgeting & Forecasting", "Risk Management", "Treasury / Banking"],
      en: ["Team management", "Budgeting & Forecasting", "Risk management", "Treasury / Banking"],
    };
    return {
      ar: ["إستراتيجية مالية", "حوكمة الشركات", "M&A", "علاقات المستثمرين"],
      en: ["Financial strategy", "Corporate governance", "M&A", "Investor relations"],
    };
  })();

  return {
    minYears, maxYears,
    scope: { ar: scopeAr, en: scopeEn },
    responsibilities,
    mustHaveSkills,
    questionDepth: { ar: depthAr, en: depthEn },
  };
}
