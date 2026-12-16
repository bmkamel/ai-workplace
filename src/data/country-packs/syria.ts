/**
 * Syrian Arab Republic country pack — remaining-Arab batch. Educational summary
 * with official sources and a review date, not tax advice. Separate file
 * per country; simulation profile drives ERP VAT injection.
 */
import type { CountryPack } from "../country-packs";

export const SYRIA_PACK: CountryPack = {
  code: "SY",
  aliases: ["SY", "SYR", "Syria", "سوريا", "الجمهورية العربية السورية"],
  name: {
    ar: "الجمهورية العربية السورية",
    en: "Syrian Arab Republic",
  },
  currency: {
    code: "SYP",
    symbol: "ل.س",
  },
  workWeek: {
    ar: "الأحد–الخميس غالباً في الدوائر، وكثير من الخاص السبت أيضاً",
    en: "Sunday–Thursday public sector; many private firms also Saturday",
  },
  reviewedAt: "2026-12-16",
  sources: [
    {
      label: "General Commission for Taxes and Fees",
      url: "https://syriantax.gov.sy",
    },
    {
      label: "General Organization for Social Insurance",
      url: "https://taminat.sy",
    },
    {
      label: "Ministry of Finance",
      url: "https://mof.gov.sy",
    },
  ],
  coaNotes: [
    {
      ar: "النظام المحاسبي الموحد مرجع للقطاع العام وكثير من الشركات؛ اربطه بدليل المنصة النموذجي دون حسابات VAT لأن لا VAT عامة.",
      en: "Unified Accounting System is the reference for public sector and many companies; map to BMK model chart with no VAT accounts as no general VAT.",
    },
    {
      ar: "حسابات مستقلة لرسم الإنفاق الاستهلاكي على السلع/الخدمات المدرجة فقط، وللتأمينات وضريبة الرواتب.",
      en: "Separate accounts for consumer-spending levy on listed goods/services only, social insurance and salary tax.",
    },
    {
      ar: "الليرة الجديدة من 2026: 100 ليرة قديمة = ليرة جديدة؛ وثّق وحدة القياس في كل قيد وتقرير مقارن.",
      en: "New pound from 2026: 100 old = 1 new; document the unit in every entry and comparative report.",
    },
  ],
  simulation: {
    vatRatePercent: 0,
    vatInForce: false,
    inputVatAccount: null,
    outputVatAccount: null,
    corporateTaxRatePercent: 20,
    corporateTaxNote: {
      ar: "20% لمعظم الشركات المحدودة/المساهمة في مصادر 2026؛ مصارف 25% ونفط/غاز 35% وإصلاح ضريبي قيد التطبيق — تحقق رسمياً",
      en: "20% for most LLCs/joint-stock in 2026 sources; banks 25%, oil/gas 35%, tax reform in transition — verify officially",
    },
    currencyDecimals: 0,
  },
  sections: [
    {
      id: "vat",
      title: {
        ar: "لا ضريبة قيمة مضافة — رسم إنفاق استهلاكي",
        en: "No VAT — Consumer Spending Levy",
      },
      points: [
        {
          ar: "لا VAT عامة في المحاكاة (0% وبلا قيد 1150/2050)؛ رسم الإنفاق الاستهلاكي يفرض على سلع وخدمات مدرجة بنسب متفاوتة.",
          en: "No general VAT in simulation (0%, no 1150/2050 posting); consumer-spending levy applies to listed goods/services at varying rates.",
        },
        {
          ar: "مشروع ضريبة مبيعات/إصلاح ضريبي معلن في 2026 لا يطبق في المحاكاة حتى صدور نص نافذ وتعليمات تنفيذية.",
          en: "Announced 2026 sales-tax/tax reform is not applied in simulation until enacted with executive instructions.",
        },
        {
          ar: "راجع جدول الرسم للنشاط قبل التسعير؛ لا تعامل الرسم كضريبة مدخلات قابلة للخصم كـVAT.",
          en: "Check the levy schedule for your activity before pricing; do not treat it as deductible input VAT.",
        },
      ],
    },
    {
      id: "income-tax",
      title: {
        ar: "ضريبة الدخل والأرباح",
        en: "Income & Profits Tax",
      },
      points: [
        {
          ar: "شركات: مصادر 2026 تشير إلى 20% لمعظم المحدودة/المساهمة، 25% مصارف/تأمين، 35% نفط/غاز، قبل إضافات محلية محتملة — تحقق من الهيئة.",
          en: "Companies: 2026 sources indicate 20% most LLCs/joint-stock, 25% banks/insurance, 35% oil/gas, before possible local additions — verify with the Commission.",
        },
        {
          ar: "رواتب: شرائح شهرية 5%–15% فوق حد معفى يساوي الحد الأدنى للأجور في تعليمات 2026، واقتطاع شهري من صاحب العمل.",
          en: "Salaries: monthly 5%–15% bands above an exempt minimum equal to minimum wage in 2026 instructions, withheld monthly.",
        },
        {
          ar: "أرباح حقيقية للأفراد/شركات الأشخاص بشرائح تصاعدية؛ تصريح سنوي مصدق من محاسب قانوني للفئات الملزمة.",
          en: "Real-profits individuals/partnerships have progressive bands; annual return certified by a licensed accountant where required.",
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
          ar: "التأمينات: صاحب العمل 17.1% (14.1 شيخوخة/عجز/وفاة شاملة إدارة + 3 إصابات) والموظف 7%، قانون 92/1959 وتعديلاته.",
          en: "Social insurance: employer 17.1% (14.1 old-age/disability/death incl. admin + 3 injury), employee 7%, Law 92/1959 as amended.",
        },
        {
          ar: "وعاء الاشتراك بحدين أدنى/أقصى يراجعان بقرارات (12,560 إلى 211,400 ليرة جديدة من يونيو 2026 في مصادر حديثة).",
          en: "Contribution wage has floor/ceiling revised by decisions (SYP 12,560–211,400 new from June 2026 in recent sources).",
        },
        {
          ar: "الاشتراكات تستحق خلال أول 15 يوماً من الشهر التالي؛ سجل العامل من بدء العمل.",
          en: "Contributions due within first 15 days of following month; register workers from start of work.",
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
          ar: "المؤمن عليه حقه معاش/تعويض تأمينات؛ غير المؤمن: أجر شهر عن كل سنة خدمة تناسبياً (قانون العمل 17/2010).",
          en: "Insured staff get insurance pension/lump sum; uninsured: one month per year pro-rata (Labour Law 17/2010).",
        },
        {
          ar: "فصل غير مبرر: أجر شهران عن كل سنة خدمة بسقف قانوني، وإشعار خطي شهران للعقود غير محددة المدة كقاعدة.",
          en: "Unjustified dismissal: two months per year subject to statutory cap; two months' written notice for open-ended contracts as a rule.",
        },
        {
          ar: "إجازة سنوية 14 يوم عمل، 21 بعد 5 سنوات، 30 بعد 10 سنوات أو سن 50؛ ساعات 48 أسبوعياً.",
          en: "Annual leave 14 working days, 21 after 5 years, 30 after 10 years or age 50; 48h/week.",
        },
      ],
    },
  ],
  filingCalendar: [
    {
      item: {
        ar: "ضريبة رواتب مقتطعة",
        en: "Withheld salary tax",
      },
      cadence: {
        ar: "شهري",
        en: "Monthly",
      },
      note: {
        ar: "توريد للهيئة بمواعيدها",
        en: "Remitted on Commission dates",
      },
    },
    {
      item: {
        ar: "اشتراكات تأمينات",
        en: "Social insurance contributions",
      },
      cadence: {
        ar: "شهري",
        en: "Monthly",
      },
      note: {
        ar: "أول 15 يوماً من التالي",
        en: "First 15 days of next month",
      },
    },
    {
      item: {
        ar: "رسم إنفاق استهلاكي",
        en: "Consumer-spending levy",
      },
      cadence: {
        ar: "شهري للأنشطة المدرجة",
        en: "Monthly for listed activities",
      },
      note: {
        ar: "بيان وسداد وفق الجدول",
        en: "Return/payment per schedule",
      },
    },
    {
      item: {
        ar: "تصريح أرباح سنوي",
        en: "Annual profits return",
      },
      cadence: {
        ar: "سنوي",
        en: "Annual",
      },
      note: {
        ar: "مصدق للفئات الملزمة",
        en: "Certified where required",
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
        ar: "ممارسة مهنية",
        en: "Professional practice",
      },
    },
  ],
};
