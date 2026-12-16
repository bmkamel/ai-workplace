/**
 * People's Democratic Republic of Algeria country pack — remaining-Arab batch. Educational summary
 * with official sources and a review date, not tax advice. Separate file
 * per country; simulation profile drives ERP VAT injection.
 */
import type { CountryPack } from "../country-packs";

export const ALGERIA_PACK: CountryPack = {
  code: "DZ",
  aliases: ["DZ", "DZA", "Algeria", "الجزائر", "الجمهورية الجزائرية"],
  name: {
    ar: "الجمهورية الجزائرية الديمقراطية الشعبية",
    en: "People's Democratic Republic of Algeria",
  },
  currency: {
    code: "DZD",
    symbol: "د.ج",
  },
  workWeek: {
    ar: "الأحد–الخميس غالباً، عطلة الجمعة والسبت",
    en: "Sunday–Thursday for most; Fri–Sat weekend",
  },
  reviewedAt: "2026-12-16",
  sources: [
    {
      label: "General Directorate of Taxes (DGI)",
      url: "https://www.mfdgi.gov.dz",
    },
    {
      label: "CNAS",
      url: "https://www.cnas.dz",
    },
    {
      label: "Ministry of Labour",
      url: "https://www.mtess.gov.dz",
    },
  ],
  coaNotes: [
    {
      ar: "النظام المحاسبي المالي SCF إلزامي ومتقارب مع IFRS؛ اربط حسابات TVA بدليل المنصة 1150/2050.",
      en: "Financial Accounting System (SCF) is mandatory and IFRS-converged; map TVA accounts to BMK 1150/2050.",
    },
    {
      ar: "حسابات مستقلة لـCNAS وIRG أجور وIBS ورسم النشاط/التضامن المحلي بحسب قانون المالية الساري.",
      en: "Separate CNAS, salary IRG, IBS and local activity/solidarity tax accounts per current Finance Law.",
    },
    {
      ar: "تصريحات جباية-تك/مساهمة-تك إلكترونية؛ احتفظ بمرجع G50 مع قيد الرواتب والضريبة.",
      en: "Jibayatic/Moussahamtak e-declarations; keep G50 reference with payroll/tax entry.",
    },
  ],
  simulation: {
    vatRatePercent: 19,
    vatInForce: true,
    inputVatAccount: "1150",
    outputVatAccount: "2050",
    corporateTaxRatePercent: 26,
    corporateTaxNote: {
      ar: "IBS: 19% إنتاج، 23% بناء/أشغال وسياحة، 26% أنشطة أخرى — المحاكاة 26% عامة",
      en: "IBS: 19% production, 23% construction/public works & tourism, 26% other — simulation uses 26% general",
    },
    currencyDecimals: 2,
  },
  sections: [
    {
      id: "vat",
      title: {
        ar: "الرسم على القيمة المضافة TVA",
        en: "Value Added Tax (TVA)",
      },
      points: [
        {
          ar: "النسبة العادية 19% ومخفضة 9% لسلع وخدمات محددة، وإعفاءات/صفر لصادرات وأنشطة منصوص عليها.",
          en: "Standard 19%, reduced 9% for specified goods/services, exemptions/zero for exports and listed activities.",
        },
        {
          ar: "تصريح شهري G50 وسداد TVA واقتطاعات الأجور حتى يوم 20 من الشهر التالي غالباً.",
          en: "Monthly G50 declaration and payment of TVA/salary withholding commonly by the 20th of following month.",
        },
        {
          ar: "خصم TVA المدخلات بفواتير قانونية ورقم تعريف جبائي، مع قواعد آجال واستثناءات.",
          en: "Input TVA deduction with lawful invoices and tax ID, subject to timing rules/exclusions.",
        },
        {
          ar: "رقم تعريف جبائي NIF وفاتورة مطابقة لشروط الفوترة؛ تكامل ERP مع بوابات DGI عند الإلزام.",
          en: "Tax ID (NIF) and compliant invoicing; ERP integration with DGI portals where mandated.",
        },
      ],
    },
    {
      id: "income-tax",
      title: {
        ar: "الضريبة على أرباح الشركات IBS والدخل IRG",
        en: "IBS Corporate Tax & IRG",
      },
      points: [
        {
          ar: "IBS بحسب النشاط: 19% إنتاج، 23% بناء وأشغال عمومية وسياحة، 26% أنشطة أخرى؛ المحاكاة تستخدم 26% كعامة.",
          en: "IBS by activity: 19% production, 23% construction/public works and tourism, 26% other; simulation uses 26% general.",
        },
        {
          ar: "أجور IRG: إعفاء حتى 240,000 دينار سنوياً ثم شرائح حتى 35%، بعد CNAS 9% وخصم مصاريف مهنية 40% بحدود قانونية.",
          en: "Salary IRG: exempt to DZD 240,000/year then bands to 35%, after 9% CNAS and 40% professional-expenses deduction within legal limits.",
        },
        {
          ar: "رواتب حتى 30,000 دينار شهرياً معفاة من IRG بشروط، وCNAS تبقى مستحقة.",
          en: "Salaries up to DZD 30,000/month exempt from IRG with conditions; CNAS still due.",
        },
      ],
    },
    {
      id: "payroll-cnas",
      title: {
        ar: "الرواتب والضمان الاجتماعي CNAS",
        en: "Payroll & CNAS Social Security",
      },
      points: [
        {
          ar: "اشتراكات إجمالية 35%: صاحب العمل 26% (تأمينات 11.5، تقاعد 11، حوادث 1.25، بطالة 1، تقاعد مسبق 0.25، سكن اجتماعي 0.5) والموظف 9%.",
          en: "Total 35%: employer 26% (insurance 11.5, retirement 11, accidents 1.25, unemployment 1, early retirement 0.25, social housing 0.5), employee 9%.",
        },
        {
          ar: "لا سقف عام مذكور لوعاء CNAS؛ تصريح شهري/فصلي بحسب حجم المؤسسة ودفع بمواعيد الصندوق.",
          en: "No general CNAS cap stated; monthly/quarterly declaration by employer size and Fund payment dates.",
        },
        {
          ar: "حد أدنى مضمون للأجر SNMG يراجع بمرسوم (24,000 دينار في مصادر يناير 2026).",
          en: "Guaranteed minimum wage (SNMG) revised by decree (DZD 24,000 in January 2026 sources).",
        },
      ],
    },
    {
      id: "labour-eos",
      title: {
        ar: "قانون علاقات العمل والتعويضات",
        en: "Labour Relations Law & Compensation",
      },
      points: [
        {
          ar: "لا مكافأة نهاية خدمة خليجية عامة؛ تعويض تسريح اقتصادي شهر عن كل سنة بسقف 15 شهراً بشروط قانون 90-11 واتفاقيات.",
          en: "No general Gulf-style gratuity; economic-dismissal indemnity one month per year capped at 15 months under Law 90-11/agreements.",
        },
        {
          ar: "إجازة سنوية 30 يوماً تقويمياً (2.5 يوم عن كل شهر)، ساعات 40 أسبوعياً كقاعدة.",
          en: "Annual leave 30 calendar days (2.5 per month); 40h/week as a rule.",
        },
        {
          ar: "إشعار ونهاية عقد بحسب الاتفاقية الجماعية/العقد؛ فصل تعسفي يعرض لإعادة إدماج أو تعويض قضائي.",
          en: "Notice/termination per collective agreement/contract; unfair dismissal may lead to reinstatement or court compensation.",
        },
      ],
    },
  ],
  filingCalendar: [
    {
      item: {
        ar: "تصريح G50 شهري",
        en: "Monthly G50",
      },
      cadence: {
        ar: "شهري",
        en: "Monthly",
      },
      note: {
        ar: "حتى 20 من الشهر التالي",
        en: "By 20th of following month",
      },
    },
    {
      item: {
        ar: "اشتراكات CNAS",
        en: "CNAS contributions",
      },
      cadence: {
        ar: "شهري/فصلي بحسب الحجم",
        en: "Monthly/quarterly by size",
      },
      note: {
        ar: "بمواعيد الصندوق",
        en: "Fund dates",
      },
    },
    {
      item: {
        ar: "تصريح أجور سنوي G29",
        en: "Annual salary declaration G29",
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
        ar: "تصريح IBS سنوي",
        en: "Annual IBS return",
      },
      cadence: {
        ar: "سنوي",
        en: "Annual",
      },
      note: {
        ar: "بمواعيد DGI/قانون المالية",
        en: "DGI/Finance Law dates",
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
        ar: "اتفاقية جماعية قد تزيد الحقوق",
        en: "Collective agreement may add rights",
      },
    },
  ],
};
