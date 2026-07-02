/**
 * BMK — Capstone Scenarios (Phase 3 educational content)
 *
 * Long-form applied case studies that stitch together multiple IFRS/IPSAS
 * standards. Each capstone is used inside PracticeLab as a final drill after
 * a learner completes the flashcards + quick quiz + match game for a topic.
 *
 * Rendered by src/components/academy/CapstoneRunner.tsx (client) which:
 *   1. Presents the scenario narrative in the learner's chosen language.
 *   2. Iterates through steps; each step asks either a journal entry, a
 *      disclosure question, or a measurement calculation.
 *   3. Grades locally against expected answers, then optionally calls the
 *      AI gateway (agent = ifrs_expert) for narrative feedback.
 */

export type Bilingual = { ar: string; en: string };

export interface CapstoneStep {
  id: string;
  prompt: Bilingual;
  kind: "journal" | "measurement" | "disclosure" | "reflection";
  expected?: {
    debit?: { account: string; amount: number }[];
    credit?: { account: string; amount: number }[];
    numeric?: number;
    keywords?: string[];
  };
  hint?: Bilingual;
}

export interface Capstone {
  id: string;
  standards: string[]; // e.g. ["IFRS 15", "IFRS 9"]
  title: Bilingual;
  narrative: Bilingual;
  steps: CapstoneStep[];
  estimatedMinutes: number;
}

export const capstones: Capstone[] = [
  {
    id: "ifrs15-ifrs9-telecom-bundle",
    standards: ["IFRS 15", "IFRS 9"],
    title: {
      ar: "باقة اتصالات: جهاز + خدمة 24 شهرًا",
      en: "Telecom bundle: handset + 24-month service",
    },
    narrative: {
      ar: "تبيع شركة اتصالات باقة مؤلفة من هاتف ذكي وخدمة 24 شهرًا مقابل مبلغ إجمالي 12,000 ريال. سعر البيع المستقل للهاتف 4,000 والخدمة 10,000. العميل يدفع مقدماً 2,000 والباقي على 24 قسطًا.",
      en: "A telecom sells a bundle (smartphone + 24-month service) for SAR 12,000 total. Standalone selling prices are SAR 4,000 (handset) and SAR 10,000 (service). Customer pays SAR 2,000 upfront and the rest across 24 monthly instalments.",
    },
    estimatedMinutes: 25,
    steps: [
      {
        id: "allocate-tp",
        kind: "measurement",
        prompt: {
          ar: "احسب المبلغ المخصص للجهاز باستخدام نسبة الأسعار المستقلة.",
          en: "Compute the transaction price allocated to the handset using the relative standalone-selling-price method.",
        },
        expected: { numeric: 3428.57 },
        hint: {
          ar: "12,000 × (4,000 / 14,000)",
          en: "12,000 × (4,000 / 14,000)",
        },
      },
      {
        id: "handset-recognition",
        kind: "journal",
        prompt: {
          ar: "أثبت قيد الاعتراف بإيراد الجهاز عند التسليم مع الدفعة المقدمة.",
          en: "Record the handset revenue recognition on delivery, including the upfront cash.",
        },
        expected: {
          debit: [
            { account: "Cash", amount: 2000 },
            { account: "Contract Asset", amount: 1428.57 },
          ],
          credit: [{ account: "Revenue — Handset", amount: 3428.57 }],
        },
      },
      {
        id: "financing-component",
        kind: "reflection",
        prompt: {
          ar: "هل يوجد عنصر تمويل جوهري في هذا العقد؟ ولماذا؟",
          en: "Is there a significant financing component in this contract? Justify.",
        },
        expected: { keywords: ["24 months", "time value", "IFRS 15.60"] },
      },
      {
        id: "ecl-receivable",
        kind: "disclosure",
        prompt: {
          ar: "وفقًا لـ IFRS 9، ما نموذج قياس خسائر الائتمان المتوقعة المطبق على الذمم الناشئة؟",
          en: "Under IFRS 9, what ECL measurement model applies to the resulting trade receivable?",
        },
        expected: { keywords: ["simplified approach", "lifetime ECL"] },
      },
    ],
  },
  {
    id: "ifrs16-leases-retail",
    standards: ["IFRS 16"],
    title: {
      ar: "عقد إيجار متجر تجزئة",
      en: "Retail store lease",
    },
    narrative: {
      ar: "مستأجر يوقّع عقد إيجار متجر 5 سنوات بإيجار سنوي 240,000 يُدفع في نهاية كل سنة. معدل الاقتراض المتزايد 8%. يوجد خيار تجديد لسنتين لن يُمارَس بشكل شبه مؤكد.",
      en: "Lessee signs a 5-year retail lease at SAR 240,000 per year paid in arrears. Incremental borrowing rate 8%. A 2-year renewal exists but is not reasonably certain.",
    },
    estimatedMinutes: 20,
    steps: [
      {
        id: "lease-liability",
        kind: "measurement",
        prompt: {
          ar: "احسب التزام الإيجار الأولي.",
          en: "Compute the initial lease liability.",
        },
        expected: { numeric: 958_146 },
        hint: {
          ar: "PV لدفعات 240,000 لخمس سنوات بمعدل 8%.",
          en: "PV of a 5-period annuity of 240,000 at 8%.",
        },
      },
      {
        id: "rou-day1",
        kind: "journal",
        prompt: {
          ar: "قيد إثبات حق استخدام الأصل والتزام الإيجار في يوم البدء.",
          en: "Day-1 journal entry recognising the right-of-use asset and the lease liability.",
        },
        expected: {
          debit: [{ account: "Right-of-Use Asset", amount: 958146 }],
          credit: [{ account: "Lease Liability", amount: 958146 }],
        },
      },
      {
        id: "y1-interest",
        kind: "measurement",
        prompt: {
          ar: "احسب مصروف الفائدة للسنة الأولى.",
          en: "Compute the year-1 interest expense.",
        },
        expected: { numeric: 76_652 },
      },
      {
        id: "renewal-option",
        kind: "reflection",
        prompt: {
          ar: "متى تُدرج فترة التجديد في حساب الالتزام؟",
          en: "When should the renewal option be included in the liability?",
        },
        expected: {
          keywords: ["reasonably certain", "significant leasehold improvements", "reassessment"],
        },
      },
    ],
  },
  {
    id: "ipsas23-non-exchange",
    standards: ["IPSAS 23"],
    title: {
      ar: "منحة حكومية غير تبادلية",
      en: "Non-exchange government grant",
    },
    narrative: {
      ar: "تتلقى بلدية منحة حكومية قدرها 5 مليون ريال لتمويل مشروع بنية تحتية. المنحة مشروطة باكتمال المشروع خلال 24 شهرًا، وإلا يجب إعادتها.",
      en: "A municipality receives a SAR 5m government grant to fund an infrastructure project. Condition: complete the project within 24 months or refund.",
    },
    estimatedMinutes: 15,
    steps: [
      {
        id: "initial-recognition",
        kind: "journal",
        prompt: {
          ar: "قيد الاستلام الأولي للمنحة.",
          en: "Initial recognition on receipt of cash.",
        },
        expected: {
          debit: [{ account: "Cash", amount: 5_000_000 }],
          credit: [{ account: "Liability — Conditional Grant", amount: 5_000_000 }],
        },
      },
      {
        id: "condition-satisfaction",
        kind: "reflection",
        prompt: {
          ar: "متى يتم تحويل المنحة إلى إيراد؟",
          en: "When is the grant transferred to revenue?",
        },
        expected: {
          keywords: ["condition satisfied", "as work performed", "IPSAS 23"],
        },
      },
    ],
  },
  {
    id: "ias12-deferred-tax-depreciation",
    standards: ["IAS 12"],
    title: {
      ar: "ضريبة مؤجلة من فروق الإهلاك",
      en: "Deferred tax from depreciation differences",
    },
    narrative: {
      ar: "أصل بتكلفة 500,000. الإهلاك المحاسبي على 5 سنوات (قسط ثابت)، والضريبي على 4 سنوات. معدل الضريبة 25%. احسب أثر السنة الأولى.",
      en: "Asset cost 500,000. Accounting depreciation over 5 years (straight-line); tax depreciation over 4 years. Tax rate 25%. Compute the year-1 impact.",
    },
    estimatedMinutes: 12,
    steps: [
      {
        id: "temp-diff",
        kind: "measurement",
        prompt: { ar: "احسب الفارق المؤقت في نهاية السنة الأولى.", en: "Compute the temporary difference at end of year 1." },
        expected: { numeric: 25000 },
        hint: { ar: "125,000 - 100,000", en: "125,000 - 100,000" },
      },
      {
        id: "dtl",
        kind: "measurement",
        prompt: { ar: "احسب التزام الضريبة المؤجلة.", en: "Compute the deferred tax liability." },
        expected: { numeric: 6250 },
      },
      {
        id: "je",
        kind: "journal",
        prompt: { ar: "قيد الاعتراف بالالتزام.", en: "Journal to recognise the liability." },
        expected: {
          debit: [{ account: "Deferred Tax Expense", amount: 6250 }],
          credit: [{ account: "Deferred Tax Liability", amount: 6250 }],
        },
      },
    ],
  },
  {
    id: "ias19-defined-benefit",
    standards: ["IAS 19"],
    title: { ar: "خطة منافع محددة — سنة كاملة", en: "Defined benefit plan — full year" },
    narrative: {
      ar: "التزام المنافع المحددة في بداية السنة 2,000,000، وأصول الخطة 1,500,000. تكلفة الخدمة الحالية 200,000، معدل الخصم 6%. لا توجد فروق اكتوارية.",
      en: "DBO opens at 2,000,000 with plan assets of 1,500,000. Current service cost 200,000; discount rate 6%; no actuarial gains or losses.",
    },
    estimatedMinutes: 15,
    steps: [
      {
        id: "net-interest",
        kind: "measurement",
        prompt: { ar: "احسب صافي مصروف الفائدة.", en: "Compute the net interest expense." },
        expected: { numeric: 30000 },
        hint: { ar: "6% × 500,000 (صافي الالتزام)", en: "6% × 500,000 (net liability)" },
      },
      {
        id: "pl-charge",
        kind: "measurement",
        prompt: { ar: "إجمالي المصروف في قائمة الدخل.", en: "Total P&L charge for the year." },
        expected: { numeric: 230000 },
      },
      {
        id: "remeasurement-location",
        kind: "reflection",
        prompt: { ar: "أين تظهر فروق إعادة القياس؟", en: "Where do remeasurements appear?" },
        expected: { keywords: ["oci", "other comprehensive income", "not recycled"] },
      },
    ],
  },
  {
    id: "ias36-impairment-cgu",
    standards: ["IAS 36"],
    title: { ar: "اختبار انخفاض قيمة وحدة توليد نقد", en: "Impairment test for a CGU" },
    narrative: {
      ar: "وحدة توليد نقد قيمتها الدفترية 1,200,000، قيمتها العادلة ناقصًا تكاليف البيع 900,000، وقيمتها المستخدمة 1,050,000. تحقق من وجود انخفاض.",
      en: "CGU carrying amount 1,200,000; fair value less costs of disposal 900,000; value in use 1,050,000. Test for impairment.",
    },
    estimatedMinutes: 10,
    steps: [
      {
        id: "recoverable",
        kind: "measurement",
        prompt: { ar: "ما القيمة القابلة للاسترداد؟", en: "What is the recoverable amount?" },
        expected: { numeric: 1050000 },
      },
      {
        id: "loss",
        kind: "measurement",
        prompt: { ar: "احسب خسارة الانخفاض.", en: "Compute the impairment loss." },
        expected: { numeric: 150000 },
      },
      {
        id: "allocation",
        kind: "reflection",
        prompt: { ar: "كيف تُوزّع الخسارة داخل الوحدة؟", en: "How is the loss allocated inside the CGU?" },
        expected: { keywords: ["goodwill first", "then pro rata", "carrying amount"] },
      },
    ],
  },
  {
    id: "ifrs3-business-combination",
    standards: ["IFRS 3"],
    title: { ar: "اندماج أعمال — قياس الشهرة", en: "Business combination — goodwill measurement" },
    narrative: {
      ar: "مقابل التحويل 8,000,000، القيمة العادلة لصافي الأصول القابلة للتحديد 6,500,000، حصة غير مسيطرة (طريقة النسبة) 20%.",
      en: "Consideration transferred 8,000,000; fair value of identifiable net assets 6,500,000; NCI (proportionate method) 20%.",
    },
    estimatedMinutes: 10,
    steps: [
      {
        id: "nci",
        kind: "measurement",
        prompt: { ar: "احسب حصة الأقلية بطريقة النسبة.", en: "Compute NCI under the proportionate method." },
        expected: { numeric: 1300000 },
      },
      {
        id: "goodwill",
        kind: "measurement",
        prompt: { ar: "احسب الشهرة.", en: "Compute goodwill." },
        expected: { numeric: 2800000 },
        hint: { ar: "8,000,000 + 1,300,000 - 6,500,000", en: "8,000,000 + 1,300,000 - 6,500,000" },
      },
      {
        id: "impairment-policy",
        kind: "reflection",
        prompt: { ar: "كيف تُختبر الشهرة لاحقًا؟", en: "How is goodwill tested subsequently?" },
        expected: { keywords: ["annually", "cgu", "ias 36"] },
      },
    ],
  },
  {
    id: "ifrs5-held-for-sale",
    standards: ["IFRS 5"],
    title: { ar: "أصول محتفظ بها للبيع", en: "Held-for-sale classification" },
    narrative: {
      ar: "أصل قيمته الدفترية 400,000، قيمته العادلة ناقصًا تكاليف البيع 350,000، ويتوقع البيع خلال 6 أشهر.",
      en: "Asset carried at 400,000; fair value less costs to sell 350,000; expected disposal within 6 months.",
    },
    estimatedMinutes: 8,
    steps: [
      {
        id: "measure",
        kind: "measurement",
        prompt: { ar: "قياس الأصل عند التصنيف كمحتفظ به للبيع.", en: "Measurement on classification as held-for-sale." },
        expected: { numeric: 350000 },
      },
      {
        id: "depreciation-stop",
        kind: "reflection",
        prompt: { ar: "هل يستمر الإهلاك؟ ولماذا؟", en: "Does depreciation continue? Why?" },
        expected: { keywords: ["stop", "no longer depreciated", "ifrs 5"] },
      },
    ],
  },
  {
    id: "ifrs13-fair-value-hierarchy",
    standards: ["IFRS 13"],
    title: { ar: "هرمية القيمة العادلة", en: "Fair value hierarchy" },
    narrative: {
      ar: "الشركة تملك: (أ) أسهم متداولة في بورصة نشطة، (ب) سندات شركات بلا سوق نشط تُقيَّم بمنحنى عائد قابل للملاحظة، (ج) استثمار خاص يُقيَّم بنموذج تدفقات مخصومة.",
      en: "Entity holds: (a) equity in an active market, (b) corporate bonds priced from an observable yield curve, (c) private investment valued by DCF.",
    },
    estimatedMinutes: 8,
    steps: [
      {
        id: "classify",
        kind: "reflection",
        prompt: { ar: "صنّف كل عنصر في المستوى المناسب من الهرمية.", en: "Classify each item into the correct hierarchy level." },
        expected: { keywords: ["level 1", "level 2", "level 3"] },
      },
      {
        id: "disclosure",
        kind: "disclosure",
        prompt: { ar: "ما الإفصاحات الإضافية المطلوبة للمستوى 3؟", en: "What extra disclosures does Level 3 require?" },
        expected: { keywords: ["reconciliation", "unobservable inputs", "sensitivity"] },
      },
    ],
  },
  {
    id: "ifrs17-insurance-simplified",
    standards: ["IFRS 17"],
    title: { ar: "نموذج المخصص للتوزيع في IFRS 17", en: "IFRS 17 premium allocation approach" },
    narrative: {
      ar: "شركة تأمين تصدر عقود سنة واحدة بأقساط 12,000,000، مطالبات متوقعة 9,000,000، هامش ربح 1,500,000. الفترة الحالية 3 أشهر منذ البداية.",
      en: "Insurer issues one-year contracts with premiums 12,000,000, expected claims 9,000,000, and a 1,500,000 profit margin. Current period is 3 months in.",
    },
    estimatedMinutes: 10,
    steps: [
      {
        id: "lrc",
        kind: "measurement",
        prompt: { ar: "قيمة الالتزام المتبقي عن التغطية بعد 3 أشهر.", en: "Liability for remaining coverage after 3 months." },
        expected: { numeric: 9000000 },
        hint: { ar: "12,000,000 × 9/12", en: "12,000,000 × 9/12" },
      },
      {
        id: "revenue",
        kind: "measurement",
        prompt: { ar: "إيراد التأمين المعترف به في الربع الأول.", en: "Insurance revenue recognised in Q1." },
        expected: { numeric: 3000000 },
      },
    ],
  },
  {
    id: "ipsas17-ppe-public",
    standards: ["IPSAS 17"],
    title: { ar: "أصل بنية تحتية عامة", en: "Public infrastructure asset" },
    narrative: {
      ar: "جسر بتكلفة إنشاء 30,000,000، عمر إنتاجي 40 سنة، قيمة متبقية صفر. سياسة الإهلاك: القسط الثابت.",
      en: "Bridge built for 30,000,000; useful life 40 years; nil residual value. Straight-line depreciation.",
    },
    estimatedMinutes: 8,
    steps: [
      {
        id: "annual-dep",
        kind: "measurement",
        prompt: { ar: "احسب الإهلاك السنوي.", en: "Compute annual depreciation." },
        expected: { numeric: 750000 },
      },
      {
        id: "componentization",
        kind: "reflection",
        prompt: { ar: "متى يلزم فصل مكونات الأصل؟", en: "When is componentisation required?" },
        expected: { keywords: ["significant cost", "different useful life", "ipsas 17"] },
      },
    ],
  },
];

export function capstonesByStandard(standardCode: string): Capstone[] {
  return capstones.filter((c) => c.standards.includes(standardCode));
}
