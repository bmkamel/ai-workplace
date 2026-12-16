/**
 * Lebanese Republic country pack — remaining-Arab batch. Educational summary
 * with official sources and a review date, not tax advice. Separate file
 * per country; simulation profile drives ERP VAT injection.
 */
import type { CountryPack } from "../country-packs";

export const LEBANON_PACK: CountryPack = {
  code: "LB",
  aliases: ["LB", "LBN", "Lebanon", "لبنان", "الجمهورية اللبنانية"],
  name: {
    ar: "الجمهورية اللبنانية",
    en: "Lebanese Republic",
  },
  currency: {
    code: "LBP",
    symbol: "ل.ل",
  },
  workWeek: {
    ar: "الاثنين–السبت غالباً في كثير من الأعمال، والأحد عطلة",
    en: "Monday–Saturday common in many businesses; Sunday off",
  },
  reviewedAt: "2026-12-16",
  sources: [
    {
      label: "Ministry of Finance",
      url: "https://www.finance.gov.lb",
    },
    {
      label: "National Social Security Fund (CNSS/NSSF)",
      url: "https://www.cnss.gov.lb",
    },
    {
      label: "Lebanese Official Gazette / legislation",
      url: "https://www.legallaw.ul.edu.lb",
    },
  ],
  coaNotes: [
    {
      ar: "التصميم المحاسبي العام اللبناني (مرسوم 4665) بثماني فئات إلزامي التصنيف؛ اربطه بدليل المنصة النموذجي (TVA مدخلات 1150 / مخرجات 2050).",
      en: "Lebanese General Chart of Accounts (Decree 4665), eight classes; map it to BMK model chart (input VAT 1150 / output 2050).",
    },
    {
      ar: "حسابات مستقلة لفروع الضمان الثلاثة وتسوية فرق نهاية الخدمة سنوياً، مع تتبع ليرة/دولار وسعر الصرف الرسمي المعتمد.",
      en: "Separate accounts for the three CNSS branches and annual end-of-service settlement difference, tracking LBP/USD and the official rate used.",
    },
    {
      ar: "رواتب بالدولار تحوّل للضريبة/الضمان بالسعر الرسمي المعتمد (89,500 ل.ل في 2026) — وثّق السعر مع القيد.",
      en: "USD salaries convert for tax/CNSS at the official adopted rate (LBP 89,500 in 2026) — document the rate with the entry.",
    },
  ],
  simulation: {
    vatRatePercent: 11,
    vatInForce: true,
    inputVatAccount: "1150",
    outputVatAccount: "2050",
    corporateTaxRatePercent: 17,
    corporateTaxNote: {
      ar: "17% على أرباح شركات الأموال؛ أنظمة خاصة للهولدنغ والأوفشور",
      en: "17% on capital-company profits; special holding/offshore regimes",
    },
    currencyDecimals: 0,
  },
  sections: [
    {
      id: "vat",
      title: {
        ar: "الضريبة على القيمة المضافة TVA",
        en: "Value Added Tax (TVA)",
      },
      points: [
        {
          ar: "النسبة 11% على معظم العمليات الخاضعة، صفر للصادرات وإعفاءات (مصارف/تأمين/صحة/تعليم وغيرها).",
          en: "11% on most taxable operations, zero-rating for exports and exemptions (banking/insurance/health/education etc.).",
        },
        {
          ar: "حد التسجيل الإلزامي 5 مليارات ل.ل خلال ربع إلى أربعة أرباع متتالية (موازنة 2024)؛ اختياري بشروط أدنى.",
          en: "Mandatory registration above LBP 5bn over one to four consecutive quarters (2024 Budget); voluntary at lower thresholds with conditions.",
        },
        {
          ar: "تصريح فصلي خلال شهر من نهاية الفصل وفق موازنة 2026 مع السداد عبر وزارة المالية.",
          en: "Quarterly return within one month after quarter-end under the 2026 Budget, paid via Ministry of Finance.",
        },
        {
          ar: "فاتورة ضريبية برقم التسجيل، ودفاتر يومية وجرد وأستاذ إلزامية وحفظ السجلات.",
          en: "Tax invoice with registration number; journal, inventory and ledger books and record retention are mandatory.",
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
          ar: "شركات الأموال 17% على الأرباح؛ أرباح بيع أصول ثابتة/أسهم 15% غالباً واقتطاع 10% على توزيعات وفوائد.",
          en: "Capital companies 17% on profits; fixed-asset/share gains commonly 15%; 10% withholding on dividends and interest.",
        },
        {
          ar: "رواتب: شرائح تصاعدية 2%–25% بعد تنزيلات عائلية، ويقتطعها صاحب العمل شهرياً (باب خامس ر5/ر6/ر10).",
          en: "Salaries: progressive 2%–25% after family deductions, withheld monthly by employer (Chapter V R5/R6/R10).",
        },
        {
          ar: "أرباح مهن/مؤسسات فردية بشرائح تصاعدية خاصة؛ هولدنغ وأوفشور بأنظمة خاصة لا نسبة عامة واحدة.",
          en: "Individual business/professional profits have their own progressive bands; holding/offshore have special regimes.",
        },
      ],
    },
    {
      id: "payroll-cnss",
      title: {
        ar: "الرواتب والضمان الاجتماعي CNSS",
        en: "Payroll & CNSS Social Security",
      },
      points: [
        {
          ar: "صاحب العمل نحو 22.5%: مرض/أمومة 8% بسقف، تعويضات عائلية 6% بسقف أدنى، نهاية خدمة 8.5% بلا سقف؛ الموظف 3% مرض/أمومة بسقف.",
          en: "Employer about 22.5%: sickness/maternity 8% capped, family allowances 6% lower cap, end-of-service 8.5% uncapped; employee 3% sickness/maternity capped.",
        },
        {
          ar: "سقوف 2026 المتداولة: مرض/أمومة 120 مليون ل.ل وعائلي 28 مليوناً — تحقق من تعميم CNSS الساري قبل التصريح.",
          en: "2026 ceilings in circulation: sickness/maternity LBP 120m, family LBP 28m — verify the current CNSS circular before filing.",
        },
        {
          ar: "تعويضات عائلية تدفع مع الراتب وتسترد من الضمان؛ تصاريح دخول/خروج أجير وتصريح سنوي بالأجور.",
          en: "Family allowances are paid with salary and recovered from CNSS; entry/exit declarations and annual wage declaration apply.",
        },
      ],
    },
    {
      id: "labour-eos",
      title: {
        ar: "قانون العمل وتعويض نهاية الخدمة",
        en: "Labour Law & End-of-Service Indemnity",
      },
      points: [
        {
          ar: "تعويض نهاية الخدمة عبر CNSS: شهر عن كل سنة على آخر راتب، وصاحب العمل يسوي فرق الاشتراكات المدفوعة سنوياً.",
          en: "End-of-service via CNSS: one month per year on final salary; employer settles the contribution difference annually.",
        },
        {
          ar: "إجازة سنوية 15 يوماً بعد سنة، وساعات 48 أسبوعياً كحد أقصى كقاعدة، وفترة تجربة حتى 3 أشهر.",
          en: "15 days annual leave after one year, max 48h/week as a rule, probation up to 3 months.",
        },
        {
          ar: "صرف تعسفي: تعويض إضافي بحسب سنوات الخدمة وسبب الصرف وإشعار مسبق يتصاعد مع الأقدمية.",
          en: "Abusive dismissal: additional compensation by service/reason, with notice rising with seniority.",
        },
      ],
    },
  ],
  filingCalendar: [
    {
      item: {
        ar: "تصريح TVA الفصلي",
        en: "Quarterly TVA return",
      },
      cadence: {
        ar: "فصلي",
        en: "Quarterly",
      },
      note: {
        ar: "خلال شهر من نهاية الفصل",
        en: "Within one month after quarter",
      },
    },
    {
      item: {
        ar: "ضريبة رواتب (باب خامس)",
        en: "Salary tax (Chapter V)",
      },
      cadence: {
        ar: "اقتطاع شهري وتصاريح دورية",
        en: "Monthly withholding, periodic returns",
      },
      note: {
        ar: "ر5/ر6/ر10 لدى المالية",
        en: "R5/R6/R10 with Finance",
      },
    },
    {
      item: {
        ar: "اشتراكات CNSS",
        en: "CNSS contributions",
      },
      cadence: {
        ar: "شهري/فصلي حسب الحجم",
        en: "Monthly/quarterly by size",
      },
      note: {
        ar: "وفق تعاميم الصندوق",
        en: "Per CNSS circulars",
      },
    },
    {
      item: {
        ar: "تصريح أجور سنوي CNSS",
        en: "CNSS annual wage declaration",
      },
      cadence: {
        ar: "سنوي",
        en: "Annual",
      },
      note: {
        ar: "تسوية نهاية خدمة أيضاً",
        en: "Includes end-of-service settlement",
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
        ar: "بمواعيد وزارة المالية حسب الشكل",
        en: "MoF dates by entity type",
      },
    },
  ],
};
