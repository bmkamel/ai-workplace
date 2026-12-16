/**
 * Republic of Tunisia country pack — remaining-Arab batch. Educational summary
 * with official sources and a review date, not tax advice. Separate file
 * per country; simulation profile drives ERP VAT injection.
 */
import type { CountryPack } from "../country-packs";

export const TUNISIA_PACK: CountryPack = {
  code: "TN",
  aliases: ["TN", "TUN", "Tunisia", "تونس", "الجمهورية التونسية"],
  name: {
    ar: "الجمهورية التونسية",
    en: "Republic of Tunisia",
  },
  currency: {
    code: "TND",
    symbol: "د.ت",
  },
  workWeek: {
    ar: "الاثنين–السبت في نظام 48 ساعة، أو الاثنين–الجمعة في نظام 40 ساعة",
    en: "Monday–Saturday in 48h regime, or Monday–Friday in 40h regime",
  },
  reviewedAt: "2026-12-16",
  sources: [
    {
      label: "Ministry of Finance",
      url: "https://www.finances.gov.tn",
    },
    {
      label: "CNSS",
      url: "https://www.cnss.tn",
    },
    {
      label: "Ministry of Social Affairs",
      url: "https://www.social.gov.tn",
    },
  ],
  coaNotes: [
    {
      ar: "المخطط المحاسبي التونسي ومعايير NCT إلزامية التصنيف؛ اربط حسابات TVA (أداء على القيمة المضافة) بدليل المنصة 1150/2050.",
      en: "Tunisian chart of accounts and NCT standards are mandatory classification; map TVA accounts to BMK 1150/2050.",
    },
    {
      ar: "الدينار بثلاث خانات (مليم)؛ حسابات مستقلة لـCNSS وTFP وFOPROLOS وحوادث الشغل بحسب القطاع.",
      en: "TND has three decimals (millime); separate CNSS, TFP, FOPROLOS and work-accident accounts by sector.",
    },
    {
      ar: "فوترة إلكترونية عبر منظومة El Fatoora للفئات الملزمة؛ اربط مرجع الفاتورة الإلكترونية بالقيد.",
      en: "E-invoicing via El Fatoora for obligated categories; link e-invoice reference to the journal.",
    },
  ],
  simulation: {
    vatRatePercent: 19,
    vatInForce: true,
    inputVatAccount: "1150",
    outputVatAccount: "2050",
    corporateTaxRatePercent: 20,
    corporateTaxNote: {
      ar: "20% عامة من 2025؛ 10% أنشطة مخفضة ونسب أعلى بنوك/طاقة/اتصالات",
      en: "20% general from 2025; 10% reduced activities, higher banks/energy/telecom",
    },
    currencyDecimals: 3,
  },
  sections: [
    {
      id: "vat",
      title: {
        ar: "الأداء على القيمة المضافة TVA",
        en: "Value Added Tax (TVA)",
      },
      points: [
        {
          ar: "النسبة العامة 19%، ومخفضة 13% و7% لسلع وخدمات محددة، وصفر/إعفاءات لصادرات وأنشطة منصوص عليها.",
          en: "General rate 19%, reduced 13% and 7% for specified goods/services, zero/exemptions for exports and listed activities.",
        },
        {
          ar: "تصريح شهري للأداء على القيمة المضافة ضمن التصريح الشهري الموحد غالباً حتى يوم 28 من الشهر التالي للشركات.",
          en: "Monthly TVA within the unified monthly declaration, commonly by the 28th of following month for companies.",
        },
        {
          ar: "خصم TVA على المدخلات بفواتير قانونية مرتبطة بنشاط خاضع، مع قيود على بنود محددة.",
          en: "Input TVA deduction with lawful invoices linked to taxable activity, with restrictions on specified items.",
        },
        {
          ar: "فوترة إلكترونية El Fatoora تتوسع إلزامياً بحسب الفئات؛ تحقق من إدراج نشاطك قبل الاعتماد على تاريخ عام.",
          en: "El Fatoora e-invoicing expands by category; check whether your activity is listed rather than relying on a general date.",
        },
      ],
    },
    {
      id: "income-tax",
      title: {
        ar: "الضريبة على الشركات والدخل IRPP",
        en: "Corporate Tax & IRPP",
      },
      points: [
        {
          ar: "شركات 20% عامة من 2025؛ 10% لأنشطة مخفضة و35%–40% لقطاعات كطاقة واتصالات وبنوك وتأمين.",
          en: "Companies 20% general from 2025; 10% reduced activities and 35%–40% for energy/telecom/banks/insurance.",
        },
        {
          ar: "رواتب IRPP: 0% حتى 5,000 دينار سنوياً ثم شرائح حتى 40% فوق 70,000، بعد CNSS وخصم مصاريف 10% بسقف، + مساهمة تضامن اجتماعي.",
          en: "Salary IRPP: 0% to TND 5,000/year then bands to 40% above 70,000, after CNSS and capped 10% expenses deduction, plus social solidarity contribution.",
        },
        {
          ar: "اقتطاع شهري 1/12 من الضريبة السنوية التقديرية وتسوية/تصريح سنوي.",
          en: "Monthly withholding of 1/12 of estimated annual tax with annual settlement/return.",
        },
      ],
    },
    {
      id: "payroll-cnss",
      title: {
        ar: "الرواتب والضمان الاجتماعي CNSS",
        en: "Payroll & CNSS",
      },
      points: [
        {
          ar: "CNSS أساسي: صاحب العمل 16.57% والموظف 9.18%، تضاف مساهمة 0.5% من قانون مالية 2025 في مصادر حديثة (17.07%/9.68%).",
          en: "Base CNSS: employer 16.57%, employee 9.18%, plus 0.5% from 2025 Finance Law in recent sources (17.07%/9.68%).",
        },
        {
          ar: "إضافات صاحب عمل: تكوين مهني TFP 2% (1% صناعة تحويلية)، FOPROLOS سكن 1%، حوادث شغل 0.4%–4% بحسب القطاع.",
          en: "Employer add-ons: vocational training TFP 2% (1% manufacturing), FOPROLOS housing 1%, work accidents 0.4%–4% by sector.",
        },
        {
          ar: "لا سقف عام لوعاء CNSS؛ تصريح ودفع فصلي غالباً للاشتراكات بمواعيد الصندوق.",
          en: "No general CNSS wage cap; contributions commonly declared/paid quarterly on Fund dates.",
        },
      ],
    },
    {
      id: "labour-eos",
      title: {
        ar: "مجلة الشغل ومكافأة نهاية الخدمة",
        en: "Labour Code & End-of-Service Bonus",
      },
      points: [
        {
          ar: "مكافأة نهاية خدمة عند الطرد بعد التجربة (دون خطأ فادح): يوم أجر عن كل شهر خدمة بسقف 3 أشهر.",
          en: "End-of-service bonus on dismissal after probation (no serious misconduct): one day's pay per month of service, capped at 3 months.",
        },
        {
          ar: "تعويض طرد تعسفي إضافي من شهر إلى شهرين عن كل سنة بسقف 3 سنوات بحسب القضاء/الاتفاقيات.",
          en: "Additional abusive-dismissal damages of 1–2 months per year capped at 3 years per courts/agreements.",
        },
        {
          ar: "إجازة يوم عمل عن كل شهر (12 سنوياً) تزيد بالأقدمية، ساعات 48 أو 40 بحسب النظام/الاتفاقية، وعقد غير محدد هو الأصل من 2025.",
          en: "Leave one working day per month (12/year) rising with seniority; 48h or 40h by regime/agreement; permanent contract is the norm from 2025.",
        },
      ],
    },
  ],
  filingCalendar: [
    {
      item: {
        ar: "تصريح شهري موحد TVA/اقتطاعات",
        en: "Unified monthly TVA/withholding",
      },
      cadence: {
        ar: "شهري",
        en: "Monthly",
      },
      note: {
        ar: "حتى 28 من التالي للشركات غالباً",
        en: "Commonly by 28th next month for companies",
      },
    },
    {
      item: {
        ar: "اشتراكات CNSS",
        en: "CNSS contributions",
      },
      cadence: {
        ar: "فصلي غالباً",
        en: "Usually quarterly",
      },
      note: {
        ar: "بمواعيد الصندوق",
        en: "Fund dates",
      },
    },
    {
      item: {
        ar: "تصريح IRPP/شركات سنوي",
        en: "Annual IRPP/company return",
      },
      cadence: {
        ar: "سنوي",
        en: "Annual",
      },
      note: {
        ar: "بمواعيد وزارة المالية",
        en: "Finance Ministry dates",
      },
    },
    {
      item: {
        ar: "فوترة El Fatoora",
        en: "El Fatoora e-invoicing",
      },
      cadence: {
        ar: "عند الفاتورة للفئات الملزمة",
        en: "Per invoice if obligated",
      },
      note: {
        ar: "تحقق من الفئة",
        en: "Check category",
      },
    },
    {
      item: {
        ar: "إقفال ورواتب",
        en: "Close & payroll",
      },
      cadence: {
        ar: "شهري",
        en: "Monthly",
      },
      note: {
        ar: "اتفاقية قطاعية قد تزيد الحقوق",
        en: "Sector agreement may add rights",
      },
    },
  ],
};
