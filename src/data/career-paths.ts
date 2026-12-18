// Detailed content for each career path. Bilingual (ar/en).
// Used by /career-paths/$slug detail route.

export type Bilingual = { ar: string; en: string };
export type BilingualList = { ar: string[]; en: string[] };

export type PathDetail = {
  slug: string;
  category: "accounting" | "financial";
  level: string;
  duration: Bilingual;
  name: Bilingual;
  summary: Bilingual;
  responsibilities: BilingualList;
  skills: BilingualList;
  curriculum: BilingualList;
  tools: string[];
  outcomes: BilingualList;
};

/** Arabic display label for a career-path level; English keeps the stored term. */
export function careerLevelLabel(level: string, ar: boolean): string {
  if (!ar) return level;
  const labels: Record<string, string> = {
    Entry: "مبتدئ", Core: "أساسي", Specialist: "متخصص",
    Senior: "أول", Manager: "مدير", Executive: "تنفيذي",
  };
  return labels[level] ?? level;
}

export const careerPaths: PathDetail[] = [
  // ===================== ACCOUNTING =====================
  {
    slug: "junior-accountant",
    category: "accounting",
    level: "Entry",
    duration: { ar: "8 أسابيع", en: "8 weeks" },
    name: { ar: "محاسب مبتدئ", en: "Junior Accountant" },
    summary: {
      ar: "نقطة الانطلاق لكل محاسب جديد — أساسيات القيد المزدوج، دليل الحسابات، دورة المعالجة المحاسبية، وإعداد القوائم المالية الأولية داخل بيئة محاكاة شركة تجارية صغيرة.",
      en: "The starting point for every new accountant — double-entry basics, chart of accounts, the accounting cycle, and preparing initial financial statements inside a small trading company simulation.",
    },
    responsibilities: {
      ar: [
        "تسجيل القيود اليومية وفق المستندات",
        "ترحيل القيود إلى دفتر الأستاذ",
        "إعداد ميزان المراجعة الشهري",
        "أرشفة المستندات المحاسبية",
        "المساعدة في عمليات الجرد والإقفال",
      ],
      en: [
        "Posting daily entries from source documents",
        "Maintaining the general ledger",
        "Preparing the monthly trial balance",
        "Archiving accounting documents",
        "Assisting in stock count and closing",
      ],
    },
    skills: {
      ar: [
        "إتقان القيد المزدوج",
        "قراءة وتحليل المستندات المحاسبية",
        "Excel الأساسي للمحاسبين",
        "الالتزام بالسياسات والإجراءات",
      ],
      en: [
        "Double-entry mastery",
        "Reading and analysing accounting documents",
        "Foundational Excel for accountants",
        "Following policies and procedures",
      ],
    },
    curriculum: {
      ar: [
        "مفاهيم وأهداف المحاسبة",
        "المعادلة المحاسبية ودليل الحسابات",
        "دورة القيود والترحيل والترصيد",
        "إعداد ميزان المراجعة",
        "مدخل لإعداد القوائم المالية",
        "تطبيق عملي على شركة افتراضية",
      ],
      en: [
        "Concepts and objectives of accounting",
        "The accounting equation and chart of accounts",
        "The cycle of posting, ledgering and balancing",
        "Preparing the trial balance",
        "Introduction to financial statements",
        "Hands-on case on a virtual company",
      ],
    },
    tools: ["Excel", "Manual Books", "BMK Simulator"],
    outcomes: {
      ar: [
        "إتقان دورة المعالجة المحاسبية الكاملة",
        "القدرة على تحضير ميزان مراجعة دقيق",
        "الجاهزية للانتقال إلى مسار المحاسب العام",
      ],
      en: [
        "Mastery of the full accounting cycle",
        "Ability to produce an accurate trial balance",
        "Ready to progress into the General Accountant path",
      ],
    },
  },
  {
    slug: "general-accountant",
    category: "accounting",
    level: "Core",
    duration: { ar: "10 أسابيع", en: "10 weeks" },
    name: { ar: "محاسب عام", en: "General Accountant" },
    summary: {
      ar: "الدور الأساسي في القسم المالي — معالجة شاملة لدورات المبيعات والمشتريات والمصروفات، الإقفالات الشهرية، التسويات، وإعداد القوائم المالية الكاملة.",
      en: "The backbone role of the finance department — end-to-end handling of sales, purchases and expense cycles, monthly closings, reconciliations and full financial statement preparation.",
    },
    responsibilities: {
      ar: [
        "إدارة دفتر الأستاذ العام",
        "معالجة العملاء والموردين والمصروفات",
        "إجراء التسويات والقيود الجوهرية",
        "إعداد الإقفالات الشهرية والربع سنوية",
        "إصدار القوائم المالية الأولية",
        "دعم المراجع الخارجي",
      ],
      en: [
        "Managing the general ledger",
        "Processing customers, vendors and expenses",
        "Booking adjustments and key accruals",
        "Running monthly and quarterly closings",
        "Drafting financial statements",
        "Supporting the external auditor",
      ],
    },
    skills: {
      ar: [
        "إعداد القوائم المالية الكاملة",
        "تحليل الفروقات",
        "إتقان نظام محاسبي واحد على الأقل",
        "فهم معايير IFRS الأساسية",
      ],
      en: [
        "Producing full financial statements",
        "Variance analysis",
        "Mastery of at least one accounting system",
        "Understanding of core IFRS",
      ],
    },
    curriculum: {
      ar: [
        "إعداد القوائم المالية الأربع",
        "إقفال الفترات المالية والتسويات الجردية",
        "محاسبة الإيرادات والمصروفات والاستحقاقات",
        "محاسبة العملاء والموردين",
        "أساسيات IFRS التطبيقية",
        "مشروع إقفال شهري كامل",
      ],
      en: [
        "Preparing the four primary statements",
        "Period-end closing and accrual adjustments",
        "Revenue, expense and accrual accounting",
        "Customer and vendor accounting",
        "Applied IFRS fundamentals",
        "End-to-end monthly close project",
      ],
    },
    tools: ["Excel", "ERP Simulator", "IFRS Reference"],
    outcomes: {
      ar: [
        "القدرة على قيادة الإقفالات الشهرية",
        "تجهيز ملف مراجعة كامل للمدقق الخارجي",
        "الاستعداد للتخصص في أحد المسارات الفرعية",
      ],
      en: [
        "Ability to lead monthly close cycles",
        "Preparing a full audit file for external review",
        "Ready to specialise in a sub-path",
      ],
    },
  },
  {
    slug: "payables-accountant",
    category: "accounting",
    level: "Specialist",
    duration: { ar: "6 أسابيع", en: "6 weeks" },
    name: { ar: "محاسب المدفوعات", en: "Payables Accountant" },
    summary: {
      ar: "متخصص في دورة المشتريات والذمم الدائنة — مراجعة فواتير الموردين، مطابقة ثلاثية، جداول السداد، وإدارة العلاقة المالية مع الموردين.",
      en: "Specialist in the procure-to-pay cycle — vendor invoice review, three-way matching, payment schedules and managing the financial relationship with suppliers.",
    },
    responsibilities: {
      ar: [
        "استلام ومراجعة فواتير الموردين",
        "المطابقة الثلاثية (أمر الشراء/الاستلام/الفاتورة)",
        "تسجيل قيود المدفوعات",
        "إدارة جدول استحقاق الموردين",
        "تسوية كشوف الحسابات مع الموردين",
      ],
      en: [
        "Receiving and reviewing vendor invoices",
        "Three-way matching (PO/GRN/Invoice)",
        "Booking payment entries",
        "Managing vendor aging schedule",
        "Reconciling vendor statements",
      ],
    },
    skills: {
      ar: [
        "إتقان دورة المشتريات",
        "ضبط الضوابط الداخلية للمدفوعات",
        "إدارة التدفقات النقدية الخارجة",
        "التفاوض على شروط السداد",
      ],
      en: [
        "Procure-to-pay mastery",
        "Internal controls over payments",
        "Outflow cash management",
        "Negotiating payment terms",
      ],
    },
    curriculum: {
      ar: [
        "دورة المشتريات من الطلب حتى السداد",
        "محاسبة الذمم الدائنة",
        "ضوابط الموافقات والمصادقات",
        "تقارير أعمار الموردين",
        "حالة عملية: 100 فاتورة مورد",
      ],
      en: [
        "Procure-to-pay end-to-end",
        "Accounts payable accounting",
        "Approval and authorisation controls",
        "Vendor aging reports",
        "Case study: 100 vendor invoices",
      ],
    },
    tools: ["ERP P2P Module", "Excel", "Bank Portal Simulator"],
    outcomes: {
      ar: [
        "إدارة كاملة لذمم الموردين",
        "تقليل أيام السداد المتأخرة",
        "إنتاج تقارير أعمار دقيقة",
      ],
      en: [
        "Full ownership of payables",
        "Reducing overdue days",
        "Producing accurate aging reports",
      ],
    },
  },
  {
    slug: "receivables-accountant",
    category: "accounting",
    level: "Specialist",
    duration: { ar: "6 أسابيع", en: "6 weeks" },
    name: { ar: "محاسب المقبوضات", en: "Receivables Accountant" },
    summary: {
      ar: "متخصص في دورة المبيعات والذمم المدينة — إصدار الفواتير، متابعة التحصيل، إدارة حدود الائتمان، ومخصصات الديون المشكوك فيها.",
      en: "Specialist in the order-to-cash cycle — invoice issuance, collection follow-up, credit limit management and doubtful-debt provisions.",
    },
    responsibilities: {
      ar: [
        "إصدار فواتير المبيعات وإشعارات الخصم",
        "تسجيل المقبوضات وتخصيصها للفواتير",
        "متابعة العملاء المتأخرين",
        "احتساب مخصص الديون المشكوك فيها",
        "إعداد تقرير أعمار العملاء",
      ],
      en: [
        "Issuing sales invoices and credit notes",
        "Recording receipts and matching them to invoices",
        "Following up overdue customers",
        "Calculating doubtful-debt provisions",
        "Producing the customer aging report",
      ],
    },
    skills: {
      ar: [
        "إتقان دورة المبيعات",
        "تحليل سلوك التحصيل",
        "إدارة حدود الائتمان",
        "مهارات التواصل مع العملاء",
      ],
      en: [
        "Order-to-cash mastery",
        "Collection behaviour analysis",
        "Credit limit management",
        "Customer communication skills",
      ],
    },
    curriculum: {
      ar: [
        "دورة المبيعات من الطلب حتى التحصيل",
        "محاسبة الذمم المدينة",
        "سياسات الائتمان والتحصيل",
        "احتساب المخصصات وفق IFRS 9",
        "حالة عملية: محفظة 200 عميل",
      ],
      en: [
        "Order-to-cash end-to-end",
        "Accounts receivable accounting",
        "Credit and collection policies",
        "Provisions under IFRS 9",
        "Case study: 200-customer portfolio",
      ],
    },
    tools: ["ERP O2C Module", "Excel", "Aging Dashboard"],
    outcomes: {
      ar: [
        "تقليل DSO (متوسط فترة التحصيل)",
        "تقدير دقيق لمخصصات الخسائر الائتمانية",
        "تقارير عملاء جاهزة للإدارة",
      ],
      en: [
        "Reducing DSO",
        "Accurate ECL provisioning",
        "Management-ready customer reports",
      ],
    },
  },
  {
    slug: "payroll-accountant",
    category: "accounting",
    level: "Specialist",
    duration: { ar: "5 أسابيع", en: "5 weeks" },
    name: { ar: "محاسب الرواتب", en: "Payroll Accountant" },
    summary: {
      ar: "إعداد ومعالجة كشوف الرواتب الشهرية، احتساب البدلات والاستقطاعات، تأمينات اجتماعية، ضريبة دخل الأفراد، ومستحقات نهاية الخدمة.",
      en: "Preparing and processing monthly payroll, calculating allowances and deductions, social insurance, personal income tax and end-of-service benefits.",
    },
    responsibilities: {
      ar: [
        "إعداد كشف الرواتب الشهري",
        "احتساب البدلات والإضافي والخصومات",
        "معالجة التأمينات الاجتماعية وضريبة الدخل",
        "احتساب مكافآت نهاية الخدمة",
        "تسوية حسابات الموظفين",
      ],
      en: [
        "Preparing monthly payroll",
        "Calculating allowances, overtime and deductions",
        "Processing social insurance and income tax",
        "End-of-service benefit calculations",
        "Reconciling employee accounts",
      ],
    },
    skills: {
      ar: [
        "إتقان حسابات الرواتب",
        "فهم تشريعات العمل والتأمينات",
        "السرية والدقة في البيانات",
        "Excel متقدم لمعالجة البيانات",
      ],
      en: [
        "Payroll calculation mastery",
        "Labour and social insurance regulation knowledge",
        "Data confidentiality and accuracy",
        "Advanced Excel for data processing",
      ],
    },
    curriculum: {
      ar: [
        "هيكل الراتب والبدلات",
        "تشريعات العمل والتأمينات الاجتماعية",
        "ضريبة الدخل على الأفراد",
        "مكافأة نهاية الخدمة وفق IAS 19",
        "محاكاة كشف رواتب 500 موظف",
      ],
      en: [
        "Salary and allowance structure",
        "Labour and social insurance laws",
        "Personal income tax",
        "End-of-service per IAS 19",
        "Simulating a 500-employee payroll",
      ],
    },
    tools: ["Payroll Module", "Excel Advanced", "Tax Portal Simulator"],
    outcomes: {
      ar: [
        "إنتاج كشف رواتب دقيق وفي الوقت المحدد",
        "تقديم تقارير الالتزام للجهات الرسمية",
        "ضبط مخصصات نهاية الخدمة",
      ],
      en: [
        "Accurate, on-time payroll delivery",
        "Filing compliance reports to authorities",
        "Maintaining end-of-service provisions",
      ],
    },
  },
  {
    slug: "tax-accountant",
    category: "accounting",
    level: "Specialist",
    duration: { ar: "8 أسابيع", en: "8 weeks" },
    name: { ar: "محاسب الضرائب", en: "Tax Accountant" },
    summary: {
      ar: "متخصص في الالتزام الضريبي — ضريبة القيمة المضافة، ضريبة الشركات، الضرائب غير المباشرة، إعداد الإقرارات، والاستعداد للفحص الضريبي.",
      en: "Specialist in tax compliance — VAT, corporate income tax, indirect taxes, return preparation and tax audit readiness.",
    },
    responsibilities: {
      ar: [
        "إعداد إقرارات ضريبة القيمة المضافة",
        "احتساب ضريبة الشركات السنوية",
        "إعداد ملفات الفحص الضريبي",
        "متابعة التعديلات التشريعية",
        "تقديم استشارات ضريبية داخلية",
      ],
      en: [
        "Preparing VAT returns",
        "Annual corporate tax computation",
        "Building tax audit files",
        "Tracking regulatory updates",
        "Providing internal tax advisory",
      ],
    },
    skills: {
      ar: [
        "إتقان التشريعات الضريبية",
        "بناء أوراق عمل ضريبية",
        "التفاوض مع الفحص الضريبي",
        "محاسبة الضرائب المؤجلة",
      ],
      en: [
        "Mastery of tax legislation",
        "Building tax workpapers",
        "Tax audit negotiation",
        "Deferred tax accounting",
      ],
    },
    curriculum: {
      ar: [
        "أساسيات النظام الضريبي",
        "ضريبة القيمة المضافة بالتفصيل",
        "ضريبة الشركات والربط الضريبي",
        "الضرائب المؤجلة وفق IAS 12",
        "محاكاة فحص ضريبي كامل",
      ],
      en: [
        "Tax system fundamentals",
        "VAT in depth",
        "Corporate tax and assessment",
        "Deferred taxes under IAS 12",
        "Full tax audit simulation",
      ],
    },
    tools: ["Tax Portal Simulator", "Excel", "ERP Tax Module"],
    outcomes: {
      ar: [
        "تقديم إقرارات ضريبية دقيقة في موعدها",
        "تقليل المخاطر الضريبية للشركة",
        "إدارة ناجحة لجلسات الفحص الضريبي",
      ],
      en: [
        "Filing accurate returns on time",
        "Reducing the company's tax risk",
        "Successfully managing tax audit sessions",
      ],
    },
  },
  {
    slug: "fixed-assets-accountant",
    category: "accounting",
    level: "Specialist",
    duration: { ar: "5 أسابيع", en: "5 weeks" },
    name: { ar: "محاسب الأصول الثابتة", en: "Fixed Assets Accountant" },
    summary: {
      ar: "إدارة سجل الأصول الثابتة، احتساب الإهلاك بطرقه المختلفة، تتبع الإضافات والاستبعادات، إعادة التقييم، واختبارات الهبوط في القيمة.",
      en: "Managing the fixed asset register, calculating depreciation under different methods, tracking additions and disposals, revaluation and impairment testing.",
    },
    responsibilities: {
      ar: [
        "تسجيل الأصول الجديدة والاستبعادات",
        "احتساب الإهلاك الشهري والسنوي",
        "إجراء الجرد الفعلي للأصول",
        "اختبارات الهبوط وفق IAS 36",
        "إعداد إفصاحات الأصول",
      ],
      en: [
        "Recording new assets and disposals",
        "Monthly and annual depreciation",
        "Physical asset count",
        "Impairment testing under IAS 36",
        "Asset note disclosures",
      ],
    },
    skills: {
      ar: [
        "إتقان IAS 16",
        "تطبيق طرق الإهلاك المختلفة",
        "إدارة سجل أصول دقيق",
        "تقييم العمر الإنتاجي",
      ],
      en: [
        "IAS 16 mastery",
        "Applying various depreciation methods",
        "Maintaining an accurate asset register",
        "Useful life assessment",
      ],
    },
    curriculum: {
      ar: [
        "IAS 16 الممتلكات والمعدات",
        "IAS 38 الأصول غير الملموسة",
        "IAS 36 الهبوط في القيمة",
        "IFRS 16 عقود الإيجار",
        "محاكاة سجل أصول 1000 بند",
      ],
      en: [
        "IAS 16 Property, Plant & Equipment",
        "IAS 38 Intangible Assets",
        "IAS 36 Impairment",
        "IFRS 16 Leases",
        "Simulating a 1,000-line asset register",
      ],
    },
    tools: ["Fixed Asset Module", "Excel", "Barcode Inventory Sim"],
    outcomes: {
      ar: [
        "سجل أصول مطابق للجرد الفعلي",
        "احتساب إهلاك دقيق وآلي",
        "إفصاحات أصول جاهزة للمراجعة",
      ],
      en: [
        "Asset register matching the physical count",
        "Accurate, automated depreciation",
        "Audit-ready asset disclosures",
      ],
    },
  },
  {
    slug: "inventory-accountant",
    category: "accounting",
    level: "Specialist",
    duration: { ar: "5 أسابيع", en: "5 weeks" },
    name: { ar: "محاسب المخزون", en: "Inventory Accountant" },
    summary: {
      ar: "إدارة محاسبة المخزون — طرق التقييم، حركات الاستلام والصرف، الجرد الدوري، تكاليف المخزون، ومعالجة الفروقات.",
      en: "Inventory accounting — valuation methods, receipt and issue movements, periodic counts, costing and variance treatment.",
    },
    responsibilities: {
      ar: [
        "تسجيل حركات المخزون",
        "تطبيق طريقة التقييم المختارة",
        "الجرد الدوري والمفاجئ",
        "تحليل فروقات الجرد",
        "احتساب مخصص بطء الحركة",
      ],
      en: [
        "Recording inventory movements",
        "Applying chosen valuation method",
        "Periodic and surprise counts",
        "Stock count variance analysis",
        "Slow-moving stock provisions",
      ],
    },
    skills: {
      ar: [
        "إتقان IAS 2",
        "طرق FIFO وWeighted Average",
        "تحليل دوران المخزون",
        "إدارة المخزون متعدد المستودعات",
      ],
      en: [
        "IAS 2 mastery",
        "FIFO and Weighted Average methods",
        "Inventory turnover analysis",
        "Multi-warehouse inventory",
      ],
    },
    curriculum: {
      ar: [
        "IAS 2 المخزون",
        "نظم تكلفة المخزون",
        "تخطيط ومتابعة الجرد",
        "تقارير حركة وعمر المخزون",
        "محاكاة شركة موزع 5000 صنف",
      ],
      en: [
        "IAS 2 Inventories",
        "Inventory costing systems",
        "Count planning and execution",
        "Movement and aging reports",
        "Distributor simulation: 5,000 SKUs",
      ],
    },
    tools: ["Inventory Module", "Excel", "Warehouse Scanner Sim"],
    outcomes: {
      ar: [
        "مخزون مطابق بنسبة عالية",
        "تخفيض المخزون الراكد",
        "تكلفة بضاعة مباعة دقيقة",
      ],
      en: [
        "High inventory match rate",
        "Reducing dead stock",
        "Accurate cost of goods sold",
      ],
    },
  },
  {
    slug: "bank-treasury-accountant",
    category: "accounting",
    level: "Specialist",
    duration: { ar: "5 أسابيع", en: "5 weeks" },
    name: { ar: "محاسب البنوك والخزينة", en: "Bank & Treasury Accountant" },
    summary: {
      ar: "إدارة الحسابات البنكية والصندوق، التسويات البنكية، توقعات التدفق النقدي، إدارة السيولة، والعلاقة مع البنوك.",
      en: "Managing bank accounts and cash, bank reconciliations, cash flow forecasting, liquidity management and banking relationships.",
    },
    responsibilities: {
      ar: [
        "تسجيل العمليات البنكية اليومية",
        "إعداد التسويات البنكية الشهرية",
        "إدارة الصندوق والسلف المستديمة",
        "إعداد توقعات التدفق النقدي",
        "متابعة الاعتمادات والتسهيلات",
      ],
      en: [
        "Daily bank transaction recording",
        "Monthly bank reconciliations",
        "Petty cash and imprest management",
        "Cash flow forecasting",
        "Tracking LCs and facilities",
      ],
    },
    skills: {
      ar: [
        "إتقان التسوية البنكية",
        "إدارة السيولة",
        "تحليل التدفقات النقدية",
        "التعامل مع منصات البنوك",
      ],
      en: [
        "Bank reconciliation mastery",
        "Liquidity management",
        "Cash flow analysis",
        "Working with bank portals",
      ],
    },
    curriculum: {
      ar: [
        "محاسبة النقدية والبنوك",
        "أساليب التسوية البنكية",
        "أدوات الخزينة المالية",
        "توقعات التدفق النقدي 13 أسبوع",
        "محاكاة 10 حسابات بنكية متعددة العملات",
      ],
      en: [
        "Cash and bank accounting",
        "Bank reconciliation methods",
        "Treasury instruments",
        "13-week cash flow forecast",
        "Simulating 10 multi-currency bank accounts",
      ],
    },
    tools: ["Bank Portal Sim", "Treasury Module", "Excel"],
    outcomes: {
      ar: [
        "تسويات بنكية بلا فروقات معلقة",
        "توقعات تدفق نقدي موثوقة",
        "ضبط سيولة الشركة",
      ],
      en: [
        "Reconciliations with no open items",
        "Reliable cash forecasts",
        "Tighter corporate liquidity",
      ],
    },
  },
  {
    slug: "chief-accountant",
    category: "accounting",
    level: "Senior",
    duration: { ar: "12 أسبوعاً", en: "12 weeks" },
    name: { ar: "رئيس حسابات", en: "Chief Accountant" },
    summary: {
      ar: "قيادة قسم المحاسبة — مراجعة عمل المحاسبين، ضمان الالتزام بالمعايير، إدارة الإقفالات السنوية، والإشراف على المراجعة الخارجية.",
      en: "Leading the accounting department — reviewing team work, ensuring standards compliance, managing year-end close and overseeing external audit.",
    },
    responsibilities: {
      ar: [
        "مراجعة قيود المحاسبين والتقارير",
        "إدارة الإقفال السنوي",
        "الإشراف على المراجعة الخارجية",
        "ضمان تطبيق IFRS",
        "تطوير السياسات والإجراءات المحاسبية",
        "تنمية فريق المحاسبين",
      ],
      en: [
        "Reviewing entries and reports from the team",
        "Managing year-end close",
        "Overseeing external audit",
        "Ensuring IFRS application",
        "Developing accounting policies and procedures",
        "Coaching the accounting team",
      ],
    },
    skills: {
      ar: [
        "قيادة فريق محاسبي",
        "إعداد قوائم مالية مجمعة",
        "تصميم الضوابط الداخلية",
        "إدارة المخاطر المحاسبية",
      ],
      en: [
        "Leading an accounting team",
        "Preparing consolidated statements",
        "Designing internal controls",
        "Managing accounting risk",
      ],
    },
    curriculum: {
      ar: [
        "إدارة فريق المحاسبة",
        "القوائم المالية المجمعة IFRS 10",
        "تطبيق IFRS الشامل",
        "إطار الضوابط الداخلية COSO",
        "محاكاة إقفال سنوي ومراجعة خارجية",
      ],
      en: [
        "Managing the accounting team",
        "Consolidated statements IFRS 10",
        "Comprehensive IFRS application",
        "COSO internal controls framework",
        "Simulating year-end close and external audit",
      ],
    },
    tools: ["ERP Full", "Consolidation Tool", "Audit File Builder"],
    outcomes: {
      ar: [
        "قيادة إقفال سنوي ناجح",
        "تقرير مراجعة خارجية نظيف",
        "بناء فريق محاسبي عالي الأداء",
      ],
      en: [
        "Leading a successful year-end close",
        "Clean external auditor report",
        "Building a high-performing team",
      ],
    },
  },
  {
    slug: "finance-manager",
    category: "accounting",
    level: "Manager",
    duration: { ar: "14 أسبوعاً", en: "14 weeks" },
    name: { ar: "مدير مالي", en: "Finance Manager" },
    summary: {
      ar: "قيادة الوظيفة المالية بالكامل — استراتيجية مالية، موازنات، تمويل، تحليل الأداء، شراكة مع الإدارة التنفيذية، وإدارة المخاطر المالية.",
      en: "Leading the entire finance function — financial strategy, budgets, financing, performance analysis, executive partnership and financial risk management.",
    },
    responsibilities: {
      ar: [
        "إعداد الموازنة السنوية وتوقعاتها",
        "تحليل الأداء المالي وتقارير الإدارة",
        "إدارة هيكل التمويل ورأس المال العامل",
        "تقديم التقارير لمجلس الإدارة",
        "إدارة العلاقات مع البنوك والمستثمرين",
        "ضمان الالتزام التنظيمي والضريبي",
      ],
      en: [
        "Annual budget and forecast preparation",
        "Financial performance analysis and management reports",
        "Capital structure and working capital management",
        "Reporting to the board",
        "Managing bank and investor relations",
        "Ensuring regulatory and tax compliance",
      ],
    },
    skills: {
      ar: [
        "التخطيط المالي الاستراتيجي",
        "تقييم المشاريع الاستثمارية",
        "إدارة المخاطر المالية",
        "قيادة فريق متعدد التخصصات",
      ],
      en: [
        "Strategic financial planning",
        "Investment appraisal",
        "Financial risk management",
        "Leading a cross-functional team",
      ],
    },
    curriculum: {
      ar: [
        "الإدارة المالية الاستراتيجية",
        "بناء الموازنة وتحليل الانحرافات",
        "تقييم المشاريع NPV/IRR",
        "إدارة رأس المال العامل",
        "محاكاة دورة تخطيط مالي سنوية كاملة",
      ],
      en: [
        "Strategic financial management",
        "Budget building and variance analysis",
        "Project appraisal NPV/IRR",
        "Working capital management",
        "Simulating a full annual planning cycle",
      ],
    },
    tools: ["FP&A Tool", "Power BI", "Treasury Module"],
    outcomes: {
      ar: [
        "تصميم وإدارة دورة موازنة كاملة",
        "تقارير إدارية تخدم القرار",
        "تحسين هيكل رأس المال",
      ],
      en: [
        "Designing and running a complete budget cycle",
        "Decision-grade management reporting",
        "Improving capital structure",
      ],
    },
  },
  {
    slug: "cfo",
    category: "accounting",
    level: "Executive",
    duration: { ar: "16 أسبوعاً", en: "16 weeks" },
    name: { ar: "مدير مالي تنفيذي CFO", en: "Chief Financial Officer (CFO)" },
    summary: {
      ar: "أعلى منصب في الوظيفة المالية — صياغة الاستراتيجية المالية، علاقات المستثمرين، الاستحواذ والاندماج، حوكمة الشركة، وقيادة التحول المالي الرقمي.",
      en: "The top finance leadership role — shaping financial strategy, investor relations, M&A, corporate governance and leading the digital finance transformation.",
    },
    responsibilities: {
      ar: [
        "وضع الاستراتيجية المالية للشركة",
        "إدارة علاقات المستثمرين",
        "قيادة عمليات الاستحواذ والاندماج",
        "حوكمة الشركة وإدارة المخاطر",
        "قيادة التحول الرقمي للمالية",
        "تمثيل الشركة أمام الجهات التنظيمية",
      ],
      en: [
        "Setting the company's financial strategy",
        "Investor relations",
        "Leading M&A activity",
        "Corporate governance and risk",
        "Driving digital finance transformation",
        "Representing the company to regulators",
      ],
    },
    skills: {
      ar: [
        "التفكير الاستراتيجي",
        "إتقان عروض المستثمرين",
        "إدارة الأزمات المالية",
        "قيادة التغيير على مستوى المؤسسة",
      ],
      en: [
        "Strategic thinking",
        "Investor presentation mastery",
        "Financial crisis management",
        "Enterprise-level change leadership",
      ],
    },
    curriculum: {
      ar: [
        "إدارة الشركات العامة والخاصة",
        "الاندماج والاستحواذ وهيكلة الصفقات",
        "حوكمة الشركات ولجان المراجعة",
        "تقارير الاستدامة ESG",
        "محاكاة دورة كاملة كـ CFO لمدة سنة",
      ],
      en: [
        "Public and private company finance",
        "M&A and deal structuring",
        "Corporate governance and audit committees",
        "ESG and sustainability reporting",
        "Simulating a full year as a CFO",
      ],
    },
    tools: ["Board Pack Builder", "Valuation Models", "ESG Dashboard"],
    outcomes: {
      ar: [
        "تقديم استراتيجية مالية لمجلس الإدارة",
        "قيادة صفقة اندماج أو جولة تمويل",
        "بناء وظيفة مالية حديثة ورقمية",
      ],
      en: [
        "Presenting a financial strategy to the board",
        "Leading an M&A deal or funding round",
        "Building a modern, digital finance function",
      ],
    },
  },

  // ===================== FINANCIAL & ADMINISTRATIVE =====================
  {
    slug: "financial-analyst",
    category: "financial",
    level: "Specialist",
    duration: { ar: "10 أسابيع", en: "10 weeks" },
    name: { ar: "محلل مالي", en: "Financial Analyst" },
    summary: {
      ar: "تحليل القوائم المالية، بناء النماذج المالية، إعداد التوقعات، تحليل الانحرافات، ودعم القرارات الاستثمارية بالأرقام.",
      en: "Analysing financial statements, building financial models, forecasting, variance analysis and supporting investment decisions with numbers.",
    },
    responsibilities: {
      ar: [
        "تحليل القوائم المالية والنسب",
        "بناء النماذج المالية وتوقعات الأداء",
        "إعداد عروض التحليل للإدارة",
        "متابعة الانحرافات عن الموازنة",
        "تقييم بدائل الاستثمار",
      ],
      en: [
        "Statement and ratio analysis",
        "Building financial models and forecasts",
        "Preparing analytical decks for management",
        "Tracking budget variances",
        "Evaluating investment alternatives",
      ],
    },
    skills: {
      ar: [
        "بناء نماذج Excel متقدمة",
        "Power BI و Dashboards",
        "التفكير التحليلي",
        "قراءة الصناعة والسوق",
      ],
      en: [
        "Advanced Excel modelling",
        "Power BI dashboards",
        "Analytical thinking",
        "Industry and market literacy",
      ],
    },
    curriculum: {
      ar: [
        "تحليل القوائم المالية بالنسب",
        "بناء نموذج مالي ثلاثي القوائم",
        "تقييم الشركات DCF",
        "تحليل الحساسية والسيناريوهات",
        "مشروع تقييم شركة كاملة",
      ],
      en: [
        "Statement analysis with ratios",
        "Three-statement financial model",
        "DCF valuation",
        "Sensitivity and scenario analysis",
        "Full company valuation project",
      ],
    },
    tools: ["Excel Modeling", "Power BI", "Bloomberg-like Sim"],
    outcomes: {
      ar: [
        "إنتاج نموذج مالي قابل للاعتماد",
        "تقديم توصية استثمارية مدعومة",
        "بناء لوحة أداء KPIs تنفيذية",
      ],
      en: [
        "Producing a bankable financial model",
        "Backed investment recommendations",
        "Building an executive KPI dashboard",
      ],
    },
  },
  {
    slug: "procurement-officer",
    category: "financial",
    level: "Specialist",
    duration: { ar: "6 أسابيع", en: "6 weeks" },
    name: { ar: "موظف مشتريات", en: "Procurement Officer" },
    summary: {
      ar: "إدارة دورة المشتريات من طلب الشراء حتى الاستلام — اختيار الموردين، التفاوض، أوامر الشراء، ومتابعة الجودة والمواعيد.",
      en: "Managing the purchase request to receipt cycle — supplier selection, negotiation, purchase orders, quality and lead-time follow-up.",
    },
    responsibilities: {
      ar: [
        "تجميع وتأهيل قاعدة الموردين",
        "استلام طلبات الشراء وتحليلها",
        "إصدار أوامر الشراء",
        "التفاوض على الأسعار والشروط",
        "متابعة استلام الأصناف ومطابقتها",
      ],
      en: [
        "Building and qualifying the vendor base",
        "Receiving and analysing purchase requests",
        "Issuing purchase orders",
        "Negotiating prices and terms",
        "Tracking deliveries and matching items",
      ],
    },
    skills: {
      ar: [
        "إتقان دورة المشتريات",
        "مهارات التفاوض",
        "تقييم العروض",
        "إدارة علاقات الموردين",
      ],
      en: [
        "Procurement cycle mastery",
        "Negotiation skills",
        "Bid evaluation",
        "Supplier relationship management",
      ],
    },
    curriculum: {
      ar: [
        "دورة المشتريات الكاملة",
        "تأهيل الموردين وتقييمهم",
        "مهارات التفاوض الشرائي",
        "تقنيات تقليل التكلفة",
        "محاكاة مناقصة كاملة",
      ],
      en: [
        "Full procurement cycle",
        "Supplier qualification and rating",
        "Procurement negotiation skills",
        "Cost reduction techniques",
        "Full tender simulation",
      ],
    },
    tools: ["P2P Module", "Excel", "Tender Management Sim"],
    outcomes: {
      ar: [
        "تقليل تكلفة المشتريات",
        "تحسين زمن التسليم",
        "قاعدة موردين موثوقة",
      ],
      en: [
        "Lower procurement cost",
        "Improved lead times",
        "Reliable supplier base",
      ],
    },
  },
  {
    slug: "warehouse-officer",
    category: "financial",
    level: "Specialist",
    duration: { ar: "5 أسابيع", en: "5 weeks" },
    name: { ar: "مسؤول مخازن", en: "Warehouse Officer" },
    summary: {
      ar: "إدارة عمليات المستودع — استلام، تخزين، صرف، جرد، ضبط حركة الأصناف، وضمان مطابقة المخزون المادي مع السجلات.",
      en: "Managing warehouse operations — receiving, storage, issuance, counts, item movement control and ensuring physical/system match.",
    },
    responsibilities: {
      ar: [
        "استلام البضائع ومطابقتها مع أوامر الشراء",
        "ترتيب التخزين بحسب نظام محدد",
        "صرف الأصناف بناءً على الطلبات",
        "إجراء الجرد الدوري",
        "إعداد تقارير الحركة والعجز",
      ],
      en: [
        "Receiving goods and matching with POs",
        "Organising storage by a defined system",
        "Issuing items based on requests",
        "Periodic stock counts",
        "Movement and shortage reports",
      ],
    },
    skills: {
      ar: [
        "إدارة المستودعات",
        "أنظمة الترميز والباركود",
        "تطبيقات FIFO/LIFO",
        "ضوابط داخلية للمخزون",
      ],
      en: [
        "Warehouse management",
        "Coding and barcode systems",
        "FIFO/LIFO application",
        "Inventory internal controls",
      ],
    },
    curriculum: {
      ar: [
        "تصميم المستودع وتخطيط المساحات",
        "أنظمة الاستلام والصرف",
        "تقنيات الجرد الفعلي",
        "ضوابط حماية المخزون",
        "محاكاة مستودع 3000 صنف",
      ],
      en: [
        "Warehouse design and space planning",
        "Receiving and issuing systems",
        "Physical count techniques",
        "Inventory protection controls",
        "3,000-SKU warehouse simulation",
      ],
    },
    tools: ["WMS Sim", "Barcode Scanner Sim", "Excel"],
    outcomes: {
      ar: [
        "دقة مخزون عالية",
        "تقليل الفواقد",
        "تسريع زمن الصرف",
      ],
      en: [
        "High inventory accuracy",
        "Reduced shrinkage",
        "Faster issuance times",
      ],
    },
  },
  {
    slug: "contracts-officer",
    category: "financial",
    level: "Specialist",
    duration: { ar: "6 أسابيع", en: "6 weeks" },
    name: { ar: "مسؤول عقود", en: "Contracts Officer" },
    summary: {
      ar: "صياغة وإدارة عقود المشتريات والخدمات والمقاولات — المتابعة المالية والقانونية، الضمانات، الغرامات، والتعديلات.",
      en: "Drafting and managing procurement, services and construction contracts — financial and legal follow-up, guarantees, penalties and variations.",
    },
    responsibilities: {
      ar: [
        "صياغة بنود العقد المالية والإدارية",
        "إدارة الضمانات وخطابات الكفالة",
        "متابعة دفعات العقود ومستخلصاتها",
        "إصدار الأوامر التغييرية",
        "إغلاق العقود والإقرارات النهائية",
      ],
      en: [
        "Drafting financial and admin clauses",
        "Managing guarantees and bonds",
        "Tracking contract payments and progress claims",
        "Issuing variation orders",
        "Contract closeout and final acceptance",
      ],
    },
    skills: {
      ar: [
        "صياغة العقود المالية",
        "إدارة المخاطر التعاقدية",
        "متابعة المستخلصات",
        "التواصل مع الشؤون القانونية",
      ],
      en: [
        "Drafting financial contract clauses",
        "Contractual risk management",
        "Progress claim management",
        "Coordinating with legal",
      ],
    },
    curriculum: {
      ar: [
        "أنواع العقود وهياكلها المالية",
        "إدارة الضمانات والكفالات",
        "متابعة العقود طويلة الأجل",
        "أوامر التغيير والمطالبات",
        "محاكاة عقد إنشاءات كامل",
      ],
      en: [
        "Contract types and financial structures",
        "Guarantee and bond management",
        "Long-term contract tracking",
        "Variation orders and claims",
        "Full construction contract simulation",
      ],
    },
    tools: ["Contract Management Sim", "Excel", "ERP Contracts Module"],
    outcomes: {
      ar: [
        "إدارة محفظة عقود كاملة",
        "تقليل النزاعات التعاقدية",
        "ضمان حقوق الشركة المالية",
      ],
      en: [
        "Managing a full contract portfolio",
        "Reducing disputes",
        "Protecting the company's financial rights",
      ],
    },
  },
  {
    slug: "budget-officer",
    category: "financial",
    level: "Specialist",
    duration: { ar: "8 أسابيع", en: "8 weeks" },
    name: { ar: "مسؤول موازنات", en: "Budget Officer" },
    summary: {
      ar: "إعداد ومتابعة الموازنات التشغيلية والرأسمالية، تحليل الانحرافات، إدارة الالتزامات (Commitment Accounting)، والمشاركة في التخطيط المالي.",
      en: "Preparing and tracking operating and capital budgets, variance analysis, commitment accounting and contributing to financial planning.",
    },
    responsibilities: {
      ar: [
        "تجميع طلبات الموازنة من الأقسام",
        "بناء الموازنة السنوية بالتنسيق مع الإدارات",
        "متابعة الالتزامات والاعتمادات",
        "إعداد تقارير الانحرافات الشهرية",
        "تحديث التوقعات (Reforecast)",
      ],
      en: [
        "Collecting budget requests from departments",
        "Building the annual budget across the org",
        "Tracking commitments and authorisations",
        "Monthly variance reporting",
        "Updating forecasts",
      ],
    },
    skills: {
      ar: [
        "بناء موازنات تفصيلية",
        "التواصل مع مديري الأقسام",
        "تحليل الفروقات",
        "Excel و Power BI",
      ],
      en: [
        "Building detailed budgets",
        "Engaging department heads",
        "Variance analysis",
        "Excel and Power BI",
      ],
    },
    curriculum: {
      ar: [
        "أنواع الموازنات وأساليبها",
        "موازنات صفرية (ZBB) وتقليدية",
        "محاسبة الالتزامات",
        "تحليل الانحراف وتفسيره",
        "محاكاة دورة موازنة سنوية لشركة قطاعية",
      ],
      en: [
        "Budget types and methods",
        "Zero-based and traditional budgeting",
        "Commitment accounting",
        "Variance analysis and interpretation",
        "Annual sector-company budget simulation",
      ],
    },
    tools: ["Budget Module", "Excel Advanced", "Power BI"],
    outcomes: {
      ar: [
        "تقديم موازنة سنوية معتمدة",
        "تقارير انحراف ذات قيمة قرارية",
        "ضبط إنفاق الأقسام",
      ],
      en: [
        "Delivering an approved annual budget",
        "Decision-grade variance reports",
        "Controlling departmental spend",
      ],
    },
  },
  {
    slug: "hr-officer",
    category: "financial",
    level: "Specialist",
    duration: { ar: "6 أسابيع", en: "6 weeks" },
    name: { ar: "موظف موارد بشرية", en: "HR Officer" },
    summary: {
      ar: "إدارة شؤون الموظفين من زاوية مالية وإدارية — عقود العمل، ملفات الموظفين، الإجازات، التقييم، والتنسيق مع الرواتب.",
      en: "Managing employee affairs from a financial and admin angle — employment contracts, employee files, leaves, evaluations and payroll coordination.",
    },
    responsibilities: {
      ar: [
        "إعداد عقود العمل والمستندات الرسمية",
        "إدارة ملفات الموظفين",
        "متابعة الإجازات والحضور",
        "تنسيق دورة التقييم السنوي",
        "التنسيق مع محاسب الرواتب",
      ],
      en: [
        "Preparing contracts and official documents",
        "Managing employee files",
        "Tracking leaves and attendance",
        "Coordinating the annual review cycle",
        "Liaising with payroll",
      ],
    },
    skills: {
      ar: [
        "معرفة أنظمة العمل",
        "إدارة بيانات الموظفين",
        "مهارات التواصل والوساطة",
        "أدوات HRMS",
      ],
      en: [
        "Labour law knowledge",
        "Employee data management",
        "Communication and mediation",
        "HRMS tools",
      ],
    },
    curriculum: {
      ar: [
        "تشريعات العمل والتأمينات",
        "دورة حياة الموظف",
        "إدارة الأداء والتقييم",
        "تكامل HR مع المالية",
        "محاكاة قسم HR لشركة 200 موظف",
      ],
      en: [
        "Labour and insurance regulations",
        "Employee lifecycle",
        "Performance management",
        "HR-Finance integration",
        "Simulating HR for a 200-employee company",
      ],
    },
    tools: ["HRMS Sim", "Excel", "Payroll Module"],
    outcomes: {
      ar: [
        "ملفات موظفين مكتملة ومتوافقة",
        "دورة تقييم سنوية ناجحة",
        "تنسيق سلس بين HR والمالية",
      ],
      en: [
        "Complete, compliant employee files",
        "Successful annual review cycle",
        "Smooth HR-finance coordination",
      ],
    },
  },
];

export function getPathBySlug(slug: string) {
  return careerPaths.find((p) => p.slug === slug);
}
