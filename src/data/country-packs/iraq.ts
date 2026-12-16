/**
 * Republic of Iraq country pack — remaining-Arab batch. Educational summary
 * with official sources and a review date, not tax advice. Separate file
 * per country; simulation profile drives ERP VAT injection.
 */
import type { CountryPack } from "../country-packs";

export const IRAQ_PACK: CountryPack = {
  code: "IQ",
  aliases: ["IQ", "IRQ", "Iraq", "العراق", "جمهورية العراق"],
  name: {
    ar: "جمهورية العراق",
    en: "Republic of Iraq",
  },
  currency: {
    code: "IQD",
    symbol: "د.ع",
  },
  workWeek: {
    ar: "الأحد–الخميس غالباً، عطلة الجمعة والسبت",
    en: "Sunday–Thursday for most; Fri–Sat weekend",
  },
  reviewedAt: "2026-12-16",
  sources: [
    {
      label: "General Commission of Taxes",
      url: "https://tax.mof.gov.iq",
    },
    {
      label: "Workers' Retirement & Social Security Department",
      url: "https://rss.gov.iq",
    },
    {
      label: "Ministry of Labour and Social Affairs",
      url: "https://www.molsa.gov.iq",
    },
  ],
  coaNotes: [
    {
      ar: "النظام المحاسبي الموحد العراقي مرجع إلزامي لكثير من الجهات؛ اربطه بدليل المنصة دون حسابات VAT عامة.",
      en: "Iraqi Unified Accounting System is mandatory reference for many entities; map to BMK chart with no general VAT accounts.",
    },
    {
      ar: "حسابات مستقلة لضرائب مبيعات قطاعية محددة (فنادق/مطاعم/اتصالات وغيرها) لا تخلط بضريبة قيمة مضافة عامة.",
      en: "Separate accounts for specified sector sales taxes (hotels/restaurants/telecom etc.), not a general VAT.",
    },
    {
      ar: "فرّق العراق الاتحادي عن إقليم كوردستان في الضريبة والضمان والتسجيل داخل دليل الحسابات والتقارير.",
      en: "Distinguish federal Iraq from Kurdistan Region for tax, social security and registration in COA and reports.",
    },
  ],
  simulation: {
    vatRatePercent: 0,
    vatInForce: false,
    inputVatAccount: null,
    outputVatAccount: null,
    corporateTaxRatePercent: 15,
    corporateTaxNote: {
      ar: "15% عامة؛ 35% لشركات نفط/غاز أجنبية في عقود محددة",
      en: "15% general; 35% for foreign oil/gas companies under specified contracts",
    },
    currencyDecimals: 0,
  },
  sections: [
    {
      id: "vat",
      title: {
        ar: "لا VAT عامة — ضرائب قطاعية",
        en: "No General VAT — Sector Taxes",
      },
      points: [
        {
          ar: "لا ضريبة قيمة مضافة عامة في المحاكاة (0% وبلا قيد 1150/2050).",
          en: "No general VAT in simulation (0%, no 1150/2050 posting).",
        },
        {
          ar: "ضرائب مبيعات على قطاعات محددة بنسب خاصة (مثل فنادق/مطاعم درجة أولى واتصالات وسيارات وتذاكر) — راجع جدول النشاط.",
          en: "Sales taxes on specified sectors at special rates (e.g. first-class hotels/restaurants, telecom, cars, tickets) — check your activity schedule.",
        },
        {
          ar: "لا خصم مدخلات VAT؛ عالج الضريبة القطاعية كمصروف/التزام بحسب طبيعتها القانونية.",
          en: "No input-VAT deduction; treat sector tax as expense/liability per its legal nature.",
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
          ar: "شركات 15% عامة على الدخل الخاضع؛ نسب أعلى لعقود نفط/غاز أجنبية محددة (35%).",
          en: "Companies 15% general on taxable income; higher for specified foreign oil/gas contracts (35%).",
        },
        {
          ar: "رواتب اتحادية: سماحات سنوية وشرائح 3% و5% و10% و15% فوق مليون دينار سنوياً بعد السماحات؛ كوردستان 5% مقطوعة فوق حد شهري.",
          en: "Federal salaries: annual allowances and 3/5/10/15% bands above IQD 1m/year after allowances; Kurdistan flat 5% above a monthly threshold.",
        },
        {
          ar: "اقتطاع شهري وتوريد خلال 15 يوماً من نهاية الشهر للهيئة العامة للضرائب.",
          en: "Monthly withholding remitted within 15 days after month-end to the General Commission of Taxes.",
        },
      ],
    },
    {
      id: "payroll-social",
      title: {
        ar: "الرواتب والتقاعد والضمان الاجتماعي",
        en: "Payroll, Retirement & Social Security",
      },
      points: [
        {
          ar: "قانون 18/2023 اتحادياً: صاحب العمل 12% والموظف 5%؛ نفط/غاز صاحب العمل 25%، والدولة تضيف 8% للعراقي يتحملها صاحب العمل عن الأجنبي.",
          en: "Federal Law 18/2023: employer 12%, employee 5%; oil/gas employer 25%; state adds 8% for Iraqis, employer bears it for foreigners.",
        },
        {
          ar: "وعاء الاشتراك لا يقل عن الحد الأدنى للأجور (350,000 دينار) ولا يزيد على خمسة أمثاله كقاعدة اتحادية.",
          en: "Contribution base floor is minimum wage (IQD 350,000) capped at five times it as federal rule.",
        },
        {
          ar: "كوردستان بنظام ضمان منفصل (12%/5% غالباً) وتسجيل من أول يوم — لا تطبق قاعدة اتحادية تلقائياً.",
          en: "Kurdistan has a separate social system (commonly 12%/5%) with day-one registration — do not auto-apply federal rules.",
        },
      ],
    },
    {
      id: "labour-eos",
      title: {
        ar: "قانون العمل ومكافأة نهاية الخدمة",
        en: "Labour Law & End-of-Service Gratuity",
      },
      points: [
        {
          ar: "مكافأة نهاية خدمة أجر أسبوعين عن كل سنة خدمة (قانون العمل 37/2015 مادة 45) بشروط واستثناءات الفصل التأديبي.",
          en: "End-of-service gratuity of two weeks' wage per year (Labour Law 37/2015 Art. 45), with conditions/disciplinary exceptions.",
        },
        {
          ar: "إجازة سنوية 21 يوماً بعد سنة (30 للأعمال المرهقة/الخطرة)، وساعات 48 أسبوعياً.",
          en: "Annual leave 21 days after one year (30 for arduous/hazardous work); 48h/week.",
        },
        {
          ar: "تفاعل مكافأة صاحب العمل مع مستحقات صندوق الضمان عند التقاعد/ترك العمل يحتاج تأكيداً قانونياً محلياً.",
          en: "Interaction of employer gratuity with social-fund benefits on retirement/leaving needs local legal confirmation.",
        },
      ],
    },
  ],
  filingCalendar: [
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
        ar: "خلال 15 يوماً من نهاية الشهر",
        en: "Within 15 days after month-end",
      },
    },
    {
      item: {
        ar: "اشتراكات ضمان",
        en: "Social contributions",
      },
      cadence: {
        ar: "شهري",
        en: "Monthly",
      },
      note: {
        ar: "لدائرة التقاعد والضمان",
        en: "To Retirement & Social Security Dept",
      },
    },
    {
      item: {
        ar: "ضرائب قطاعية",
        en: "Sector sales taxes",
      },
      cadence: {
        ar: "حسب النشاط",
        en: "By activity",
      },
      note: {
        ar: "جداول خاصة لا VAT",
        en: "Special schedules, not VAT",
      },
    },
    {
      item: {
        ar: "إقرار ضريبة دخل شركات",
        en: "Corporate income-tax return",
      },
      cadence: {
        ar: "سنوي",
        en: "Annual",
      },
      note: {
        ar: "بمواعيد الهيئة",
        en: "Commission dates",
      },
    },
    {
      item: {
        ar: "تسجيل عمال جدد",
        en: "New-worker registration",
      },
      cadence: {
        ar: "عند بدء العمل",
        en: "At start of work",
      },
      note: {
        ar: "اتحادي/كوردستان بحسب الموقع",
        en: "Federal/Kurdistan by location",
      },
    },
  ],
};
