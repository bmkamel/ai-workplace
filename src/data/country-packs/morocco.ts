/**
 * Kingdom of Morocco country pack — remaining-Arab batch. Educational summary
 * with official sources and a review date, not tax advice. Separate file
 * per country; simulation profile drives ERP VAT injection.
 */
import type { CountryPack } from "../country-packs";

export const MOROCCO_PACK: CountryPack = {
  code: "MA",
  aliases: ["MA", "MAR", "Morocco", "المغرب", "المملكة المغربية"],
  name: {
    ar: "المملكة المغربية",
    en: "Kingdom of Morocco",
  },
  currency: {
    code: "MAD",
    symbol: "د.م.",
  },
  workWeek: {
    ar: "الاثنين–الجمعة/السبت بحسب القطاع، 44 ساعة أسبوعياً كقاعدة",
    en: "Monday–Friday/Saturday by sector; 44h/week as a rule",
  },
  reviewedAt: "2026-12-16",
  sources: [
    {
      label: "General Directorate of Taxes (DGI)",
      url: "https://www.tax.gov.ma",
    },
    {
      label: "CNSS",
      url: "https://www.cnss.ma",
    },
    {
      label: "Ministry of Economic Inclusion & Employment",
      url: "https://www.emploi.gov.ma",
    },
  ],
  coaNotes: [
    {
      ar: "المدونة العامة للتنميط المحاسبي CGNC والمخطط المحاسبي العام إلزاميان؛ اربط TVA بدليل المنصة 1150/2050.",
      en: "CGNC and General Chart of Accounts are mandatory; map TVA to BMK 1150/2050.",
    },
    {
      ar: "حسابات مستقلة لـCNSS وAMO ورسم التكوين المهني وعلاوة الأقدمية ومخصص تعويض الفصل.",
      en: "Separate CNSS, AMO, vocational-training tax, seniority bonus and dismissal-indemnity provision accounts.",
    },
    {
      ar: "تصريحات DGI إلكترونية (SIMPL) وCNSS عبر Damancom؛ اربط مراجع التصريح بقيود الرواتب والضريبة.",
      en: "DGI e-filing (SIMPL) and CNSS via Damancom; link declaration references to payroll/tax entries.",
    },
  ],
  simulation: {
    vatRatePercent: 20,
    vatInForce: true,
    inputVatAccount: "1150",
    outputVatAccount: "2050",
    corporateTaxRatePercent: 20,
    corporateTaxNote: {
      ar: "20% لربح صافٍ دون 100 مليون درهم؛ 35% فوقها و40% بنوك/تأمين",
      en: "20% below MAD 100m net profit; 35% above, 40% banks/insurance",
    },
    currencyDecimals: 2,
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
          ar: "النسبة العادية 20% ومخفضة 10% لسلع وخدمات محددة (ألغيت 7% في الإصلاح)، وإعفاء مع حق الخصم للصادرات.",
          en: "Standard 20%, reduced 10% for specified goods/services (7% abolished in the reform), exemption with deduction right for exports.",
        },
        {
          ar: "تصريح شهري إذا بلغ رقم معاملات السنة السابقة الخاضع مليون درهم، وإلا فصلي غالباً للجدد/الصغار.",
          en: "Monthly return if prior-year taxable turnover reaches MAD 1m, otherwise commonly quarterly for new/small taxpayers.",
        },
        {
          ar: "خصم TVA المدخلات بفواتير قانونية مرتبطة بنشاط خاضع، مع قواعد تناسب/استثناءات.",
          en: "Input TVA deduction with lawful invoices linked to taxable activity, subject to pro-rata/exclusions.",
        },
        {
          ar: "فاتورة برقم التعريف الضريبي ICE والضريبة المهنية؛ فوترة إلكترونية تتوسع بقرارات DGI.",
          en: "Invoice with tax ID (ICE) and professional tax ID; e-invoicing expands by DGI decisions.",
        },
      ],
    },
    {
      id: "income-tax",
      title: {
        ar: "الضريبة على الشركات IS والدخل IR",
        en: "Corporate Tax (IS) & Income Tax (IR)",
      },
      points: [
        {
          ar: "IS: 20% لربح صافٍ دون 100 مليون درهم، 35% ابتداءً منها، 40% مؤسسات ائتمان وتأمين؛ مساهمة دنيا 0.25% من رقم المعاملات بشروط.",
          en: "IS: 20% below MAD 100m net profit, 35% from that level, 40% credit/insurance; minimum contribution 0.25% of turnover with conditions.",
        },
        {
          ar: "أجور IR: 0% حتى 40,000 درهم سنوياً ثم شرائح حتى 37%، بعد CNSS/AMO ومصاريف مهنية 35%/25% بسقف.",
          en: "Salary IR: 0% to MAD 40,000/year then bands to 37%, after CNSS/AMO and 35%/25% professional expenses capped.",
        },
        {
          ar: "اقتطاع شهري من المشغل ودفع قبل نهاية الشهر التالي؛ تصريح سنوي بالأجور.",
          en: "Monthly employer withholding paid before end of following month; annual salary declaration.",
        },
      ],
    },
    {
      id: "payroll-cnss",
      title: {
        ar: "الرواتب وCNSS وAMO",
        en: "Payroll, CNSS & AMO",
      },
      points: [
        {
          ar: "المشغل 21.09% حتى سقف 6,000 درهم: عائلية 6.40 بلا سقف، قصيرة الأجل 1.05 وطويلة/تقاعد 7.93 بسقف، AMO 4.11 وتكوين 1.60 بلا سقف.",
          en: "Employer 21.09% up to MAD 6,000 cap: family 6.40 uncapped, short-term 1.05 and long-term/pension 7.93 capped, AMO 4.11 and training 1.60 uncapped.",
        },
        {
          ar: "الأجير 6.74%: اجتماعية 4.48 بسقف 6,000 وAMO 2.26 بلا سقف؛ فوق السقف يستمر المشغل 12.11% والأجير 2.26%.",
          en: "Employee 6.74%: social 4.48 capped at 6,000 and AMO 2.26 uncapped; above cap employer 12.11% and employee 2.26% continue.",
        },
        {
          ar: "تصريح ودفع CNSS عبر Damancom قبل يوم 10 من الشهر التالي غالباً.",
          en: "CNSS declared/paid via Damancom commonly before the 10th of following month.",
        },
      ],
    },
    {
      id: "labour-eos",
      title: {
        ar: "مدونة الشغل وتعويض الفصل",
        en: "Labour Code & Dismissal Indemnity",
      },
      points: [
        {
          ar: "تعويض فصل بعد 6 أشهر (دون خطأ جسيم): 96 ساعة أجر/سنة لسنوات 1–5، 144 ل6–10، 192 ل11–15، 240 بعد 15.",
          en: "Dismissal indemnity after 6 months (no serious misconduct): 96h pay/year years 1–5, 144 for 6–10, 192 for 11–15, 240 beyond 15.",
        },
        {
          ar: "علاوة أقدمية إلزامية: 5% بعد سنتين، 10% بعد 5، 15% بعد 12، 20% بعد 20، 25% بعد 25 ما لم يتضمنها الأجر.",
          en: "Mandatory seniority bonus: 5% after 2 years, 10% after 5, 15% after 12, 20% after 20, 25% after 25 unless already in pay.",
        },
        {
          ar: "إجازة 1.5 يوم عمل عن كل شهر (18 سنوياً) تزيد بالأقدمية؛ ساعات 44 أسبوعياً وإضافي +25% نهاراً/+50% ليلاً كقاعدة.",
          en: "Leave 1.5 working days/month (18/year) rising with seniority; 44h/week, overtime +25% day/+50% night as a rule.",
        },
      ],
    },
  ],
  filingCalendar: [
    {
      item: {
        ar: "تصريح TVA",
        en: "TVA return",
      },
      cadence: {
        ar: "شهري أو فصلي بحسب رقم المعاملات",
        en: "Monthly/quarterly by turnover",
      },
      note: {
        ar: "عبر SIMPL بمواعيد DGI",
        en: "Via SIMPL on DGI dates",
      },
    },
    {
      item: {
        ar: "CNSS/AMO عبر Damancom",
        en: "CNSS/AMO via Damancom",
      },
      cadence: {
        ar: "شهري",
        en: "Monthly",
      },
      note: {
        ar: "قبل 10 من الشهر التالي غالباً",
        en: "Commonly before 10th next month",
      },
    },
    {
      item: {
        ar: "اقتطاع IR أجور",
        en: "Salary IR withholding",
      },
      cadence: {
        ar: "شهري",
        en: "Monthly",
      },
      note: {
        ar: "قبل نهاية الشهر التالي",
        en: "Before end of following month",
      },
    },
    {
      item: {
        ar: "تصريح IS سنوي ودفعات مقدمة",
        en: "Annual IS & advance payments",
      },
      cadence: {
        ar: "سنوي + دفعات ربعية",
        en: "Annual + quarterly advances",
      },
      note: {
        ar: "بمواعيد DGI",
        en: "DGI dates",
      },
    },
    {
      item: {
        ar: "تصريح أجور سنوي",
        en: "Annual salary declaration",
      },
      cadence: {
        ar: "سنوي",
        en: "Annual",
      },
      note: {
        ar: "لدى DGI",
        en: "With DGI",
      },
    },
  ],
};
