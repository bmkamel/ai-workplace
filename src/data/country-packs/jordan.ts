/**
 * Hashemite Kingdom of Jordan country pack — remaining-Arab batch. Educational summary
 * with official sources and a review date, not tax advice. Separate file
 * per country; simulation profile drives ERP VAT injection.
 */
import type { CountryPack } from "../country-packs";

export const JORDAN_PACK: CountryPack = {
  code: "JO",
  aliases: ["JO", "JOR", "Jordan", "الأردن", "المملكة الأردنية الهاشمية"],
  name: {
    ar: "المملكة الأردنية الهاشمية",
    en: "Hashemite Kingdom of Jordan",
  },
  currency: {
    code: "JOD",
    symbol: "د.أ",
  },
  workWeek: {
    ar: "الأحد–الخميس غالباً، عطلة الجمعة والسبت",
    en: "Sunday–Thursday for most employers; Fri–Sat weekend",
  },
  reviewedAt: "2026-12-16",
  sources: [
    {
      label: "Income and Sales Tax Department (ISTD)",
      url: "https://www.istd.gov.jo",
    },
    {
      label: "Social Security Corporation (SSC)",
      url: "https://www.ssc.gov.jo",
    },
    {
      label: "Ministry of Labour",
      url: "https://www.mol.gov.jo",
    },
  ],
  coaNotes: [
    {
      ar: "قوائم وفق IFRS؛ لا دليل حسابات موحد إلزامي، والمنصة تستخدم دليلها النموذجي (مبيعات مدخلات 1150 / مخرجات 2050 / ذمم 1100).",
      en: "IFRS statements; no single mandatory COA. BMK model chart: input sales tax 1150 / output 2050 / receivables 1100.",
    },
    {
      ar: "الدينار بثلاث خانات عشرية (فلس)؛ حسابات مستقلة لضريبة المبيعات والضمان والمساهمة الوطنية.",
      en: "JOD has three decimals (fils); separate accounts for sales tax, SSC and national contribution.",
    },
    {
      ar: "الفوترة الوطنية الإلكترونية JoFotara: اربط رقم الفاتورة/QR بالقيد لدعم خصم المدخلات.",
      en: "JoFotara national e-invoicing: link invoice number/QR to the journal to support input deduction.",
    },
  ],
  simulation: {
    vatRatePercent: 16,
    vatInForce: true,
    inputVatAccount: "1150",
    outputVatAccount: "2050",
    corporateTaxRatePercent: 20,
    corporateTaxNote: {
      ar: "20% عامة + مساهمة وطنية 1% غالباً؛ قطاعات 24% وبنوك 35%",
      en: "20% general plus usually 1% national contribution; 24% some sectors, banks 35%",
    },
    currencyDecimals: 3,
  },
  sections: [
    {
      id: "vat",
      title: {
        ar: "الضريبة العامة على المبيعات",
        en: "General Sales Tax (VAT-equivalent)",
      },
      points: [
        {
          ar: "النسبة العامة 16% على معظم السلع والخدمات، مع نسب خاصة/صفر وإعفاءات وجدول ضريبة خاصة.",
          en: "General rate 16% on most goods/services, with special/zero rates, exemptions and a special-tax schedule.",
        },
        {
          ar: "حد التسجيل الإلزامي غالباً 75,000 دينار للتجاري/الصناعي و30,000 للخدمات خلال 12 شهراً — تحقق من نشاطك لدى ISTD.",
          en: "Mandatory registration commonly JOD 75,000 trade/industry and JOD 30,000 services over 12 months — confirm your activity with ISTD.",
        },
        {
          ar: "إقرار عن فترة شهرين غالباً وفق مواعيد الدائرة، مع سداد صافي الضريبة؛ العقبة منطقة خاصة بنسب مختلفة.",
          en: "Returns commonly cover two-month periods on ISTD dates with net tax paid; Aqaba special zone differs.",
        },
        {
          ar: "فاتورة ضريبية/إلكترونية JoFotara برقم ضريبي، وخصم المدخلات بفاتورة صحيحة مرتبطة بنشاط خاضع.",
          en: "Tax/JoFotara e-invoice with tax number; input deduction needs a valid invoice linked to taxable activity.",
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
          ar: "شركات: 20% عامة + مساهمة وطنية 1% غالباً (حتى 7% تعدين أساسي)؛ قطاعات محددة 24% وبنوك 35%.",
          en: "Companies: 20% general plus usually 1% national contribution (up to 7% basic mining); specified sectors 24%, banks 35%.",
        },
        {
          ar: "أفراد: إعفاء شخصي 9,000 دينار سنوياً (18,000 للأسرة بشروط) وشرائح 5%–30% على الصافي الخاضع.",
          en: "Individuals: JOD 9,000 personal exemption (JOD 18,000 family, conditions apply), 5%–30% bands on net taxable income.",
        },
        {
          ar: "صاحب العمل يقتطع ضريبة الرواتب شهرياً ويوردها؛ إقرار سنوي حتى 30 أبريل غالباً.",
          en: "Employers withhold salary tax monthly and remit it; annual return generally by 30 April.",
        },
      ],
    },
    {
      id: "payroll-ssc",
      title: {
        ar: "الرواتب والضمان الاجتماعي",
        en: "Payroll & Social Security",
      },
      points: [
        {
          ar: "الضمان SSC: صاحب العمل 14.25% والموظف 7.5% (إجمالي 21.75%): شيخوخة/عجز/وفاة 11+6.5، إصابات 2، أمومة 0.75، تعطل 0.5+1.",
          en: "SSC: employer 14.25%, employee 7.5% (21.75% total): old-age/disability/death 11+6.5, injury 2, maternity 0.75, unemployment 0.5+1.",
        },
        {
          ar: "سقف الأجر الخاضع يراجع سنوياً (3,733 ديناراً شهرياً في 2026؛ 5,000 للمشمولين قبل 15 أكتوبر 2009) والحد الأدنى للأجور 290 ديناراً 2025–2027.",
          en: "Insurable-wage cap revised yearly (JOD 3,733/month in 2026; JOD 5,000 if insured before 15 Oct 2009); minimum wage JOD 290 for 2025–2027.",
        },
        {
          ar: "اشتراكات الشهر تستحق وتورد حتى اليوم 15 من الشهر التالي؛ مهن خطرة +1% على صاحب العمل.",
          en: "Monthly contributions are remitted by the 15th of the following month; hazardous work adds 1% employer.",
        },
      ],
    },
    {
      id: "labour-eos",
      title: {
        ar: "قانون العمل ونهاية الخدمة",
        en: "Labour Law & End of Service",
      },
      points: [
        {
          ar: "المشمول بالضمان حقه معاش/تعويض من المؤسسة؛ غير الخاضع للضمان: أجر شهر عن كل سنة خدمة فعلية على آخر أجر (قانون العمل مادة 32).",
          en: "SSC-insured staff get pension/lump sum from SSC; non-insured: one month's last wage per year of actual service (Labour Law Art. 32).",
        },
        {
          ar: "إجازة سنوية 14 يوماً ترتفع إلى 21 بعد 5 سنوات، وساعات 8 يومياً/48 أسبوعياً كقاعدة.",
          en: "Annual leave 14 days rising to 21 after 5 years; standard 8h/day, 48h/week.",
        },
        {
          ar: "فصل تعسفي: تعويض لا يقل عن أجر 3 أشهر ولا يزيد على 6 أشهر غالباً، إضافة لحقوق أخرى حسب الحالة.",
          en: "Arbitrary dismissal compensation commonly 3–6 months' wage, plus other entitlements by case.",
        },
      ],
    },
  ],
  filingCalendar: [
    {
      item: {
        ar: "إقرار ضريبة المبيعات",
        en: "Sales-tax return",
      },
      cadence: {
        ar: "كل شهرين غالباً",
        en: "Usually every two months",
      },
      note: {
        ar: "بمواعيد ISTD مع السداد",
        en: "On ISTD dates, with payment",
      },
    },
    {
      item: {
        ar: "اشتراكات SSC",
        en: "SSC contributions",
      },
      cadence: {
        ar: "شهري",
        en: "Monthly",
      },
      note: {
        ar: "حتى 15 من الشهر التالي",
        en: "By the 15th of following month",
      },
    },
    {
      item: {
        ar: "اقتطاع ضريبة الرواتب",
        en: "Salary-tax withholding",
      },
      cadence: {
        ar: "شهري",
        en: "Monthly",
      },
      note: {
        ar: "توريد للدائرة وفق التعليمات",
        en: "Remitted per ISTD instructions",
      },
    },
    {
      item: {
        ar: "إقرار ضريبة الدخل السنوي",
        en: "Annual income-tax return",
      },
      cadence: {
        ar: "سنوي",
        en: "Annual",
      },
      note: {
        ar: "حتى 30 أبريل غالباً",
        en: "Generally by 30 April",
      },
    },
    {
      item: {
        ar: "فوترة JoFotara",
        en: "JoFotara e-invoicing",
      },
      cadence: {
        ar: "عند كل فاتورة",
        en: "Per invoice",
      },
      note: {
        ar: "ربط إلكتروني وطني",
        en: "National electronic link",
      },
    },
  ],
};
