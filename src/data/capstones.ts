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
];

export function capstonesByStandard(standardCode: string): Capstone[] {
  return capstones.filter((c) => c.standards.includes(standardCode));
}
