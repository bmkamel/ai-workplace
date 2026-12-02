/**
 * G12 S12-01..S12-13 — Advanced domain-gated modules.
 * Zakat/tax simulation, forensic accounting, treasury management,
 * consolidation, sector-specific scenarios, regulatory compliance,
 * advanced ERP, project accounting, sustainability/ESG, digital transformation,
 * mergers & acquisitions, real estate, Islamic finance.
 */

export type AdvancedModule =
  | "zakat_tax"
  | "forensic"
  | "treasury"
  | "consolidation"
  | "sector_specific"
  | "regulatory"
  | "advanced_erp"
  | "project_accounting"
  | "esg"
  | "digital_transformation"
  | "mergers_acquisitions"
  | "real_estate"
  | "islamic_finance";

export interface ModuleDefinition {
  id: AdvancedModule;
  title_en: string;
  title_ar: string;
  description_en: string;
  description_ar: string;
  prerequisites: string[];
  anfa_level_required: number;
  estimated_hours: number;
  topics: string[];
}

export const ADVANCED_MODULES: ModuleDefinition[] = [
  {
    id: "zakat_tax",
    title_en: "Zakat & Tax Simulation",
    title_ar: "محاكاة الزكاة والضريبة",
    description_en: "Calculate and report Zakat, VAT, WHT, and corporate income tax across GCC jurisdictions",
    description_ar: "احسب وقدّم تقارير الزكاة وضريبة القيمة المضافة وضريبة الاستقطاع وضريبة الدخل في دول الخليج",
    prerequisites: ["IFRS-501"],
    anfa_level_required: 5,
    estimated_hours: 40,
    topics: ["Zakat calculation", "VAT returns", "WHT compliance", "Transfer pricing", "Tax planning"],
  },
  {
    id: "forensic",
    title_en: "Forensic Accounting",
    title_ar: "المحاسبة الجنائية",
    description_en: "Detect fraud, investigate financial irregularities, and prepare litigation support",
    description_ar: "اكتشف الاحتيال، تحقق من المخالفات المالية، وأعدّ دعم التقاضي",
    prerequisites: ["AUD-701"],
    anfa_level_required: 7,
    estimated_hours: 50,
    topics: ["Fraud detection", "Benford's Law", "Digital forensics", "Expert witness", "Asset tracing"],
  },
  {
    id: "treasury",
    title_en: "Treasury Management",
    title_ar: "إدارة الخزينة",
    description_en: "Cash management, foreign exchange, hedging, and bank relationship management",
    description_ar: "إدارة النقد، العملات الأجنبية، التحوط، وإدارة العلاقات المصرفية",
    prerequisites: ["FIN-301"],
    anfa_level_required: 6,
    estimated_hours: 45,
    topics: ["Cash pooling", "FX hedging", "Interest rate risk", "Bank covenants", "Payment systems"],
  },
  {
    id: "consolidation",
    title_en: "Group Consolidation",
    title_ar: "التوحيد المحاسبي للمجموعات",
    description_en: "Prepare consolidated financial statements for multi-entity groups",
    description_ar: "أعدّ القوائم المالية الموحدة للمجموعات متعددة الكيانات",
    prerequisites: ["IFRS-503"],
    anfa_level_required: 7,
    estimated_hours: 60,
    topics: ["Elimination entries", "Minority interests", "Inter-company transactions", "Goodwill", "Associates"],
  },
  {
    id: "sector_specific",
    title_en: "Sector-Specific Accounting",
    title_ar: "المحاسبة القطاعية",
    description_en: "Industry-specific accounting: oil & gas, banking, insurance, construction, healthcare",
    description_ar: "محاسبة متخصصة بالقطاع: النفط والغاز، البنوك، التأمين، المقاولات، الرعاية الصحية",
    prerequisites: ["IFRS-502"],
    anfa_level_required: 6,
    estimated_hours: 50,
    topics: ["Revenue recognition by sector", "Specialized reserves", "Regulatory reporting", "Sector KPIs"],
  },
  {
    id: "regulatory",
    title_en: "Regulatory Compliance",
    title_ar: "الامتثال التنظيمي",
    description_en: "Navigate regulatory frameworks: SOCPA, GAZT, CMA, central bank requirements",
    description_ar: "تعامل مع الأطر التنظيمية: هيئة المحاسبين، الزكاة والضريبة، هيئة السوق المالية، متطلبات البنك المركزي",
    prerequisites: ["IPSAS-601"],
    anfa_level_required: 6,
    estimated_hours: 35,
    topics: ["SOCPA standards", "Regulatory filings", "Anti-money laundering", "Corporate governance"],
  },
  {
    id: "advanced_erp",
    title_en: "Advanced ERP Configuration",
    title_ar: "تكوين أنظمة ERP المتقدمة",
    description_en: "Configure and customize ERP modules: advanced GL, asset management, project costing",
    description_ar: "إعداد وتخصيص وحدات ERP: الأستاذ العام المتقدم، إدارة الأصول، تكلفة المشاريع",
    prerequisites: ["ERP-801"],
    anfa_level_required: 8,
    estimated_hours: 80,
    topics: ["GL configuration", "Asset lifecycle", "WBS structures", "Integration points", "Workflow automation"],
  },
  {
    id: "project_accounting",
    title_en: "Project Accounting",
    title_ar: "محاسبة المشاريع",
    description_en: "Track project costs, revenue recognition, and performance metrics",
    description_ar: "تتبع تكاليف المشاريع، الاعتراف بالإيرادات، ومقاييس الأداء",
    prerequisites: ["COST-401"],
    anfa_level_required: 5,
    estimated_hours: 40,
    topics: ["WIP accounting", "POC method", "Cost allocation", "Earned value", "Project profitability"],
  },
  {
    id: "esg",
    title_en: "ESG & Sustainability Reporting",
    title_ar: "تقارير الاستدامة والحوكمة البيئية",
    description_en: "Environmental, social, and governance reporting frameworks and metrics",
    description_ar: "أطر ومقاييس إعداد تقارير الحوكمة البيئية والاجتماعية والمؤسسية",
    prerequisites: ["IFRS-504"],
    anfa_level_required: 7,
    estimated_hours: 35,
    topics: ["GRI standards", "ISSB/IFRS S1-S2", "Carbon accounting", "Social impact", "Board governance"],
  },
  {
    id: "digital_transformation",
    title_en: "Digital Transformation in Finance",
    title_ar: "التحول الرقمي في المالية",
    description_en: "RPA, AI in finance, blockchain, cloud ERP migration, and data analytics",
    description_ar: "أتمتة العمليات، الذكاء الاصطناعي في المالية، البلوكتشين، الانتقال السحابي، وتحليل البيانات",
    prerequisites: ["ERP-802"],
    anfa_level_required: 8,
    estimated_hours: 45,
    topics: ["RPA implementation", "AI-assisted audit", "Blockchain ledgers", "Cloud migration", "Data analytics"],
  },
  {
    id: "mergers_acquisitions",
    title_en: "Mergers & Acquisitions",
    title_ar: "الاندماج والاستحواذ",
    description_en: "Due diligence, valuation, deal structuring, and post-merger integration",
    description_ar: "العناية الواجبة، التقييم، هيكلة الصفقات، والتكامل بعد الاندماج",
    prerequisites: ["LEAD-901"],
    anfa_level_required: 9,
    estimated_hours: 60,
    topics: ["DCF valuation", "Synergy analysis", "Purchase accounting", "Integration planning", "Earnouts"],
  },
  {
    id: "real_estate",
    title_en: "Real Estate Accounting",
    title_ar: "محاسبة العقارات",
    description_en: "Investment property, development costs, lease accounting, and REITs",
    description_ar: "العقارات الاستثمارية، تكاليف التطوير، محاسبة الإيجار، وصناديق الاستثمار العقاري",
    prerequisites: ["IFRS-502"],
    anfa_level_required: 6,
    estimated_hours: 40,
    topics: ["IAS 40", "IFRS 16 leases", "Development costs", "REITs", "Fair value measurement"],
  },
  {
    id: "islamic_finance",
    title_en: "Islamic Finance",
    title_ar: "التمويل الإسلامي",
    description_en: "Sharia-compliant instruments: Murabaha, Ijara, Sukuk, Musharaka, Takaful",
    description_ar: "الأدوات المتوافقة مع الشريعة: المرابحة، الإجارة، الصكوك، المشاركة، التكافل",
    prerequisites: ["IFRS-501"],
    anfa_level_required: 6,
    estimated_hours: 50,
    topics: ["AAOIFI standards", "Murabaha accounting", "Sukuk structures", "Takaful vs insurance", "Sharia audit"],
  },
];

export function getModule(id: AdvancedModule): ModuleDefinition | undefined {
  return ADVANCED_MODULES.find((m) => m.id === id);
}

export function getAvailableModules(completedModules: string[], anfaLevel: number): ModuleDefinition[] {
  return ADVANCED_MODULES.filter((m) => {
    if (m.anfa_level_required > anfaLevel) return false;
    return m.prerequisites.every((p) => completedModules.includes(p));
  });
}

export function getModulesByLevel(level: number): ModuleDefinition[] {
  return ADVANCED_MODULES.filter((m) => m.anfa_level_required === level);
}

export function getAllModules(): ModuleDefinition[] {
  return [...ADVANCED_MODULES];
}
