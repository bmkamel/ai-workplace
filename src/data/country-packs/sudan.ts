/**
 * Republic of Sudan country pack — remaining-Arab batch. Educational summary
 * with official sources and a review date, not tax advice. Separate file
 * per country; simulation profile drives ERP VAT injection.
 */
import type { CountryPack } from "../country-packs";

export const SUDAN_PACK: CountryPack = {
  code: "SD",
  aliases: ["SD", "SDN", "Sudan", "السودان", "جمهورية السودان"],
  name: {
    ar: "جمهورية السودان",
    en: "Republic of Sudan",
  },
  currency: {
    code: "SDG",
    symbol: "ج.س",
  },
  workWeek: {
    ar: "الأحد–الخميس غالباً، عطلة الجمعة والسبت",
    en: "Sunday–Thursday for most; Fri–Sat weekend",
  },
  reviewedAt: "2026-12-16",
  sources: [
    {
      label: "Ministry of Finance",
      url: "https://mof.gov.sd",
    },
    {
      label: "National Pension & Social Insurance Fund",
      url: "https://npf.gov.sd",
    },
    {
      label: "ILO NATLEX — Sudan Labour Act",
      url: "https://natlex.ilo.org",
    },
  ],
  coaNotes: [
    {
      ar: "قوائم وفق IFRS/معايير سودانية بحسب الشكل؛ المنصة تستخدم دليلها النموذجي (VAT مدخلات 1150 / مخرجات 2050).",
      en: "IFRS/Sudanese standards by entity type; BMK model chart: input VAT 1150 / output 2050.",
    },
    {
      ar: "حسابات مستقلة لVAT والتأمينات والزكاة على الرواتب/الأموال الخاضعة ومخصص نهاية الخدمة.",
      en: "Separate VAT, social insurance, zakat on qualifying salaries/assets and end-of-service provision accounts.",
    },
    {
      ar: "حرب وتضخم منذ 2023 يعطلان بنوكاً ومكاتب؛ وثّق عملة القيد وسعر الصرف وقناة الدفع ومكتب التقديم الفعلي.",
      en: "War/inflation since 2023 disrupt banks/offices; document entry currency, FX rate, payment channel and actual filing office.",
    },
  ],
  simulation: {
    vatRatePercent: 17,
    vatInForce: true,
    inputVatAccount: "1150",
    outputVatAccount: "2050",
    corporateTaxRatePercent: 35,
    corporateTaxNote: {
      ar: "أرباح أعمال بحسب القطاع حتى 35% في المصادر؛ المحاكاة تستخدم 35% كحد عام — تحقق من سعر قطاعك",
      en: "Business profits by sector up to 35% in sources; simulation uses 35% headline — verify your sector rate",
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
          ar: "النسبة الثابتة 17% على السلع والخدمات الخاضعة في توضيحات ديوان الضرائب الحديثة، مع إعفاءات منصوص عليها.",
          en: "Flat 17% on taxable goods/services in recent Tax Chamber clarifications, with statutory exemptions.",
        },
        {
          ar: "تسجيل وإقرار دوري لدى ديوان الضرائب بحسب حجم النشاط؛ تحقق من المكتب العامل فعلياً بسبب ظروف الحرب.",
          en: "Registration and periodic return with Tax Chamber by activity size; verify the actually operating office due to war conditions.",
        },
        {
          ar: "خصم مدخلات بفواتير ضريبية صحيحة مرتبطة بنشاط خاضع؛ لا تعتمد عتبات قديمة تجاوزها التضخم دون تأكيد.",
          en: "Input deduction with valid tax invoices linked to taxable activity; do not rely on inflation-overtaken old thresholds without confirmation.",
        },
      ],
    },
    {
      id: "income-tax",
      title: {
        ar: "ضريبة الدخل وأرباح الأعمال والزكاة",
        en: "Income, Business Profits & Zakat",
      },
      points: [
        {
          ar: "أرباح أعمال بحسب القطاع حتى 35% في المصادر الضريبية؛ المحاكاة 35% كحد عام ويجب تأكيد سعر القطاع قبل التسعير.",
          en: "Business profits by sector up to 35% in tax sources; simulation 35% headline, confirm sector rate before pricing.",
        },
        {
          ar: "رواتب: أول 30,000 جنيه شهرياً معفاة ثم 5% و10% و15% و20% فوق 100,000 (أمر 457/2022) بعد اشتراك الموظف.",
          en: "Salaries: first SDG 30,000/month exempt, then 5/10/15/20% above 100,000 (Order 457/2022), after employee contribution.",
        },
        {
          ar: "زكاة 2.5% على رواتب/أموال المسلمين عند بلوغ النصاب وشروطها، مستقلة عن ضريبة الدخل.",
          en: "Zakat 2.5% on qualifying Muslim salaries/assets at nisab with conditions, separate from income tax.",
        },
      ],
    },
    {
      id: "payroll-social",
      title: {
        ar: "الرواتب والتأمينات الاجتماعية",
        en: "Payroll & Social Insurance",
      },
      points: [
        {
          ar: "الصندوق الوطني للمعاشات والتأمينات: صاحب العمل 17% والموظف 8% (إجمالي 25%) على أجر الاشتراك، قانون 2016.",
          en: "National Pension & Social Insurance Fund: employer 17%, employee 8% (25% total) on contribution wage, 2016 Act.",
        },
        {
          ar: "الوعاء أساسي وبدلات محددة (غلاء/سكن/ترحيل في مصادر)؛ سقوف قديمة تجاوزها التضخم فأكد الوعاء الحالي محلياً.",
          en: "Base is basic plus specified allowances (cost-of-living/housing/transport in sources); old ceilings are inflation-overtaken, confirm current base locally.",
        },
        {
          ar: "تأمين صحي وطني باشتراكات إضافية بحسب الجهة/عدد العمال في مصادر ISSA — لا تدمجه في 25% دون تأكيد.",
          en: "National health insurance has additional contributions by entity/headcount in ISSA sources — do not merge into 25% without confirmation.",
        },
      ],
    },
    {
      id: "labour-eos",
      title: {
        ar: "قانون العمل ومكافأة نهاية الخدمة",
        en: "Labour Act & End-of-Service Gratuity",
      },
      points: [
        {
          ar: "بعد 3 سنوات متواصلة وعند إنهاء صاحب العمل: شهر أساسي/سنة ل3–10، 1.5 شهر بعد 10، 1.75 بعد 15، بسقف 36 شهراً.",
          en: "After 3 continuous years on employer termination: 1 month basic/year for 3–10, 1.5 after 10, 1.75 after 15, capped at 36 months.",
        },
        {
          ar: "عند الاستقالة نسب متدرجة من المكافأة بحسب سنوات الخدمة (ربع/نصف/ثلاثة أرباع/كاملة).",
          en: "On resignation, graded shares of gratuity by service (quarter/half/three-quarters/full).",
        },
        {
          ar: "إجازة سنوية 20–30 يوماً بحسب الخدمة، ساعات 48 أسبوعياً، ولا نظام حماية أجور موحد.",
          en: "Annual leave 20–30 days by service, 48h/week, no unified wage-protection system.",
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
        ar: "دوري بحسب التسجيل",
        en: "Periodic by registration",
      },
      note: {
        ar: "أكد المكتب العامل فعلياً",
        en: "Confirm operating office",
      },
    },
    {
      item: {
        ar: "ضريبة رواتب",
        en: "Salary tax",
      },
      cadence: {
        ar: "اقتطاع شهري",
        en: "Monthly withholding",
      },
      note: {
        ar: "لديوان الضرائب",
        en: "To Tax Chamber",
      },
    },
    {
      item: {
        ar: "اشتراكات تأمينات",
        en: "Social contributions",
      },
      cadence: {
        ar: "شهري",
        en: "Monthly",
      },
      note: {
        ar: "للصندوق الوطني",
        en: "To National Fund",
      },
    },
    {
      item: {
        ar: "إقرار أرباح سنوي",
        en: "Annual profits return",
      },
      cadence: {
        ar: "سنوي",
        en: "Annual",
      },
      note: {
        ar: "سعر بحسب القطاع",
        en: "Rate by sector",
      },
    },
    {
      item: {
        ar: "زكاة",
        en: "Zakat",
      },
      cadence: {
        ar: "سنوي/شهري للرواتب الخاضعة",
        en: "Annual/monthly for qualifying salaries",
      },
      note: {
        ar: "عند النصاب وشروطه",
        en: "At nisab with conditions",
      },
    },
  ],
};
