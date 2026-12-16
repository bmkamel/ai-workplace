/**
 * Republic of Yemen country pack — remaining-Arab batch. Educational summary
 * with official sources and a review date, not tax advice. Separate file
 * per country; simulation profile drives ERP VAT injection.
 */
import type { CountryPack } from "../country-packs";

export const YEMEN_PACK: CountryPack = {
  code: "YE",
  aliases: ["YE", "YEM", "Yemen", "اليمن", "الجمهورية اليمنية"],
  name: {
    ar: "الجمهورية اليمنية",
    en: "Republic of Yemen",
  },
  currency: {
    code: "YER",
    symbol: "ر.ي",
  },
  workWeek: {
    ar: "السبت–الأربعاء/الخميس بحسب الجهة، والجمعة عطلة",
    en: "Saturday–Wednesday/Thursday by employer; Friday off",
  },
  reviewedAt: "2026-12-16",
  sources: [
    {
      label: "Tax Authority",
      url: "https://tax.gov.ye",
    },
    {
      label: "Ministry of Finance",
      url: "https://www.mof.gov.ye",
    },
    {
      label: "General Corporation for Social Insurance",
      url: "https://gcss.gov.ye",
    },
  ],
  coaNotes: [
    {
      ar: "لا دليل حسابات موحد حديث ملزم لكل الشركات؛ قوائم وفق معايير محلية/IFRS بحسب الشكل، والمنصة تستخدم نموذجها (مبيعات مدخلات 1150 / مخرجات 2050).",
      en: "No modern single mandatory COA for all companies; local/IFRS by entity type. BMK model: input sales tax 1150 / output 2050.",
    },
    {
      ar: "حسابات مستقلة للضريبة العامة على المبيعات والزكاة والتأمينات؛ وثّق إدارة/منطقة التشغيل (عدن/صنعاء) وسعر الريال المستخدم.",
      en: "Separate accounts for general sales tax, zakat and social insurance; document operating administration/area (Aden/Sanaa) and rial rate used.",
    },
    {
      ar: "ازدواج إصدار/سعر الريال بين المناطق يجعل عملة القيد وسعر التحويل جزءاً من الدليل المحاسبي لا ملحوظة جانبية.",
      en: "Dual rial issuance/rates between areas make entry currency and conversion rate part of the accounting policy, not a footnote.",
    },
  ],
  simulation: {
    vatRatePercent: 5,
    vatInForce: true,
    inputVatAccount: "1150",
    outputVatAccount: "2050",
    corporateTaxRatePercent: 20,
    corporateTaxNote: {
      ar: "20% عامة؛ 35% اتصالات دولية/سجائر و50% هاتف محمول في مصادر ضريبية",
      en: "20% general; 35% international telecom/cigarettes and 50% mobile in tax sources",
    },
    currencyDecimals: 0,
  },
  sections: [
    {
      id: "vat",
      title: {
        ar: "الضريبة العامة على المبيعات",
        en: "General Sales Tax",
      },
      points: [
        {
          ar: "النسبة العامة 5% (قانون 19/2001) بصيغة قريبة من VAT، و10% لخدمات اتصالات محددة، وصفر/إعفاءات لسلع أساسية وصادرات.",
          en: "General rate 5% (Law 19/2001), VAT-like, 10% for specified telecom services, zero/exemptions for basics and exports.",
        },
        {
          ar: "التسجيل عند بلوغ المبيعات الخاضعة 50 مليون ريال سنوياً في المصادر الضريبية الحديثة — تحقق لدى المصلحة المحلية.",
          en: "Registration at YER 50m annual taxable sales in recent tax sources — verify with the local authority.",
        },
        {
          ar: "إقرار شهري خلال 21 يوماً بعد نهاية الشهر في المصادر الحديثة مع السداد.",
          en: "Monthly return within 21 days after month-end in recent sources, with payment.",
        },
        {
          ar: "خصم المدخلات بفواتير صحيحة من مسجل؛ اختلاف الإدارتين قد يغير الإعفاءات والإجراءات.",
          en: "Input deduction with valid invoices from registrants; dual administrations may change exemptions/procedures.",
        },
      ],
    },
    {
      id: "income-tax",
      title: {
        ar: "ضريبة الدخل والزكاة",
        en: "Income Tax & Zakat",
      },
      points: [
        {
          ar: "شركات 20% عامة؛ قطاعات اتصالات/سجائر/هاتف محمول بنسب أعلى، ومشاريع استثمارية بشروط أخفض.",
          en: "Companies 20% general; telecom/cigarettes/mobile higher, qualifying investment projects lower.",
        },
        {
          ar: "رواتب مقيم: إعفاء 10,000 ريال شهرياً ثم 10% حتى 20,000 و15% فوقها؛ مكافآت/إضافي 15% مقطوعة وغير مقيم 20%.",
          en: "Resident salaries: YER 10,000/month exempt, 10% to 20,000, 15% above; bonuses/overtime flat 15%, non-residents 20%.",
        },
        {
          ar: "زكاة على أنشطة/أموال خاضعة بنسب وقواعد مستقلة عن ضريبة الدخل — لا تدمجها في نسبة الشركات.",
          en: "Zakat on qualifying activities/assets under separate rules from income tax — do not merge into corporate rate.",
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
          ar: "قانون التأمينات 26/1991: صاحب العمل 13% (9 شيخوخة/عجز/وفاة + 4 إصابات) والموظف 6% كقاعدة قانونية.",
          en: "Social Insurance Law 26/1991: employer 13% (9 old-age/disability/death + 4 injury), employee 6% as statutory rule.",
        },
        {
          ar: "تقارير ممارسة في صنعاء تشير أحياناً إلى 11%/7% دون سند واضح — أكد النسبة لدى مكتب التأمينات المختص قبل الرواتب.",
          en: "Sanaa practice reports sometimes cite 11%/7% without clear basis — confirm with the competent insurance office before payroll.",
        },
        {
          ar: "الوعاء أجر أساسي وبدلات مضمومة بقرار، وأجر يناير يحدد وعاء السنة في القاعدة القانونية.",
          en: "Base is basic wage plus decreed allowances; January wage sets the year's base under the statutory rule.",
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
          ar: "غير المؤمن عليه: مكافأة لا تقل عن أجر شهر من آخر أجر عن كل سنة خدمة؛ المؤمن حقه من صندوق التأمينات.",
          en: "Uninsured: gratuity at least one month's last wage per year; insured benefits come from the insurance fund.",
        },
        {
          ar: "إجازة سنوية 30 يوماً، ساعات 8 يومياً/48 أسبوعياً (36 في رمضان)، وإشعار 30 يوماً للشهريين كقاعدة.",
          en: "30 days annual leave, 8h/day and 48h/week (36 in Ramadan), 30 days' notice for monthly-paid as a rule.",
        },
        {
          ar: "لا نظام حماية أجور موحد؛ وثّق قناة الدفع والعملة والإدارة المختصة في ملف الرواتب.",
          en: "No unified wage-protection system; document payment channel, currency and competent administration in payroll file.",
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
        ar: "شهري",
        en: "Monthly",
      },
      note: {
        ar: "خلال 21 يوماً بعد الشهر",
        en: "Within 21 days after month",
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
        ar: "توريد للمصلحة المختصة",
        en: "Remit to competent authority",
      },
    },
    {
      item: {
        ar: "اشتراكات تأمينات",
        en: "Social insurance",
      },
      cadence: {
        ar: "شهري",
        en: "Monthly",
      },
      note: {
        ar: "أكد نسبة المكتب المحلي",
        en: "Confirm local office rate",
      },
    },
    {
      item: {
        ar: "إقرار دخل سنوي",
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
        ar: "زكاة",
        en: "Zakat",
      },
      cadence: {
        ar: "سنوي/حسب النشاط",
        en: "Annual/by activity",
      },
      note: {
        ar: "قواعد مستقلة",
        en: "Separate rules",
      },
    },
  ],
};
