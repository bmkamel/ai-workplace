// Detailed curriculum for each academy (IFRS, IPSAS).
// Used by /academies/$slug detail route.

export type Bilingual = { ar: string; en: string };
export type StandardItem = {
  code: string;
  title: Bilingual;
  summary: Bilingual;
};

export type AcademyDetail = {
  slug: string;
  name: Bilingual;
  tagline: Bilingual;
  overview: Bilingual;
  duration: Bilingual;
  modules: { title: Bilingual; topics: { ar: string[]; en: string[] } }[];
  standards: StandardItem[];
  deliverables: { ar: string[]; en: string[] };
};

export const academies: AcademyDetail[] = [
  {
    slug: "ifrs",
    name: { ar: "أكاديمية IFRS", en: "IFRS Academy" },
    tagline: {
      ar: "إتقان معايير التقارير المالية الدولية بالتطبيق العملي",
      en: "Master the International Financial Reporting Standards by doing",
    },
    overview: {
      ar: "برنامج شامل لتغطية معايير IFRS النشطة (40+ معياراً)، مع التركيز على التطبيق العملي داخل بيئة المحاكاة، أمثلة من قطاعات متعددة (تجارة، صناعة، مقاولات، خدمات)، واختبارات تقييم مرحلية. مناسب للمحاسبين والمراجعين والمحللين الماليين الراغبين في الحصول على مهارة معترف بها دولياً.",
      en: "A comprehensive program covering active IFRS standards (40+), with a focus on practical application inside the simulation environment, examples across sectors (trading, manufacturing, construction, services) and milestone assessments. Suited for accountants, auditors and analysts seeking an internationally recognised skill.",
    },
    duration: { ar: "16 أسبوعاً", en: "16 weeks" },
    modules: [
      {
        title: { ar: "الإطار المفاهيمي وأساسيات IFRS", en: "Conceptual Framework & IFRS Basics" },
        topics: {
          ar: [
            "الإطار المفاهيمي للتقارير المالية",
            "أهداف وخصائص المعلومات المالية",
            "تعريف وإثبات وقياس عناصر القوائم المالية",
            "IAS 1 عرض القوائم المالية",
            "IAS 8 السياسات والتقديرات والأخطاء المحاسبية",
          ],
          en: [
            "The Conceptual Framework",
            "Objectives and characteristics of financial information",
            "Definition, recognition and measurement of statement elements",
            "IAS 1 Presentation of Financial Statements",
            "IAS 8 Accounting Policies, Estimates and Errors",
          ],
        },
      },
      {
        title: { ar: "الأصول", en: "Assets" },
        topics: {
          ar: [
            "IAS 16 الممتلكات والآلات والمعدات",
            "IAS 38 الأصول غير الملموسة",
            "IAS 40 العقارات الاستثمارية",
            "IAS 36 الهبوط في قيمة الأصول",
            "IFRS 5 الأصول المحتفظ بها للبيع",
            "IAS 2 المخزون",
          ],
          en: [
            "IAS 16 Property, Plant & Equipment",
            "IAS 38 Intangible Assets",
            "IAS 40 Investment Property",
            "IAS 36 Impairment of Assets",
            "IFRS 5 Non-current Assets Held for Sale",
            "IAS 2 Inventories",
          ],
        },
      },
      {
        title: { ar: "الإيرادات والعقود", en: "Revenue & Contracts" },
        topics: {
          ar: [
            "IFRS 15 الإيرادات من العقود مع العملاء",
            "IFRS 16 عقود الإيجار",
            "IAS 11 / IFRS 15 لعقود الإنشاءات",
            "تطبيقات على عقود الخدمات والاشتراكات",
          ],
          en: [
            "IFRS 15 Revenue from Contracts with Customers",
            "IFRS 16 Leases",
            "Construction contracts (IFRS 15)",
            "Service and subscription contract applications",
          ],
        },
      },
      {
        title: { ar: "الأدوات والالتزامات المالية", en: "Financial Instruments & Liabilities" },
        topics: {
          ar: [
            "IFRS 9 الأدوات المالية والتصنيف والقياس",
            "نموذج الخسائر الائتمانية المتوقعة ECL",
            "IAS 32 العرض و IFRS 7 الإفصاح",
            "IAS 37 المخصصات والالتزامات المحتملة",
          ],
          en: [
            "IFRS 9 Financial Instruments — classification and measurement",
            "Expected Credit Loss (ECL) model",
            "IAS 32 Presentation and IFRS 7 Disclosures",
            "IAS 37 Provisions and Contingencies",
          ],
        },
      },
      {
        title: { ar: "الضرائب والمنافع والقطاعات", en: "Tax, Benefits & Segments" },
        topics: {
          ar: [
            "IAS 12 ضرائب الدخل والضرائب المؤجلة",
            "IAS 19 منافع الموظفين",
            "IFRS 2 الدفع على أساس الأسهم",
            "IFRS 8 القطاعات التشغيلية",
          ],
          en: [
            "IAS 12 Income Taxes & Deferred Tax",
            "IAS 19 Employee Benefits",
            "IFRS 2 Share-based Payment",
            "IFRS 8 Operating Segments",
          ],
        },
      },
      {
        title: { ar: "الاندماج والتجميع", en: "Consolidation & Group Reporting" },
        topics: {
          ar: [
            "IFRS 3 اندماج الأعمال",
            "IFRS 10 القوائم المالية المجمعة",
            "IFRS 11 الترتيبات المشتركة",
            "IAS 28 الاستثمار في الشركات الزميلة",
            "IFRS 12 الإفصاح عن الحصص",
          ],
          en: [
            "IFRS 3 Business Combinations",
            "IFRS 10 Consolidated Financial Statements",
            "IFRS 11 Joint Arrangements",
            "IAS 28 Investments in Associates",
            "IFRS 12 Disclosure of Interests",
          ],
        },
      },
      {
        title: { ar: "تطبيق نهائي", en: "Capstone Application" },
        topics: {
          ar: [
            "إعداد قوائم مالية كاملة وفق IFRS لشركة افتراضية",
            "ملاحظات الإيضاحات الكاملة",
            "اختبار محاكاة الفحص الفني للقوائم",
          ],
          en: [
            "Preparing full IFRS statements for a virtual company",
            "Complete note disclosures",
            "Technical review simulation",
          ],
        },
      },
    ],
    standards: [
      { code: "IAS 1", title: { ar: "عرض القوائم المالية", en: "Presentation of Financial Statements" }, summary: { ar: "هيكل ومحتوى القوائم المالية الكاملة.", en: "Structure and content of a complete set of statements." } },
      { code: "IAS 2", title: { ar: "المخزون", en: "Inventories" }, summary: { ar: "قياس ومحاسبة المخزون.", en: "Measurement and accounting for inventory." } },
      { code: "IAS 7", title: { ar: "قائمة التدفقات النقدية", en: "Statement of Cash Flows" }, summary: { ar: "عرض التدفقات التشغيلية والاستثمارية والتمويلية.", en: "Operating, investing and financing flows." } },
      { code: "IAS 12", title: { ar: "ضرائب الدخل", en: "Income Taxes" }, summary: { ar: "الضرائب الجارية والمؤجلة.", en: "Current and deferred taxes." } },
      { code: "IAS 16", title: { ar: "الممتلكات والآلات والمعدات", en: "Property, Plant & Equipment" }, summary: { ar: "الإثبات والقياس والإهلاك.", en: "Recognition, measurement and depreciation." } },
      { code: "IAS 19", title: { ar: "منافع الموظفين", en: "Employee Benefits" }, summary: { ar: "محاسبة المنافع قصيرة وطويلة الأجل.", en: "Short- and long-term benefit accounting." } },
      { code: "IAS 36", title: { ar: "الهبوط في القيمة", en: "Impairment of Assets" }, summary: { ar: "اختبار الهبوط واسترداده.", en: "Impairment testing and reversal." } },
      { code: "IAS 37", title: { ar: "المخصصات", en: "Provisions" }, summary: { ar: "متى يُعترف بمخصص أو التزام محتمل.", en: "When to recognise a provision or contingency." } },
      { code: "IAS 38", title: { ar: "الأصول غير الملموسة", en: "Intangible Assets" }, summary: { ar: "البحث والتطوير والاعتراف.", en: "R&D and recognition criteria." } },
      { code: "IFRS 3", title: { ar: "اندماج الأعمال", en: "Business Combinations" }, summary: { ar: "تطبيق طريقة الاستحواذ.", en: "Acquisition method application." } },
      { code: "IFRS 9", title: { ar: "الأدوات المالية", en: "Financial Instruments" }, summary: { ar: "التصنيف والقياس وECL.", en: "Classification, measurement and ECL." } },
      { code: "IFRS 10", title: { ar: "القوائم المالية المجمعة", en: "Consolidated Financial Statements" }, summary: { ar: "السيطرة والتجميع.", en: "Control and consolidation." } },
      { code: "IFRS 15", title: { ar: "الإيرادات من العقود", en: "Revenue from Contracts" }, summary: { ar: "نموذج الخطوات الخمس.", en: "The five-step model." } },
      { code: "IFRS 16", title: { ar: "عقود الإيجار", en: "Leases" }, summary: { ar: "الاعتراف بحق الاستخدام والالتزامات.", en: "Right-of-use and lease liability." } },
    ],
    deliverables: {
      ar: [
        "شهادة إتمام أكاديمية IFRS من ACCOUNTECH",
        "ملف عمل كامل لشركة افتراضية مطبقة عليها المعايير",
        "تقرير أداء وتقييم تفصيلي بكل معيار",
        "إدراج الإنجاز في سجل الخبرة الافتراضية",
      ],
      en: [
        "ACCOUNTECH IFRS Academy certificate",
        "Full workfile of a virtual company applying the standards",
        "Detailed performance report per standard",
        "Entry in your Virtual Experience transcript",
      ],
    },
  },
  {
    slug: "ipsas",
    name: { ar: "أكاديمية IPSAS", en: "IPSAS Academy" },
    tagline: {
      ar: "متخصصة في معايير المحاسبة الدولية للقطاع العام",
      en: "Specialised in International Public Sector Accounting Standards",
    },
    overview: {
      ar: "برنامج موجه للعاملين في الجهات الحكومية والوحدات شبه الحكومية والمنظمات الدولية، يغطي معايير IPSAS (نقدية وأساس استحقاق) مع تطبيقات عملية على وحدة حكومية افتراضية: إعداد الموازنة، تنفيذها، إعداد التقارير، وإدارة الأصول الحكومية.",
      en: "Targeted at staff in government entities, semi-governmental units and international organisations. Covers IPSAS (cash and accrual basis) with practical applications on a virtual government unit: budget preparation, execution, reporting and government asset management.",
    },
    duration: { ar: "14 أسبوعاً", en: "14 weeks" },
    modules: [
      {
        title: { ar: "مدخل ومحاسبة القطاع العام", en: "Introduction to Public Sector Accounting" },
        topics: {
          ar: [
            "خصائص القطاع العام والفرق عن الخاص",
            "أساس الاستحقاق مقابل الأساس النقدي",
            "الإطار المفاهيمي IPSAS",
            "هيكل الحسابات الحكومي (GFS)",
          ],
          en: [
            "Public sector characteristics vs private",
            "Accrual vs cash basis",
            "IPSAS conceptual framework",
            "Government Finance Statistics (GFS)",
          ],
        },
      },
      {
        title: { ar: "العرض والإفصاح", en: "Presentation & Disclosure" },
        topics: {
          ar: [
            "IPSAS 1 عرض القوائم المالية",
            "IPSAS 2 قائمة التدفقات النقدية",
            "IPSAS 3 السياسات والتقديرات",
            "IPSAS 24 عرض الموازنة في القوائم",
          ],
          en: [
            "IPSAS 1 Presentation of Financial Statements",
            "IPSAS 2 Cash Flow Statements",
            "IPSAS 3 Accounting Policies and Estimates",
            "IPSAS 24 Presentation of Budget Information",
          ],
        },
      },
      {
        title: { ar: "الأصول الحكومية", en: "Public Sector Assets" },
        topics: {
          ar: [
            "IPSAS 17 الممتلكات والآلات والمعدات",
            "IPSAS 31 الأصول غير الملموسة",
            "IPSAS 21 و 26 الهبوط في الأصول المولدة وغير المولدة للنقد",
            "إدارة الأصول التراثية والبنية التحتية",
          ],
          en: [
            "IPSAS 17 PPE in the public sector",
            "IPSAS 31 Intangible Assets",
            "IPSAS 21 & 26 Impairment of cash- and non-cash-generating assets",
            "Heritage and infrastructure asset management",
          ],
        },
      },
      {
        title: { ar: "الإيرادات والمصروفات الحكومية", en: "Government Revenues & Expenses" },
        topics: {
          ar: [
            "IPSAS 9 الإيرادات من معاملات التبادل",
            "IPSAS 23 الإيرادات من معاملات اللاتبادل (الضرائب والتحويلات)",
            "محاسبة الإعانات والمنح",
            "محاسبة المصروفات الحكومية",
          ],
          en: [
            "IPSAS 9 Revenue from exchange transactions",
            "IPSAS 23 Revenue from non-exchange (taxes & transfers)",
            "Grant accounting",
            "Government expenditure accounting",
          ],
        },
      },
      {
        title: { ar: "التجميع والمنشآت الحكومية", en: "Consolidation & Public Entities" },
        topics: {
          ar: [
            "IPSAS 35 القوائم المالية المجمعة",
            "IPSAS 36 الاستثمار في الشركات الزميلة",
            "IPSAS 40 اندماج الجهات في القطاع العام",
            "IPSAS 22 الإفصاح عن معلومات قطاع الحكومة العام",
          ],
          en: [
            "IPSAS 35 Consolidated Financial Statements",
            "IPSAS 36 Investments in Associates",
            "IPSAS 40 Public Sector Combinations",
            "IPSAS 22 General Government Sector disclosures",
          ],
        },
      },
      {
        title: { ar: "تطبيق نهائي على جهة حكومية", en: "Capstone on a Government Entity" },
        topics: {
          ar: [
            "إعداد موازنة سنوية كاملة لجهة حكومية افتراضية",
            "تنفيذ الموازنة ومحاسبة الالتزامات",
            "إعداد القوائم المالية الحكومية النهائية",
            "تقرير المطابقة بين الموازنة والتنفيذ",
          ],
          en: [
            "Preparing a full annual budget for a virtual government entity",
            "Budget execution and commitment accounting",
            "Producing the final government statements",
            "Budget-execution reconciliation report",
          ],
        },
      },
    ],
    standards: [
      { code: "IPSAS 1", title: { ar: "عرض القوائم المالية", en: "Presentation of Financial Statements" }, summary: { ar: "محتوى القوائم الحكومية.", en: "Government statement content." } },
      { code: "IPSAS 2", title: { ar: "قائمة التدفقات النقدية", en: "Cash Flow Statements" }, summary: { ar: "تدفقات نقدية حكومية.", en: "Government cash flows." } },
      { code: "IPSAS 9", title: { ar: "إيرادات معاملات التبادل", en: "Revenue from Exchange" }, summary: { ar: "بيع سلع وخدمات حكومية.", en: "Sale of government goods/services." } },
      { code: "IPSAS 17", title: { ar: "الممتلكات والآلات والمعدات", en: "Property, Plant & Equipment" }, summary: { ar: "الأصول الحكومية المادية.", en: "Government physical assets." } },
      { code: "IPSAS 23", title: { ar: "إيرادات اللاتبادل", en: "Revenue from Non-Exchange" }, summary: { ar: "الضرائب والتحويلات.", en: "Taxes and transfers." } },
      { code: "IPSAS 24", title: { ar: "عرض معلومات الموازنة", en: "Budget Information Presentation" }, summary: { ar: "مقارنة الموازنة بالتنفيذ.", en: "Budget vs actual." } },
      { code: "IPSAS 31", title: { ar: "الأصول غير الملموسة", en: "Intangible Assets" }, summary: { ar: "الأصول غير المادية الحكومية.", en: "Public sector intangibles." } },
      { code: "IPSAS 35", title: { ar: "القوائم المجمعة", en: "Consolidated Statements" }, summary: { ar: "تجميع الجهات الحكومية.", en: "Government consolidation." } },
      { code: "IPSAS 40", title: { ar: "اندماج جهات القطاع العام", en: "Public Sector Combinations" }, summary: { ar: "اندماج وإعادة هيكلة الجهات.", en: "Entity combinations and restructuring." } },
    ],
    deliverables: {
      ar: [
        "شهادة إتمام أكاديمية IPSAS من ACCOUNTECH",
        "ملف موازنة سنوية كاملة لجهة حكومية افتراضية",
        "تقارير مالية حكومية مطبقة عملياً",
        "تقييم تفصيلي بكل معيار",
      ],
      en: [
        "ACCOUNTECH IPSAS Academy certificate",
        "Full annual budget workfile for a virtual government entity",
        "Practically applied public-sector financial reports",
        "Detailed per-standard assessment",
      ],
    },
  },
];

export function getAcademyBySlug(slug: string) {
  return academies.find((a) => a.slug === slug);
}
