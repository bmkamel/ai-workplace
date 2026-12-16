/**
 * State of Palestine country pack — remaining-Arab batch. Educational summary
 * with official sources and a review date, not tax advice. Separate file
 * per country; simulation profile drives ERP VAT injection.
 */
import type { CountryPack } from "../country-packs";

export const PALESTINE_PACK: CountryPack = {
  code: "PS",
  aliases: ["PS", "PSE", "Palestine", "فلسطين", "دولة فلسطين"],
  name: {
    ar: "دولة فلسطين",
    en: "State of Palestine",
  },
  currency: {
    code: "ILS",
    symbol: "₪",
  },
  workWeek: {
    ar: "السبت–الخميس أو الأحد–الخميس بحسب القطاع، والجمعة عطلة غالباً",
    en: "Saturday–Thursday or Sunday–Thursday by sector; Friday commonly off",
  },
  reviewedAt: "2026-12-16",
  sources: [
    {
      label: "Ministry of Finance",
      url: "https://www.pmof.ps",
    },
    {
      label: "VAT Law Decree 26/2024 (Official Gazette)",
      url: "https://mjr.ogb.gov.ps",
    },
    {
      label: "Palestinian Central Bureau of Statistics",
      url: "https://www.pcbs.gov.ps",
    },
  ],
  coaNotes: [
    {
      ar: "قوائم وفق IFRS غالباً للشركات؛ المنصة تستخدم دليلها النموذجي (VAT مدخلات 1150 / مخرجات 2050 / ذمم 1100).",
      en: "IFRS commonly for companies; BMK model chart: input VAT 1150 / output 2050 / receivables 1100.",
    },
    {
      ar: "تعدد عملات التداول (شيكل/دينار/دولار) يتطلب حسابات فروق عملة وعملة أساس واضحة لكل كيان.",
      en: "Multi-currency trading (ILS/JOD/USD) needs FX-difference accounts and a clear functional currency per entity.",
    },
    {
      ar: "مخصص مكافأة نهاية خدمة شهري 1/12 من الأجر لأن لا ضمان اجتماعي مطبقاً يمولها.",
      en: "Monthly end-of-service provision of 1/12 of wage because no applied social security funds it.",
    },
  ],
  simulation: {
    vatRatePercent: 16,
    vatInForce: true,
    inputVatAccount: "1150",
    outputVatAccount: "2050",
    corporateTaxRatePercent: 15,
    corporateTaxNote: {
      ar: "15% عامة؛ بنوك/احتكارات واتصالات بنسب أعلى",
      en: "15% general; banks/monopolies/telecom higher",
    },
    currencyDecimals: 2,
  },
  sections: [
    {
      id: "vat",
      title: {
        ar: "ضريبة القيمة المضافة",
        en: "Value Added Tax",
      },
      points: [
        {
          ar: "النسبة 16% على الصفقات والاستيراد (قرار بقانون 26/2024)، مع إعفاءات وصفر لصادرات/خدمات خارجية بشروط.",
          en: "16% on transactions and imports (Decree-Law 26/2024), with exemptions and zero-rating for exports/foreign services with conditions.",
        },
        {
          ar: "تسجيل مشتغل مرخص وحدود/تصنيفات بحسب حجم النشاط؛ مؤسسات مالية على الأرباح والأجور بنظام خاص.",
          en: "Licensed-dealer registration and thresholds/classification by activity size; financial institutions taxed on profits and wages under special regime.",
        },
        {
          ar: "إقرار دوري (شهري غالباً للمشتغلين) وسداد لدى وزارة المالية/الضرائب غير المباشرة بمواعيد الإدارة.",
          en: "Periodic return (usually monthly for dealers) and payment to Finance/indirect taxes on administration dates.",
        },
        {
          ar: "فاتورة ضريبية/مقاصة مع مشتغلين آخرين وخصم مدخلات بفواتير صحيحة؛ احتفظ برقم المشتغل.",
          en: "Tax invoice/clearance with other dealers and input deduction with valid invoices; keep dealer number.",
        },
      ],
    },
    {
      id: "income-tax",
      title: {
        ar: "ضريبة الدخل والشركات",
        en: "Income & Corporate Tax",
      },
      points: [
        {
          ar: "شركات 15% عامة؛ بنوك واحتكارات واتصالات بنسب أعلى تصل إلى 20% في مصادر ضريبية.",
          en: "Companies 15% general; banks, monopolies and telecom higher, up to 20% in tax sources.",
        },
        {
          ar: "أفراد/رواتب: 5% حتى 75,000 شيكل سنوياً، 10% حتى 150,000، 15% فوقها، بعد إعفاءات شخصية/عائلية.",
          en: "Individuals/salaries: 5% to ILS 75,000/year, 10% to 150,000, 15% above, after personal/family exemptions.",
        },
        {
          ar: "اقتطاع شهري من صاحب العمل وتسوية سنوية؛ إقرار سنوي بمواعيد وزارة المالية.",
          en: "Monthly employer withholding and annual settlement; annual return on Ministry of Finance dates.",
        },
      ],
    },
    {
      id: "payroll-social",
      title: {
        ar: "الرواتب والضمان الاجتماعي",
        en: "Payroll & Social Security",
      },
      points: [
        {
          ar: "لا اشتراكات ضمان اجتماعي مطبقة حالياً؛ قانون الضمان 19/2016 أوقف تطبيقه في 2019، فلا تقتطع نسبة ضمان.",
          en: "No applied social-security contributions currently; Social Security Law 19/2016 was suspended in 2019, so deduct no SS rate.",
        },
        {
          ar: "صاحب العمل يمول نهاية الخدمة مباشرة ويكوّن مخصصاً شهرياً؛ التأمين الصحي/التقاعد الخاص تعاقدي غالباً.",
          en: "Employer funds end-of-service directly and provisions monthly; private health/pension is mainly contractual.",
        },
        {
          ar: "حد أدنى للأجور 1,880 شيكلاً شهرياً منذ 2022 في الضفة — تحقق من أي تحديث قبل اعتماد الرواتب.",
          en: "Minimum wage ILS 1,880/month since 2022 in the West Bank — check for updates before approving payroll.",
        },
      ],
    },
    {
      id: "labour-eos",
      title: {
        ar: "قانون العمل ومكافأة نهاية الخدمة",
        en: "Labour Law & End-of-Service Bonus",
      },
      points: [
        {
          ar: "مكافأة شهر من آخر أجر (دون إضافي) عن كل سنة بعد سنة خدمة، تناسبياً لأجزاء السنة (قانون العمل 7/2000 مادة 45).",
          en: "One month's last wage (excluding overtime) per year after one year, pro-rata for part years (Labour Law 7/2000 Art. 45).",
        },
        {
          ar: "عند الاستقالة: ثلث المكافأة قبل 5 سنوات، ثلثاها 5–10، كاملة بعد 10 (مادة 42).",
          en: "On resignation: one-third before 5 years, two-thirds at 5–10, full after 10 (Art. 42).",
        },
        {
          ar: "إجازة سنوية أسبوعان ترتفع إلى 3 أسابيع بعد 5 سنوات أو أعمال خطرة؛ ساعات حتى 45 أسبوعياً كقاعدة.",
          en: "Annual leave two weeks rising to three after 5 years or hazardous work; up to 45h/week as a rule.",
        },
      ],
    },
  ],
  filingCalendar: [
    {
      item: {
        ar: "إقرار VAT",
        en: "VAT return",
      },
      cadence: {
        ar: "دوري/شهري غالباً",
        en: "Periodic/usually monthly",
      },
      note: {
        ar: "بمواعيد الضرائب غير المباشرة",
        en: "Indirect-tax dates",
      },
    },
    {
      item: {
        ar: "اقتطاع ضريبة رواتب",
        en: "Salary-tax withholding",
      },
      cadence: {
        ar: "شهري",
        en: "Monthly",
      },
      note: {
        ar: "تسوية سنوية",
        en: "Annual settlement",
      },
    },
    {
      item: {
        ar: "مخصص نهاية خدمة",
        en: "End-of-service provision",
      },
      cadence: {
        ar: "شهري محاسبياً",
        en: "Monthly accounting",
      },
      note: {
        ar: "1/12 من الأجر",
        en: "1/12 of wage",
      },
    },
    {
      item: {
        ar: "إقرار ضريبة دخل سنوي",
        en: "Annual income-tax return",
      },
      cadence: {
        ar: "سنوي",
        en: "Annual",
      },
      note: {
        ar: "بمواعيد وزارة المالية",
        en: "Ministry of Finance dates",
      },
    },
    {
      item: {
        ar: "فواتير مقاصة",
        en: "Clearance invoices",
      },
      cadence: {
        ar: "عند العمليات الخاضعة",
        en: "On taxable transactions",
      },
      note: {
        ar: "رقم مشتغل صحيح",
        en: "Valid dealer number",
      },
    },
  ],
};
