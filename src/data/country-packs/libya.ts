/**
 * State of Libya country pack — remaining-Arab batch. Educational summary
 * with official sources and a review date, not tax advice. Separate file
 * per country; simulation profile drives ERP VAT injection.
 */
import type { CountryPack } from "../country-packs";

export const LIBYA_PACK: CountryPack = {
  code: "LY",
  aliases: ["LY", "LBY", "Libya", "ليبيا", "دولة ليبيا"],
  name: {
    ar: "دولة ليبيا",
    en: "State of Libya",
  },
  currency: {
    code: "LYD",
    symbol: "د.ل",
  },
  workWeek: {
    ar: "الأحد–الخميس غالباً، عطلة الجمعة والسبت",
    en: "Sunday–Thursday for most; Fri–Sat weekend",
  },
  reviewedAt: "2026-12-16",
  sources: [
    {
      label: "Tax Authority",
      url: "https://www.tax.gov.ly",
    },
    {
      label: "Social Security Fund",
      url: "https://www.ssf.ly",
    },
    {
      label: "Ministry of Finance",
      url: "https://www.finance.gov.ly",
    },
  ],
  coaNotes: [
    {
      ar: "لا VAT عامة فلا حسابات 1150/2050 في المحاكاة؛ حسابات مستقلة لدمغة العقود وضرائب إنتاج/جمارك بحسب النشاط.",
      en: "No general VAT, so no 1150/2050 in simulation; separate accounts for contract stamp duty and production/customs taxes by activity.",
    },
    {
      ar: "الدينار بثلاث خانات عشرية (درهم)؛ قوائم وفق معايير ليبية/IFRS بحسب الشكل والجهة الرقابية.",
      en: "LYD has three decimals (dirham); Libyan standards/IFRS by entity/regulator.",
    },
    {
      ar: "ازدواج إدارات شرق/غرب قد يغير مكتب التسجيل والإجراءات؛ وثّق الجهة المختصة بموقع التشغيل.",
      en: "East/west administrations may change registration office/procedures; document the competent authority for the operating location.",
    },
  ],
  simulation: {
    vatRatePercent: 0,
    vatInForce: false,
    inputVatAccount: null,
    outputVatAccount: null,
    corporateTaxRatePercent: 20,
    corporateTaxNote: {
      ar: "20% ثابتة على أرباح الشركات (قانون 7/2010 مادة 70)",
      en: "Flat 20% on company profits (Law 7/2010 Art. 70)",
    },
    currencyDecimals: 3,
  },
  sections: [
    {
      id: "vat",
      title: {
        ar: "لا ضريبة قيمة مضافة",
        en: "No Value Added Tax",
      },
      points: [
        {
          ar: "لا VAT ولا ضريبة مبيعات عامة في المحاكاة (0% وبلا قيد 1150/2050).",
          en: "No VAT or general sales tax in simulation (0%, no 1150/2050 posting).",
        },
        {
          ar: "ضرائب غير مباشرة رئيسية: جمارك ودمغة (عقود توريد/مقاولات/خدمات غالباً 1%) وضرائب إنتاج لسلع محددة.",
          en: "Main indirect taxes: customs, stamp duty (supply/contracting/service contracts commonly 1%) and production taxes on specified goods.",
        },
        {
          ar: "لا خصم مدخلات؛ الدمغة والجمارك تعالج كتكلفة/أصل بحسب طبيعة العملية والمعيار المحاسبي.",
          en: "No input deduction; stamp/customs treated as cost/asset by transaction nature and accounting standard.",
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
          ar: "شركات 20% ثابتة على الربح الخاضع (قانون 7/2010)؛ تجار/مهن حرة 15% وصناعة/حرف 10% للأفراد.",
          en: "Companies flat 20% on taxable profit (Law 7/2010); individual traders/professions 15%, industry/crafts 10%.",
        },
        {
          ar: "رواتب: إعفاء شخصي 1,800 دينار سنوياً للأعزب (2,400 متزوج +300 لكل طفل) ثم 5% على أول 12,000 خاضعة و10% فوقها.",
          en: "Salaries: personal exemption LYD 1,800/year single (2,400 married +300/child), then 5% on first 12,000 taxable and 10% above.",
        },
        {
          ar: "ضريبة الجهاد ألغيت عملياً من يوليو 2025 بعد حكم عدم دستورية — لا تقتطعها في رواتب/شركات جديدة.",
          en: "Jihad tax withdrawn from July 2025 after unconstitutionality ruling — do not deduct it in new payroll/company tax.",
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
          ar: "صندوق الضمان منذ يونيو 2022: جهة ليبية صاحب عمل 14.35% وموظف 5.125% وخزانة 1.025%؛ شركة أجنبية صاحب عمل 15.375% وموظف 5.125%.",
          en: "Social Security Fund since June 2022: Libyan employer 14.35%, employee 5.125%, treasury 1.025%; foreign employer 15.375%, employee 5.125%.",
        },
        {
          ar: "إضافة 1% صندوق تضامن اجتماعي على الموظف تورد مع ضريبة الرواتب؛ أكد النسب لدى الصندوق قبل التشغيل.",
          en: "Plus 1% Social Solidarity Fund on employee remitted with salary tax; confirm rates with the Fund before payroll.",
        },
        {
          ar: "حد أدنى للأجور 1,000 دينار شهرياً في مصادر حديثة؛ لا سقف اشتراك مذكور في القاعدة العامة.",
          en: "Minimum wage LYD 1,000/month in recent sources; no contribution ceiling stated in the general rule.",
        },
      ],
    },
    {
      id: "labour-eos",
      title: {
        ar: "قانون علاقات العمل ونهاية الخدمة",
        en: "Labour Relations Law & End of Service",
      },
      points: [
        {
          ar: "غير الليبي غير المشمول بضمان: نصف شهر عن كل سنة من أول 5 سنوات وشهر بعدها (قانون 12/2010 مادة 78).",
          en: "Non-Libyan not covered by social security: half month per year for first 5 years, one month thereafter (Law 12/2010 Art. 78).",
        },
        {
          ar: "إجازة سنوية 30 يوماً (45 عند سن 50 أو 20 سنة خدمة)، ساعات 48 أسبوعياً، وإشعار 30 يوماً على الأقل للعقد غير محدد.",
          en: "Annual leave 30 days (45 at age 50 or 20 years' service), 48h/week, at least 30 days' notice for open-ended contracts.",
        },
        {
          ar: "المشمول بالضمان حقه معاش الصندوق؛ فصل غير مبرر تعويضه قضائي بلا معادلة ثابتة عامة.",
          en: "Insured staff get Fund pension; unjustified dismissal compensation is court-set with no general fixed formula.",
        },
      ],
    },
  ],
  filingCalendar: [
    {
      item: {
        ar: "ضريبة رواتب وتضامن",
        en: "Salary & solidarity tax",
      },
      cadence: {
        ar: "اقتطاع شهري",
        en: "Monthly withholding",
      },
      note: {
        ar: "توريد لمصلحة الضرائب",
        en: "Remit to Tax Authority",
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
        ar: "لصندوق الضمان الاجتماعي",
        en: "To Social Security Fund",
      },
    },
    {
      item: {
        ar: "دمغة عقود",
        en: "Contract stamp duty",
      },
      cadence: {
        ar: "عند التعاقد/الدفع",
        en: "On contracting/payment",
      },
      note: {
        ar: "بحسب نوع العقد",
        en: "By contract type",
      },
    },
    {
      item: {
        ar: "إقرار شركات سنوي",
        en: "Annual company return",
      },
      cadence: {
        ar: "سنوي",
        en: "Annual",
      },
      note: {
        ar: "خلال شهر من اعتماد الحسابات وبحد أقصى 4 أشهر من نهاية السنة",
        en: "Within one month of approving accounts, max 4 months after year-end",
      },
    },
    {
      item: {
        ar: "إقفال رواتب",
        en: "Payroll close",
      },
      cadence: {
        ar: "شهري",
        en: "Monthly",
      },
      note: {
        ar: "تحقق من إدارة المنطقة",
        en: "Verify regional administration",
      },
    },
  ],
};
