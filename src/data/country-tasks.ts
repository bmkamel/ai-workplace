/**
 * Country-specific simulation tasks — the value gate for country packs.
 *
 * A pack is not a reference page: it feeds playable, graded tasks whose
 * numbers, institutions, documents and deadlines exist only in that
 * country (SSC/JoFotara in Jordan, CNSS settlement in Lebanon, Damancom
 * in Morocco, no-VAT journals in Iraq/Syria/Libya...). Tasks are built
 * from the pack's simulation profile, so a rate change in the pack
 * changes the task and its answer. They plug into the existing
 * mini-challenges engine (XP + persisted attempts), and a spaced-
 * repetition retention plan (1/3/7/21-day reviews, weekly rotation,
 * churn-risk nudge) keeps the learner coming back instead of reading
 * once and leaving.
 */
import {
  COUNTRY_PACKS,
  getCountryPack,
  simulationTaxForInvoice,
  type Bilingual,
  type CountryPack,
} from "./country-packs";
import { buildRemainingArabTasks } from "./country-tasks-arab";

export type CountryTaskKind =
  "payroll-social" | "invoice-tax" | "end-of-service" | "filing-deadline" | "corporate-tax" | "excise-tax" | "withholding-tax" | "credit-note" | "salary-tax";

export type CountryTask = {
  id: string;
  countryCode: string;
  kind: CountryTaskKind;
  title: Bilingual;
  scenario: Bilingual;
  /** Numeric expected answer in the country's currency (filing task: day count). */
  expectedAnswer: number;
  unit: Bilingual;
  tolerance: number;
  explanation: Bilingual;
  /** Pack section this task trains — traceability back to the source content. */
  sourceSectionId: string;
  xp: number;
  /** Days after first completion when this task resurfaces for review. */
  reviewAfterDays: number[];
};

type CountryTaskParams = {
  institution: Bilingual;
  document: Bilingual;
  employerSocialPercent: number;
  employeeSocialPercent: number;
  /** Monthly pay exempt before the employer/employee percent applies (UK NIC thresholds). */
  employerThresholdMonthly?: number;
  employeeThresholdMonthly?: number;
  /** Insurable-wage floor/ceiling: contributory base is clamped into this band (Egypt NOSI 2026: 2,700-16,700 EGP). */
  insurableWageMinMonthly?: number;
  insurableWageMaxMonthly?: number;
  /** Example monthly salary in local currency for payroll/EOS tasks. */
  exampleSalary: number;
  /** Separate EOS example wage when payroll example is a capped high salary (UAE GPSSA). */
  eosExampleSalary?: number;
  /** End-of-service months of pay per year in the scenario stated. */
  eosMonthsPerYear: number;
  eosScenario: Bilingual;
  /** Filing task: days available in the stated filing window. */
  filingWindowDays: number;
  filingScenario: Bilingual;
  /** Explicit identification appended to the payroll scenario (IR-10). */
  payrollScenarioNote?: Bilingual;
};

/**
 * Per-country parameters hand-authored from each pack's sections.
 * These are what make the tasks unavailable anywhere else: the same
 * salary produces a different correct answer in every country.
 */
export const COUNTRY_TASK_PARAMS: Record<string, CountryTaskParams> = {
  EG: {
    institution: {
      ar: "التأمينات الاجتماعية NOSI",
      en: "NOSI social insurance",
    },
    document: { ar: "فاتورة إلكترونية ETA", en: "ETA e-invoice" },
    employerSocialPercent: 18.75,
    employeeSocialPercent: 11,
    // NOSI official 2026 insurable-wage band (announced 2025-11-30, Law 148/2019):
    // example salary 20,000 EGP is above the ceiling, so contributions clamp to 16,700.
    insurableWageMinMonthly: 2700,
    insurableWageMaxMonthly: 16700,
    exampleSalary: 20000,
    eosMonthsPerYear: 0,
    eosScenario: {
      ar: "موظف مؤمن عليه؛ مكافأة نهاية الخدمة داخل نسب التأمينات (1%+1%) فلا مكافأة خليجية منفصلة",
      en: "Insured employee; end-of-service reward is inside insurance rates (1%+1%), no separate Gulf gratuity",
    },
    // Calendar rule, not a fixed 30 days: Form 10 for a monthly period is
    // due by the end of the following month, so the window depends on the
    // period (Jan 2026 -> 28 Feb 2026 = 28 days; see egyptVatFilingDeadline).
    filingWindowDays: 28,
    filingScenario: {
      ar: "إقرار VAT نموذج 10 عن فترة يناير 2026 يقدم ويسدد بنهاية الشهر التالي للفترة (نهاية فبراير 2026)",
      en: "VAT Form 10 for the January 2026 period is filed and paid by the end of the month following the period (end of February 2026)",
    },
  },
  SA: {
    institution: { ar: "التأمينات GOSI ومنصة مدد", en: "GOSI and Mudad" },
    document: { ar: "فاتورة إلكترونية ZATCA", en: "ZATCA e-invoice" },
    employerSocialPercent: 11.75,
    employeeSocialPercent: 9.75,
    // GOSI contributory wage (basic + housing) band for Saudis: SAR 1,500
    // minimum to SAR 45,000 maximum per month; example wage 50,000 clamps
    // to 45,000, so the employer share caps at SAR 5,287.50.
    insurableWageMinMonthly: 1500,
    insurableWageMaxMonthly: 45000,
    exampleSalary: 50000,
    eosMonthsPerYear: 0.5,
    eosScenario: {
      ar: "سعودي مؤمن قبل يوليو 2024؛ مكافأة نهاية خدمة نصف شهر عن كل سنة من أول 5 سنوات",
      en: "Saudi insured before Jul 2024; end-of-service half month per year for first 5 years",
    },
    filingWindowDays: 120,
    filingScenario: {
      ar: "إقرار زكاة/ضريبة دخل سنوي خلال 120 يوماً من نهاية السنة المالية",
      en: "Annual zakat/income-tax return within 120 days of year-end",
    },
  },
  AE: {
    institution: {
      ar: "معاشات GPSSA لمواطن داخل جديد من 31 أكتوبر 2023 (مرسوم بقانون 57/2023)",
      en: "GPSSA pension for an Emirati new entrant from 31 Oct 2023 (Decree-Law 57/2023)",
    },
    document: { ar: "فاتورة ضريبية برقم TRN", en: "Tax invoice with TRN" },
    // GPSSA 2023 regime private sector: employer 15%, employee 11% (26%
    // total); government bears 2.5% of employer share only below AED
    // 20,000, so it does not apply here. Contribution salary clamped
    // AED 3,000-70,000; example AED 80,000 clamps to 70,000, so the
    // employer share caps at AED 10,500 and employee at AED 7,700.
    employerSocialPercent: 15,
    employeeSocialPercent: 11,
    insurableWageMinMonthly: 3000,
    insurableWageMaxMonthly: 70000,
    exampleSalary: 80000,
    eosExampleSalary: 10000,
    eosMonthsPerYear: 0.7,
    eosScenario: {
      ar: "وافد أجره الأساسي الشهري 10,000 درهم؛ مكافأة 21 يوم أجر أساسي عن كل سنة من أول 5 سنوات (نحو 0.7 شهر)، ولا GPSSA للوافد",
      en: "Expatriate on AED 10,000 monthly basic pay; gratuity 21 days' basic pay per year for first 5 years (about 0.7 month), and no GPSSA for expatriates",
    },
    payrollScenarioNote: {
      ar: "التحديد الكامل للحالة: مواطن إماراتي، أول التحاق بالعمل في 31 أكتوبر 2023 أو بعده، يعمل في القطاع الخاص في دبي (ليست جهة حكومية في أبوظبي أو الشارقة الخاضعة لأنظمة معاشات محلية أخرى)، خاضع لمرسوم بقانون 57/2023 لدى GPSSA، وراتب حساب الاشتراك هو راتب العقد الشهري المذكور قبل حصره بين 3,000 و70,000 درهم؛ لا دعم حكومي 2.5% لأن راتب الاشتراك بعد الحصر لا يقل عن 20,000 درهم.",
      en: "Full case identification: an Emirati national, first employed on or after 31 Oct 2023, working in the private sector in Dubai (not an Abu Dhabi or Sharjah government entity under their separate local pension schemes), covered by GPSSA under Decree-Law 57/2023; the contribution salary is the stated monthly contract salary before clamping to AED 3,000-70,000, and the 2.5% government support does not apply because the clamped contribution salary is not below AED 20,000.",
    },
    filingWindowDays: 28,
    filingScenario: {
      ar: "إقرار VAT ربع سنوي يسدد خلال 28 يوماً من نهاية الفترة",
      en: "Quarterly VAT return payable within 28 days of period end",
    },
  },
  KW: {
    institution: { ar: "التأمينات PIFSS للكويتيين", en: "PIFSS for Kuwaitis" },
    document: {
      ar: "شهادة براءة ذمة ضريبية للمقاول",
      en: "Contractor tax clearance certificate",
    },
    employerSocialPercent: 11.5,
    employeeSocialPercent: 10.5,
    exampleSalary: 1000,
    eosMonthsPerYear: 0.5,
    eosScenario: {
      ar: "وافد؛ مكافأة نصف شهر عن كل سنة من أول 5 سنوات",
      en: "Expatriate; indemnity half month per year for first 5 years",
    },
    filingWindowDays: 105,
    filingScenario: {
      ar: "إقرار ضريبة دخل كيان أجنبي خلال 3.5 شهر من نهاية الفترة الضريبية تقريباً",
      en: "Foreign-entity income-tax return about 3.5 months after tax period end",
    },
  },
  QA: {
    institution: {
      ar: "التقاعد والتأمينات GRSIA للقطريين",
      en: "GRSIA for Qataris",
    },
    document: {
      ar: "بطاقة ضريبية وبوابة ضريبة",
      en: "Tax card and Dhareeba portal",
    },
    employerSocialPercent: 14,
    employeeSocialPercent: 7,
    exampleSalary: 10000,
    eosMonthsPerYear: 0.7,
    eosScenario: {
      ar: "وافد؛ مكافأة نهاية خدمة لا تقل عن 3 أسابيع أجر عن كل سنة (نحو 0.7 شهر)",
      en: "Expatriate; end-of-service at least 3 weeks' wage per year (about 0.7 month)",
    },
    filingWindowDays: 120,
    filingScenario: {
      ar: "إقرار ضريبة دخل سنوي خلال 4 أشهر من نهاية السنة المالية",
      en: "Annual income-tax return within 4 months of year-end",
    },
  },
  OM: {
    institution: {
      ar: "صندوق الحماية الاجتماعية",
      en: "Social Protection Fund",
    },
    document: {
      ar: "فاتورة ضريبية برقم تسجيل VAT",
      en: "Tax invoice with VAT registration number",
    },
    employerSocialPercent: 14.5,
    employeeSocialPercent: 8,
    exampleSalary: 1000,
    // Labour Law 53/2023 Art. 61: at least one month's final basic wage
    // per year for service from 31 Jul 2023 (this scenario is wholly
    // after that date); the old 15-days scale covers earlier service.
    eosMonthsPerYear: 1,
    eosScenario: {
      ar: "غير عُماني خدمته كاملة بعد 31 يوليو 2023؛ مكافأة أجر أساسي شهر عن كل سنة خدمة (قانون العمل 53/2023 مادة 61)",
      en: "Non-Omani whose service is wholly after 31 Jul 2023; gratuity one month's basic wage per year of service (Labour Law 53/2023 Art. 61)",
    },
    filingWindowDays: 30,
    filingScenario: {
      ar: "إقرار VAT ربع سنوي خلال 30 يوماً من نهاية الفترة",
      en: "Quarterly VAT return within 30 days of period end",
    },
  },
  BH: {
    institution: {
      ar: "التأمينات SIO ونهاية خدمة الوافدين الشهرية",
      en: "SIO and monthly expatriate end-of-service",
    },
    document: {
      ar: "فاتورة ضريبية برقم تسجيل NBR",
      en: "Tax invoice with NBR registration number",
    },
    employerSocialPercent: 18,
    employeeSocialPercent: 8,
    exampleSalary: 1000,
    eosMonthsPerYear: 0.5,
    eosScenario: {
      ar: "وافد؛ نهاية خدمة تدفع شهرياً لـSIO بنسبة 4.2% أول 3 سنوات (نصف شهر/سنة)",
      en: "Expatriate; end-of-service paid monthly to SIO at 4.2% first 3 years (half month/year)",
    },
    filingWindowDays: 15,
    filingScenario: {
      ar: "اشتراكات SIO شهرية بحلول يوم 15 من الشهر التالي",
      en: "Monthly SIO contributions by the 15th of the following month",
    },
  },
  JO: {
    institution: {
      ar: "الضمان الاجتماعي SSC",
      en: "Social Security Corporation (SSC)",
    },
    document: {
      ar: "فاتورة JoFotara الوطنية",
      en: "JoFotara national e-invoice",
    },
    employerSocialPercent: 14.25,
    employeeSocialPercent: 7.5,
    exampleSalary: 1000,
    eosMonthsPerYear: 1,
    eosScenario: {
      ar: "عامل غير خاضع للضمان؛ أجر شهر عن كل سنة خدمة فعلية على آخر أجر",
      en: "Worker not under SSC; one month's last wage per year of actual service",
    },
    filingWindowDays: 15,
    filingScenario: {
      ar: "اشتراكات SSC تورد حتى اليوم 15 من الشهر التالي",
      en: "SSC contributions remitted by the 15th of the following month",
    },
  },
  LB: {
    institution: {
      ar: "الصندوق الوطني للضمان CNSS",
      en: "CNSS National Social Security Fund",
    },
    document: {
      ar: "تصريح TVA فصلي وتصاريح باب خامس",
      en: "Quarterly TVA and Chapter V returns",
    },
    employerSocialPercent: 22.5,
    employeeSocialPercent: 3,
    exampleSalary: 90000000,
    eosMonthsPerYear: 1,
    eosScenario: {
      ar: "تعويض نهاية خدمة عبر CNSS: شهر عن كل سنة على آخر راتب مع تسوية فرق سنوية",
      en: "End-of-service via CNSS: one month per year on final salary with annual settlement",
    },
    filingWindowDays: 30,
    filingScenario: {
      ar: "تصريح TVA فصلي خلال شهر من نهاية الفصل",
      en: "Quarterly TVA return within one month after quarter-end",
    },
  },
  SY: {
    institution: {
      ar: "المؤسسة العامة للتأمينات الاجتماعية",
      en: "General Organization for Social Insurance",
    },
    document: {
      ar: "بيان رسم إنفاق استهلاكي للسلع المدرجة",
      en: "Consumer-spending levy return for listed goods",
    },
    employerSocialPercent: 17.1,
    employeeSocialPercent: 7,
    exampleSalary: 50000,
    eosMonthsPerYear: 1,
    eosScenario: {
      ar: "عامل غير مؤمن عليه؛ أجر شهر عن كل سنة خدمة تناسبياً",
      en: "Uninsured worker; one month per year pro-rata",
    },
    filingWindowDays: 15,
    filingScenario: {
      ar: "اشتراكات التأمينات خلال أول 15 يوماً من الشهر التالي",
      en: "Insurance contributions within first 15 days of following month",
    },
  },
  IQ: {
    institution: {
      ar: "دائرة التقاعد والضمان الاجتماعي للعمال",
      en: "Workers' Retirement & Social Security Department",
    },
    document: {
      ar: "استمارة ضمان عامل جديد",
      en: "New-worker social security form",
    },
    employerSocialPercent: 12,
    employeeSocialPercent: 5,
    exampleSalary: 1000000,
    eosMonthsPerYear: 0.5,
    eosScenario: {
      ar: "مكافأة نهاية خدمة أجر أسبوعين عن كل سنة خدمة",
      en: "End-of-service gratuity of two weeks' wage per year",
    },
    filingWindowDays: 15,
    filingScenario: {
      ar: "اقتطاع ضريبة الرواتب يورد خلال 15 يوماً من نهاية الشهر",
      en: "Salary-tax withholding remitted within 15 days after month-end",
    },
  },
  YE: {
    institution: {
      ar: "المؤسسة العامة للتأمينات الاجتماعية",
      en: "General Corporation for Social Insurance",
    },
    document: {
      ar: "إقرار ضريبة عامة على المبيعات",
      en: "General sales-tax return",
    },
    employerSocialPercent: 13,
    employeeSocialPercent: 6,
    exampleSalary: 200000,
    eosMonthsPerYear: 1,
    eosScenario: {
      ar: "عامل غير مؤمن عليه؛ مكافأة لا تقل عن أجر شهر من آخر أجر عن كل سنة",
      en: "Uninsured worker; gratuity at least one month's last wage per year",
    },
    filingWindowDays: 21,
    filingScenario: {
      ar: "إقرار ضريبة المبيعات الشهري خلال 21 يوماً بعد نهاية الشهر",
      en: "Monthly sales-tax return within 21 days after month-end",
    },
  },
  PS: {
    institution: {
      ar: "لا ضمان اجتماعي مطبق — مخصص صاحب العمل",
      en: "No applied social security — employer provision",
    },
    document: {
      ar: "فاتورة مقاصة برقم مشتغل مرخص",
      en: "Clearance invoice with licensed-dealer number",
    },
    employerSocialPercent: 0,
    employeeSocialPercent: 0,
    exampleSalary: 5000,
    eosMonthsPerYear: 1,
    eosScenario: {
      ar: "مكافأة شهر من آخر أجر عن كل سنة بعد سنة خدمة، تمول مباشرة من صاحب العمل",
      en: "One month's last wage per year after one year, funded directly by employer",
    },
    filingWindowDays: 30,
    filingScenario: {
      ar: "إقرار VAT دوري شهري غالباً لدى الضرائب غير المباشرة",
      en: "Periodic, usually monthly, VAT return with indirect taxes",
    },
  },
  LY: {
    institution: { ar: "صندوق الضمان الاجتماعي", en: "Social Security Fund" },
    document: {
      ar: "عقد خاضع لدمغة 1%",
      en: "Contract subject to 1% stamp duty",
    },
    employerSocialPercent: 14.35,
    employeeSocialPercent: 5.125,
    exampleSalary: 3000,
    eosMonthsPerYear: 0.5,
    eosScenario: {
      ar: "عامل غير ليبي غير مشمول بضمان؛ نصف شهر عن كل سنة من أول 5 سنوات",
      en: "Non-Libyan not covered by social security; half month per year for first 5 years",
    },
    filingWindowDays: 120,
    filingScenario: {
      ar: "إقرار شركات سنوي بحد أقصى 4 أشهر من نهاية السنة",
      en: "Annual company return at most 4 months after year-end",
    },
  },
  TN: {
    institution: { ar: "الصندوق الوطني للضمان CNSS", en: "CNSS" },
    document: {
      ar: "فاتورة إلكترونية El Fatoora وتصريح شهري موحد",
      en: "El Fatoora e-invoice and unified monthly declaration",
    },
    employerSocialPercent: 17.07,
    employeeSocialPercent: 9.68,
    exampleSalary: 2000,
    eosMonthsPerYear: 0.4,
    eosScenario: {
      ar: "مكافأة نهاية خدمة يوم أجر عن كل شهر خدمة بسقف 3 أشهر (نحو 0.4 شهر/سنة)",
      en: "End-of-service bonus one day per month capped at 3 months (about 0.4 month/year)",
    },
    filingWindowDays: 28,
    filingScenario: {
      ar: "تصريح شهري موحد حتى يوم 28 من الشهر التالي للشركات غالباً",
      en: "Unified monthly declaration commonly by the 28th of following month for companies",
    },
  },
  DZ: {
    institution: { ar: "الصندوق الوطني للتأمينات CNAS", en: "CNAS" },
    document: {
      ar: "تصريح G50 عبر جباية-تك",
      en: "G50 declaration via Jibayatic",
    },
    employerSocialPercent: 25.5,
    employeeSocialPercent: 9,
    exampleSalary: 100000,
    eosMonthsPerYear: 1,
    eosScenario: {
      ar: "تسريح اقتصادي؛ تعويض شهر عن كل سنة بسقف 15 شهراً بشروطه",
      en: "Economic dismissal; indemnity one month per year capped at 15 months with conditions",
    },
    filingWindowDays: 20,
    filingScenario: {
      ar: "تصريح G50 الشهري حتى يوم 20 من الشهر التالي",
      en: "Monthly G50 by the 20th of the following month",
    },
  },
  MA: {
    institution: {
      ar: "الصندوق الوطني للضمان CNSS عبر Damancom",
      en: "CNSS via Damancom",
    },
    document: {
      ar: "فاتورة برقم ICE وتصريح SIMPL",
      en: "Invoice with ICE and SIMPL filing",
    },
    employerSocialPercent: 21.09,
    employeeSocialPercent: 6.74,
    exampleSalary: 10000,
    eosMonthsPerYear: 0.5,
    eosScenario: {
      ar: "تعويض فصل 96 ساعة أجر عن كل سنة من سنوات 1–5 (نحو نصف شهر/سنة) + علاوة أقدمية",
      en: "Dismissal indemnity 96h pay per year for years 1–5 (about half month/year) plus seniority bonus",
    },
    filingWindowDays: 10,
    filingScenario: {
      ar: "تصريح ودفع CNSS عبر Damancom قبل يوم 10 من الشهر التالي غالباً",
      en: "CNSS via Damancom commonly before the 10th of following month",
    },
  },
  SD: {
    institution: {
      ar: "الصندوق الوطني للمعاشات والتأمينات",
      en: "National Pension & Social Insurance Fund",
    },
    document: { ar: "فاتورة ضريبية VAT 17%", en: "17% VAT tax invoice" },
    employerSocialPercent: 17,
    employeeSocialPercent: 8,
    exampleSalary: 500000,
    eosMonthsPerYear: 1,
    eosScenario: {
      ar: "بعد 3 سنوات وعند إنهاء صاحب العمل؛ شهر أساسي عن كل سنة لسنوات 3–10",
      en: "After 3 years on employer termination; one month basic per year for years 3–10",
    },
    filingWindowDays: 30,
    filingScenario: {
      ar: "إقرار VAT دوري لدى ديوان الضرائب بحسب التسجيل والمكتب العامل فعلياً",
      en: "Periodic VAT return with Tax Chamber by registration and actually operating office",
    },
  },
  DE: {
    institution: {
      ar: "التأمينات الاجتماعية الألمانية (تقاعد وبطالة وصحة ورعاية) عبر صندوق التأمين الصحي",
      en: "German social insurance (pension, unemployment, health, care) via the health fund",
    },
    document: { ar: "فاتورة إلكترونية منظمة XRechnung/ZUGFeRD", en: "Structured XRechnung/ZUGFeRD e-invoice" },
    // 2026, parent with a child, outside Saxony, average health add-on 2.9%:
    // employer = employee = 9.3 + 1.3 + 7.3 + 1.45 + 1.8 = 21.15%.
    employerSocialPercent: 21.15,
    employeeSocialPercent: 21.15,
    exampleSalary: 4000,
    eosMonthsPerYear: 0.5,
    eosScenario: {
      ar: "فصل لأسباب تشغيلية مع عرض تعويض §1a KSchG: نصف أجر شهري عن كل سنة خدمة، إذ لا مكافأة نهاية خدمة عامة في ألمانيا",
      en: "Operational dismissal with a §1a KSchG severance offer: half a month's pay per year of service, as Germany has no general end-of-service gratuity",
    },
    filingWindowDays: 10,
    filingScenario: {
      ar: "إقرار VAT المسبق عبر ELSTER يقدم ويسدد بحلول اليوم العاشر بعد نهاية الفترة",
      en: "Advance VAT return via ELSTER filed and paid by the 10th day after the period ends",
    },
  },
  GB: {
    institution: {
      ar: "التأمين الوطني NICs عبر PAYE لدى HMRC",
      en: "National Insurance (NICs) through PAYE to HMRC",
    },
    document: { ar: "فاتورة VAT برقم تسجيل المورد ضمن Making Tax Digital", en: "VAT invoice with supplier VAT number under Making Tax Digital" },
    // 2026/27: employer 15% above GBP 417/month secondary threshold;
    // employee 8% above GBP 1,048/month primary threshold (below the
    // GBP 4,189/month upper earnings limit at this salary).
    employerSocialPercent: 15,
    employeeSocialPercent: 8,
    employerThresholdMonthly: 417,
    employeeThresholdMonthly: 1048,
    exampleSalary: 4000,
    // Statutory redundancy, age 22-40: 1 week's pay per year, weekly pay
    // capped at GBP 751 (Apr 2026); 751 x 4 years = GBP 3,004, expressed
    // as months-of-pay per year for the shared builder: 751/4000.
    eosMonthsPerYear: 0.18775,
    eosScenario: {
      ar: "تسريح قانوني statutory redundancy لموظف عمره بين 22 و40: أجر أسبوع عن كل سنة خدمة بسقف أسبوعي 751 جنيهاً، إذ لا مكافأة نهاية خدمة عامة في بريطانيا",
      en: "Statutory redundancy for an employee aged 22-40: one week's pay per year of service with the GBP 751 weekly cap, as the UK has no general end-of-service gratuity",
    },
    filingWindowDays: 37,
    filingScenario: {
      ar: "إقرار VAT ربع سنوي عبر Making Tax Digital يقدم ويسدد خلال شهر و7 أيام من نهاية الفترة",
      en: "Quarterly VAT return via Making Tax Digital filed and paid within one month and 7 days of period end",
    },
  },
  FR: {
    institution: {
      ar: "الاشتراكات الاجتماعية لدى Urssaf وAgirc-Arrco عبر تصريح DSN الشهري",
      en: "Social contributions to Urssaf and Agirc-Arrco via the monthly DSN",
    },
    document: { ar: "فاتورة إلكترونية منظمة Factur-X عبر منصة معتمدة", en: "Structured Factur-X e-invoice via an approved platform" },
    // Training rates before reliefs: employer contributions roughly 42% of
    // gross, employee roughly 22% (incl. CSG 9.2% + CRDS 0.5%); general
    // reliefs cut the employer share sharply near the SMIC.
    employerSocialPercent: 42,
    employeeSocialPercent: 22,
    exampleSalary: 3000,
    // Statutory dismissal indemnity: quarter of a month's pay per year of
    // service for the first 10 years (third of a month beyond).
    eosMonthsPerYear: 0.25,
    eosScenario: {
      ar: "فصل بعد 4 سنوات أقدمية: تعويض الفصل القانوني ربع أجر شهري عن كل سنة خدمة حتى 10 سنوات، إذ لا مكافأة نهاية خدمة عامة في فرنسا",
      en: "Dismissal after 4 years' service: statutory indemnity of a quarter of a month's pay per year up to 10 years, as France has no general end-of-service gratuity",
    },
    filingWindowDays: 15,
    filingScenario: {
      ar: "التصريح الاجتماعي الاسمي DSN لصاحب عمل لديه أقل من 50 موظفاً يقدم بحلول يوم 15 من الشهر التالي",
      en: "Monthly DSN for an employer with fewer than 50 staff filed by the 15th of the following month",
    },
  },
  NL: {
    institution: {
      ar: "أقساط تأمينات الموظفين WW وWIA ومساهمة Zvw لدى Belastingdienst عبر إقرار loonaangifte الشهري",
      en: "Employee-insurance premiums (WW, WIA) and the Zvw contribution to the Belastingdienst via the monthly loonaangifte",
    },
    document: { ar: "فاتورة btw برقمي تسجيل المورد والعميل، وUBL عبر Peppol للحكومة", en: "btw invoice with supplier and customer btw numbers, UBL via Peppol for government" },
    // Training rate before sector pension: employer WW + WIA + Zvw roughly
    // 20% of contributory pay; no separate employee premium (national
    // insurance is inside box 1 income tax), hence 0.
    employerSocialPercent: 20,
    employeeSocialPercent: 0,
    exampleSalary: 4000,
    // Transition payment (transitievergoeding): one third of a month's pay
    // per year of service from day one, capped at EUR 102,000 in 2026.
    eosMonthsPerYear: 1 / 3,
    eosScenario: {
      ar: "إنهاء صاحب العمل للعقد بعد 4 سنوات: تعويض الانتقال transitievergoeding ثلث أجر شهري عن كل سنة خدمة من أول يوم، إذ لا مكافأة نهاية خدمة عامة في هولندا",
      en: "Employer ends the contract after 4 years: transition payment (transitievergoeding) of one third of a month's pay per year of service from day one, as the Netherlands has no general end-of-service gratuity",
    },
    filingWindowDays: 30,
    filingScenario: {
      ar: "إقرار btw ربع سنوي يقدم ويسدد بحلول آخر يوم من الشهر التالي للربع",
      en: "Quarterly btw return filed and paid by the last day of the month after the quarter",
    },
  },
  ES: {
    institution: {
      ar: "أقساط الضمان الاجتماعي Seguridad Social لدى TGSS وحجز IRPF بنموذج modelo 111",
      en: "Seguridad Social premiums to the TGSS and IRPF withholding on modelo 111",
    },
    document: { ar: "فاتورة IVA بالرقم الضريبي NIF، وإلكترونية B2B منظمة من أكتوبر 2027/2028", en: "IVA invoice with NIF tax number; structured B2B e-invoice from October 2027/2028" },
    // General regime, permanent contract, before AT/EP accident premium:
    // employer 30.65% (23.60 + 5.50 + 0.20 + 0.60 + 0.75 MEI),
    // employee 6.50% (4.70 + 1.55 + 0.10 + 0.15 MEI), base capped monthly.
    employerSocialPercent: 30.65,
    employeeSocialPercent: 6.5,
    exampleSalary: 3000,
    // Unfair dismissal (despido improcedente): 33 days' pay per year of
    // service, capped at 24 monthly payments; 33/30 = 1.1 months per year.
    eosMonthsPerYear: 1.1,
    eosScenario: {
      ar: "فصل غير مبرر despido improcedente بعد 4 سنوات: تعويض 33 يوم أجر عن كل سنة خدمة بسقف 24 دفعة شهرية، إذ لا مكافأة نهاية خدمة عامة في إسبانيا",
      en: "Unfair dismissal (despido improcedente) after 4 years: compensation of 33 days' pay per year of service capped at 24 monthly payments, as Spain has no general end-of-service gratuity",
    },
    filingWindowDays: 20,
    filingScenario: {
      ar: "إقرار IVA نموذج modelo 303 عن الربع الأول يقدم بحلول 20 أبريل",
      en: "IVA return modelo 303 for the first quarter filed by 20 April",
    },
  },
  IT: {
    institution: {
      ar: "اشتراكات INPS وحجز IRPEF بنموذج F24",
      en: "INPS contributions and IRPEF withholding via form F24",
    },
    document: { ar: "فاتورة إلكترونية FatturaPA عبر نظام SdI برقم partita IVA", en: "FatturaPA e-invoice through the SdI system with partita IVA number" },
    // Commerce/services above 15 staff, training rate before INAIL:
    // employer about 30.11% (IVS 23.81 + NASpI/training 1.61 + guarantee
    // fund 0.20 + family 0.68 + sickness 2.44 + maternity 0.24 + wage
    // funds 1.13), employee IVS 9.19%.
    employerSocialPercent: 30.11,
    employeeSocialPercent: 9.19,
    exampleSalary: 3000,
    // TFR severance: annual pay / 13.5 per year = 12/13.5 months of the
    // monthly salary per year (net provision about 6.91% after the 0.50%
    // contribution), due on any termination.
    eosMonthsPerYear: 12 / 13.5,
    eosScenario: {
      ar: "انتهاء العلاقة بعد 4 سنوات: مكافأة نهاية الخدمة TFR تستحق بقسمة الأجر السنوي على 13.5 عن كل سنة (مخصص صاف نحو 6.91%) وتدفع لأي سبب انتهاء",
      en: "Employment ends after 4 years: TFR severance accrues at annual pay divided by 13.5 per year (net provision about 6.91%) and is due on any termination",
    },
    filingWindowDays: 16,
    filingScenario: {
      ar: "اشتراكات INPS وحجز IRPEF عن شهر الأجر تسدد بنموذج F24 بحلول 16 من الشهر التالي",
      en: "INPS contributions and IRPEF withholding for the pay month are paid with form F24 by the 16th of the following month",
    },
  },
  IE: {
    institution: {
      ar: "اشتراك PRSI فئة A لدى Revenue واشتراك تقاعد MyFutureFund التلقائي",
      en: "Class A PRSI to Revenue plus MyFutureFund auto-enrolment pension",
    },
    document: { ar: "فاتورة VAT برقم IE، وإلكترونية منظمة عبر Peppol من نوفمبر 2028 للشركات الكبيرة", en: "VAT invoice with IE number; structured Peppol e-invoice from November 2028 for large corporates" },
    // Class A PRSI from Oct 2026 above EUR 552/week: employer 11.40%,
    // employee 4.35%; MyFutureFund 2026-28 adds employer 1.5% and
    // employee 1.5% (State 0.5% is not an employer cost).
    employerSocialPercent: 12.9,
    employeeSocialPercent: 5.85,
    exampleSalary: 4000,
    // Statutory redundancy: 2 weeks' pay per year capped at EUR 600/week
    // plus one bonus week. At EUR 4,000/month over the builder's 4 years:
    // (4 x 2 x 600 + 600) / (4,000 x 4) = 0.3375 month/year, total 5,400.
    eosMonthsPerYear: 0.3375,
    eosScenario: {
      ar: "إلغاء الوظيفة redundancy بعد 4 سنوات: تعويض التسريح القانوني أجر أسبوعين عن كل سنة خدمة بسقف 600 يورو للأجر الأسبوعي (أجرك الأسبوعي فوق السقف) زائد أجر أسبوع إضافي واحد 600 يورو ضمن الناتج، إذ لا مكافأة نهاية خدمة عامة في أيرلندا",
      en: "Redundancy after 4 years: statutory redundancy of two weeks' pay per year of service capped at EUR 600 of weekly pay (your weekly pay is above the cap), plus one additional bonus week of EUR 600 included in the result, as Ireland has no general end-of-service gratuity",
    },
    filingWindowDays: 19,
    filingScenario: {
      ar: "إقرار VAT3 عن فترة شهرين يقدم ويسدد بحلول 19 من الشهر التالي لنهاية الفترة (23 عبر ROS)",
      en: "Bi-monthly VAT3 return filed and paid by the 19th of the month after the period end (23rd through ROS)",
    },
  },
};

const round = (n: number, decimals: number) => {
  const f = 10 ** decimals;
  return Math.round(n * f) / f;
};

/**
 * Egypt VAT Form 10 deadline (IR-10 calendar rule): a monthly period's
 * return is filed and paid by the last day of the following month, so the
 * day count varies by period (Jan -> 28/29 in Feb, Mar -> 30 in Apr,
 * Dec -> 31 in Jan). Never approximate as a fixed 30 days.
 */
export function egyptVatFilingDeadline(period: string): { dueDate: string; windowDays: number } {
  const m = /^(\d{4})-(\d{2})$/.exec(period);
  if (!m) throw new Error("period must be YYYY-MM");
  const year = Number(m[1]); const month = Number(m[2]);
  if (month < 1 || month > 12) throw new Error("period month out of range");
  const periodEnd = Date.UTC(year, month, 0);
  const due = new Date(Date.UTC(year, month + 1, 0));
  return {
    dueDate: due.toISOString().slice(0, 10),
    windowDays: Math.round((due.getTime() - periodEnd) / 86_400_000),
  };
}

function buildTasks(pack: CountryPack): CountryTask[] {
  const p = COUNTRY_TASK_PARAMS[pack.code];
  if (!p || !pack.simulation) return [];
  const cur = pack.currency.code;
  const dec = pack.simulation.currencyDecimals;
  const salary = p.exampleSalary;
  const contributorySalary = Math.min(
    Math.max(salary, p.insurableWageMinMonthly ?? salary),
    p.insurableWageMaxMonthly ?? salary,
  );
  const employerBase = Math.max(0, contributorySalary - (p.employerThresholdMonthly ?? 0));
  const employeeBase = Math.max(0, contributorySalary - (p.employeeThresholdMonthly ?? 0));
  const employerCost = round((employerBase * p.employerSocialPercent) / 100, dec);
  const employeeShare = round((employeeBase * p.employeeSocialPercent) / 100, dec);
  const thresholdNote = p.employerThresholdMonthly
    ? {
        ar: ` النسبة تطبق فقط على ما فوق عتبة صاحب العمل ${p.employerThresholdMonthly.toLocaleString("en-US")} ${cur} شهرياً (وعتبة الموظف ${(p.employeeThresholdMonthly ?? 0).toLocaleString("en-US")} ${cur}).`,
        en: ` The rate applies only above the employer threshold of ${p.employerThresholdMonthly.toLocaleString("en-US")} ${cur}/month (employee threshold ${(p.employeeThresholdMonthly ?? 0).toLocaleString("en-US")} ${cur}).`,
      }
    : p.insurableWageMaxMonthly && contributorySalary !== salary
      ? {
          ar: ` الأجر التأميني محصور بين ${(p.insurableWageMinMonthly ?? 0).toLocaleString("en-US")} و${p.insurableWageMaxMonthly.toLocaleString("en-US")} ${cur} شهرياً، فيحسب الاشتراك على ${contributorySalary.toLocaleString("en-US")} ${cur} لا على الراتب الكامل.`,
          en: ` The insurable wage is clamped between ${(p.insurableWageMinMonthly ?? 0).toLocaleString("en-US")} and ${p.insurableWageMaxMonthly.toLocaleString("en-US")} ${cur}/month, so contributions use ${contributorySalary.toLocaleString("en-US")} ${cur}, not the full salary.`,
        }
      : { ar: "", en: "" };
  const invoiceNet = salary * 10;
  const tax = simulationTaxForInvoice(pack.code, invoiceNet);
  const years = 4;
  const eosSalary = p.eosExampleSalary ?? salary;
  const eos = round(eosSalary * p.eosMonthsPerYear * years, dec);
  const base = { countryCode: pack.code, reviewAfterDays: [1, 3, 7, 21] };
  return [
    {
      ...base,
      id: `country-${pack.code.toLowerCase()}-payroll-social`,
      kind: "payroll-social",
      title: {
        ar: `رواتب ${pack.name.ar}: كلفة صاحب العمل`,
        en: `${pack.name.en} payroll: employer cost`,
      },
      scenario: {
        ar: `موظف في ${pack.name.ar} راتبه الشهري ${salary.toLocaleString("en-US")} ${cur}. احسب حصة صاحب العمل في ${p.institution.ar} بنسبة ${p.employerSocialPercent}% (وخصم الموظف ${p.employeeSocialPercent}% = ${employeeShare.toLocaleString("en-US")} ${cur} للمقارنة).${thresholdNote.ar}${p.payrollScenarioNote ? ` ${p.payrollScenarioNote.ar}` : ""}`,
        en: `An employee in ${pack.name.en} has monthly salary ${salary.toLocaleString("en-US")} ${cur}. Compute the employer share to ${p.institution.en} at ${p.employerSocialPercent}% (employee share ${p.employeeSocialPercent}% = ${employeeShare.toLocaleString("en-US")} ${cur} for comparison).${thresholdNote.en}${p.payrollScenarioNote ? ` ${p.payrollScenarioNote.en}` : ""}`,
      },
      expectedAnswer: employerCost,
      unit: { ar: cur, en: cur },
      tolerance: Math.max(1, employerCost * 0.01),
      explanation: {
        ar: `${contributorySalary.toLocaleString("en-US")} × ${p.employerSocialPercent}% = ${employerCost.toLocaleString("en-US")} ${cur} لصالح ${p.institution.ar} — نسبة لا توجد بهذا التركيب في دولة أخرى بالمنصة.`,
        en: `${contributorySalary.toLocaleString("en-US")} × ${p.employerSocialPercent}% = ${employerCost.toLocaleString("en-US")} ${cur} to ${p.institution.en} — a rate combination unique to this country on the platform.`,
      },
      sourceSectionId: pack.sections[2]?.id ?? "payroll",
      xp: 30,
    },
    {
      ...base,
      id: `country-${pack.code.toLowerCase()}-invoice-tax`,
      kind: "invoice-tax",
      title: {
        ar: `فاتورة ${pack.name.ar}: ضريبة وقيد`,
        en: `${pack.name.en} invoice: tax and journal`,
      },
      scenario: {
        ar: `فاتورة مورد صافية ${invoiceNet.toLocaleString("en-US")} ${cur} في ${pack.name.ar} بمستند: ${p.document.ar}. ما مبلغ الضريبة الذي يرحل لحساب مدخلات 1150؟`,
        en: `A supplier invoice net ${invoiceNet.toLocaleString("en-US")} ${cur} in ${pack.name.en} with document: ${p.document.en}. What tax amount posts to input account 1150?`,
      },
      expectedAnswer: tax?.tax ?? 0,
      unit: { ar: cur, en: cur },
      tolerance: Math.max(1, (tax?.tax ?? 0) * 0.01),
      explanation: pack.simulation.vatInForce
        ? {
            ar: `نسبة ${pack.simulation.vatRatePercent}% × ${invoiceNet.toLocaleString("en-US")} = ${(tax?.tax ?? 0).toLocaleString("en-US")} ${cur} مدين 1150، والإجمالي ${(tax?.gross ?? invoiceNet).toLocaleString("en-US")} دائن ذمم 2010.`,
            en: `${pack.simulation.vatRatePercent}% × ${invoiceNet.toLocaleString("en-US")} = ${(tax?.tax ?? 0).toLocaleString("en-US")} ${cur} debit 1150, gross ${(tax?.gross ?? invoiceNet).toLocaleString("en-US")} credit AP 2010.`,
          }
        : {
            ar: `لا VAT عامة في ${pack.name.ar}: الضريبة صفر، ولا قيد 1150/2050، والإجمالي يساوي الصافي ${invoiceNet.toLocaleString("en-US")} ${cur}. ترحيل أي ضريبة هنا خطأ محلي شائع.`,
            en: `No general VAT in ${pack.name.en}: tax is zero, no 1150/2050 posting, gross equals net ${invoiceNet.toLocaleString("en-US")} ${cur}. Posting any tax here is a common local error.`,
          },
      sourceSectionId: "vat",
      xp: 30,
    },
    {
      ...base,
      id: `country-${pack.code.toLowerCase()}-end-of-service`,
      kind: "end-of-service",
      title: {
        ar: `نهاية خدمة ${pack.name.ar}`,
        en: `${pack.name.en} end of service`,
      },
      scenario: {
        ar: `${p.eosScenario.ar}. آخر أجر شهري ${eosSalary.toLocaleString("en-US")} ${cur} ومدة الخدمة ${years} سنوات. احسب المستحق.`,
        en: `${p.eosScenario.en}. Last monthly wage ${eosSalary.toLocaleString("en-US")} ${cur}, service ${years} years. Compute the entitlement.`,
      },
      expectedAnswer: eos,
      unit: { ar: cur, en: cur },
      tolerance: Math.max(1, eos * 0.01),
      explanation: {
        ar: `${eosSalary.toLocaleString("en-US")} × ${p.eosMonthsPerYear} شهر/سنة × ${years} سنوات = ${eos.toLocaleString("en-US")} ${cur} وفق قاعدة ${pack.name.ar} في هذا السيناريو.`,
        en: `${eosSalary.toLocaleString("en-US")} × ${p.eosMonthsPerYear} month/year × ${years} years = ${eos.toLocaleString("en-US")} ${cur} under the ${pack.name.en} rule in this scenario.`,
      },
      sourceSectionId: pack.sections[3]?.id ?? "labour-eos",
      xp: 40,
    },
    {
      ...base,
      id: `country-${pack.code.toLowerCase()}-filing-deadline`,
      kind: "filing-deadline",
      title: {
        ar: `موعد إقرار ${pack.name.ar}`,
        en: `${pack.name.en} filing deadline`,
      },
      scenario: {
        ar: `${p.filingScenario.ar}. كم يوماً متاحاً في نافذة التقديم/السداد المذكورة؟`,
        en: `${p.filingScenario.en}. How many days are available in the stated filing/payment window?`,
      },
      expectedAnswer: p.filingWindowDays,
      unit: { ar: "يوم", en: "days" },
      tolerance: 0,
      explanation: {
        ar: `النافذة ${p.filingWindowDays} يوماً — موعد محلي يرتبط بـ${p.institution.ar} و${p.document.ar}، ويفوتك إن طبقت موعد دولة أخرى.`,
        en: `The window is ${p.filingWindowDays} days — a local deadline tied to ${p.institution.en} and ${p.document.en}; applying another country's date misses it.`,
      },
      sourceSectionId: "vat",
      xp: 20,
    },
  ];
}


/**
 * Deep-focus extra graded tasks for Egypt, Saudi Arabia and the UAE
 * (owner focus 2026-12-17, Saudi added at equal focus 2026-12-18):
 * the generic four tasks only tested the NOSI/GOSI/GPSSA caps.
 * These inject the next layer of each pack into assessment — NOSI floor,
 * Egypt 5% production-equipment VAT, Egypt 22.5% corporate tax, GPSSA
 * government support below AED 20,000, UAE corporate-tax threshold,
 * 2026 volumetric excise, and UAE gratuity beyond five years. Figures
 * are the packs' official-source figures (ETA/NOSI, ZATCA/GOSI, FTA/GPSSA).
 */
function buildDeepFocusTasks(pack: CountryPack): CountryTask[] {
  const base = { countryCode: pack.code, reviewAfterDays: [1, 3, 7, 21] };
  if (pack.code === "EG") {
    return [
      {
        ...base, id: "country-eg-nosi-floor", kind: "payroll-social",
        title: { ar: "مصر: حد NOSI الأدنى للأجر التأميني", en: "Egypt: NOSI insurable-wage floor" },
        scenario: { ar: "موظف مؤمن عليه في مصر راتبه الشهري 2,000 جنيه في 2026. احسب حصة صاحب العمل في التأمينات الاجتماعية NOSI بنسبة 18.75%، علماً بأن الحد الأدنى للأجر التأميني 2,700 جنيه والحد الأقصى 16,700 جنيه، وحصة الموظف 11%.", en: "An insured employee in Egypt earns EGP 2,000/month in 2026. Compute the employer NOSI share at 18.75%, given the insurable-wage band is EGP 2,700 minimum to EGP 16,700 maximum and the employee share is 11%." },
        expectedAnswer: 506.25, unit: { ar: "EGP", en: "EGP" }, tolerance: 1,
        explanation: { ar: "الراتب دون الحد الأدنى، فيحسب الاشتراك على 2,700 لا على 2,000: ‏2,700 × 18.75% = 506.25 جنيه لصاحب العمل، وحصة الموظف 2,700 × 11% = 297 جنيهاً. الحساب على الراتب الفعلي وحده خطأ شائع.", en: "Salary is below the floor, so contributions use EGP 2,700, not EGP 2,000: 2,700 x 18.75% = EGP 506.25 employer share, and employee share 2,700 x 11% = EGP 297. Using actual salary alone is the common error." },
        sourceSectionId: "payroll-social-insurance", xp: 40,
      },
      {
        ...base, id: "country-eg-machinery-vat", kind: "invoice-tax",
        title: { ar: "مصر: ضريبة معدات إنتاج الخدمة 5%", en: "Egypt: 5% VAT on service-production equipment" },
        scenario: { ar: "منشأة خدمية مصرية مسجلة اشترت معدات لازمة لتأدية خدمتها من السوق المحلي بصافي 2,000,000 جنيه، وقدمت المستندات الفنية وشهادة التسجيل المطلوبة، بفاتورة إلكترونية ETA. ما مبلغ ضريبة القيمة المضافة الذي يرحل مديناً لحساب مدخلات 1150؟", en: "A registered Egyptian service business buys equipment needed to perform its service locally for EGP 2,000,000 net, with the required technical documents and registration certificate, on an ETA e-invoice. What VAT amount posts as a debit to input account 1150?" },
        expectedAnswer: 100000, unit: { ar: "EGP", en: "EGP" }, tolerance: 1000,
        explanation: { ar: "الآلات والمعدات المستخدمة في إنتاج سلعة أو تأدية خدمة بالمستندات المطلوبة تخضع لـ5% لا للسعر العام 14%: ‏2,000,000 × 5% = 100,000 جنيه مدين 1150، والإجمالي 2,100,000 جنيه دائن ذمم 2010. تطبيق 14% يعطي 280,000 جنيه وهو الخطأ المستهدف.", en: "Machinery/equipment used to produce goods or perform a service, with the required documents, takes 5%, not the 14% standard rate: 2,000,000 x 5% = EGP 100,000 debit 1150, gross EGP 2,100,000 credit AP 2010. Applying 14% gives EGP 280,000, the target error." },
        sourceSectionId: "vat", xp: 40,
      },
      {
        ...base, id: "country-eg-corporate-tax", kind: "corporate-tax",
        title: { ar: "مصر: ضريبة الشركات 22.5%", en: "Egypt: 22.5% corporate tax" },
        scenario: { ar: "شركة مصرية خاضعة للسعر العام حققت ربحاً ضريبياً صافياً قدره 4,000,000 جنيه عن سنتها المالية، ولا ينطبق عليها نظام مبسط أو سعر قطاعي خاص. احسب ضريبة الشركات المستحقة، علماً بأن الإقرار السنوي يقدم خلال 4 أشهر من نهاية السنة المالية.", en: "An Egyptian company under the general rate has net taxable profit of EGP 4,000,000 for its financial year, with no simplified regime or special sector rate. Compute corporate tax due; the annual return is filed within 4 months of year-end." },
        expectedAnswer: 900000, unit: { ar: "EGP", en: "EGP" }, tolerance: 9000,
        explanation: { ar: "السعر العام لضريبة الشركات في مصر 22.5%: ‏4,000,000 × 22.5% = 900,000 جنيه، تقيد مصروف ضريبة مقابل التزام ضريبي، ولا تخلط مع ضريبة القيمة المضافة 14% أو التأمينات.", en: "Egypt's general corporate tax rate is 22.5%: 4,000,000 x 22.5% = EGP 900,000, recorded as tax expense against a tax liability, not confused with 14% VAT or social insurance." },
        sourceSectionId: "income-corporate-tax", xp: 40,
      },
      {
        ...base, id: "country-eg-withholding-nonresident", kind: "withholding-tax",
        title: { ar: "مصر: خصم من المنبع على خدمات غير مقيم 20%", en: "Egypt: 20% withholding on non-resident services" },
        scenario: { ar: "شركة مصرية دفعت 500,000 جنيه مقابل خدمات قدمها غير مقيم، ولا توجد اتفاقية ازدواج ضريبي تخفض النسبة. احسب مبلغ الخصم من المنبع الذي يورد لمصلحة الضرائب المصرية، علماً بأن النسبة 20% على خدمات غير المقيمين.", en: "An Egyptian company pays EGP 500,000 for services rendered by a non-resident, with no tax treaty reducing the rate. Compute the withholding tax remitted to the Egyptian Tax Authority, given the rate is 20% on non-resident services." },
        expectedAnswer: 100000, unit: { ar: "EGP", en: "EGP" }, tolerance: 1000,
        explanation: { ar: "الخصم من المنبع 500,000 × 20% = 100,000 جنيه يورد لمصلحة الضرائب، ويستلم غير المقيم 400,000 جنيه صافياً. لا يخلط الخصم مع ضريبة القيمة المضافة 14% ولا مع ضريبة الشركات 22.5%، وهو التزام على الدافع لا مصروف إضافي عليه ما لم يتفق على تحمل الضريبة.", en: "Withholding is 500,000 x 20% = EGP 100,000 remitted to the Tax Authority, and the non-resident receives EGP 400,000 net. It is not 14% VAT or 22.5% corporate tax, and it is the payer's remittance obligation, not an extra expense unless gross-up was agreed." },
        sourceSectionId: "income-corporate-tax", xp: 40,
      },
      {
        ...base, id: "country-eg-credit-note-vat", kind: "credit-note",
        title: { ar: "مصر: إشعار دائن ETA وعكس ضريبة المخرجات", en: "Egypt: ETA credit note reversing output VAT" },
        scenario: { ar: "باعت شركة مصرية مسجلة بضاعة بفاتورة إلكترونية ETA صافيها 200,000 جنيه وضريبة قيمة مضافة 14%، ثم رد العميل بضاعة صافيها 50,000 جنيه فأصدرت الشركة إشعاراً دائناً إلكترونياً مرتبطاً بالفاتورة الأصلية في الفترة نفسها. احسب مبلغ ضريبة المخرجات الذي يعكس (يخفض) في حساب 2050.", en: "A registered Egyptian company sells goods on an ETA e-invoice of EGP 200,000 net plus 14% VAT, then the customer returns goods of EGP 50,000 net and the company issues an electronic credit note linked to the original invoice in the same period. Compute the output VAT reversed (reduced) in account 2050." },
        expectedAnswer: 7000, unit: { ar: "EGP", en: "EGP" }, tolerance: 70,
        explanation: { ar: "يعكس من ضريبة المخرجات 50,000 × 14% = 7,000 جنيه: مدين مردودات مبيعات 50,000 ومدين ضريبة مخرجات 2050 بمبلغ 7,000، ودائن ذمم العملاء 1100 بمبلغ 57,000 جنيه. لا تعدل الفاتورة الأصلية ولا يحذف قيدها؛ يعالج الرد بإشعار دائن مرتبط بها ويظهر أثره في إقرار نموذج 10 للفترة.", en: "Output VAT reversed is 50,000 x 14% = EGP 7,000: debit sales returns 50,000 and debit output VAT 2050 by 7,000, credit receivables 1100 by EGP 57,000. The original invoice and its entry are never edited or deleted; the return is handled by a linked credit note reflected in the period's Form 10." },
        sourceSectionId: "e-invoicing-eta", xp: 40,
      },
      {
        ...base, id: "country-eg-eta-rejected-input-vat", kind: "invoice-tax",
        title: { ar: "مصر: رفض فاتورة ETA وعكس ضريبة المدخلات", en: "Egypt: ETA invoice rejection reversing input VAT" },
        scenario: { ar: "استلمت شركة مصرية مسجلة فاتورة إلكترونية ETA من مورد صافيها 100,000 جنيه وضريبة قيمة مضافة 14%، فرحلت الضريبة مدخلات في حساب 1150، ثم رفضت الفاتورة عبر منظومة ETA خلال المهلة المقررة لنوع المستند لخطأ في بياناتها قبل اعتمادها. احسب مبلغ ضريبة المدخلات الذي يجب عكسه من حساب 1150.", en: "A registered Egyptian company receives an ETA e-invoice from a supplier for EGP 100,000 net plus 14% VAT and posts the VAT as input tax in account 1150, then rejects the invoice through the ETA system within the window set for that document type because of wrong data, before it is relied on. Compute the input VAT that must be reversed out of account 1150." },
        expectedAnswer: 14000, unit: { ar: "EGP", en: "EGP" }, tolerance: 140,
        explanation: { ar: "الضريبة المرحلة خطأ 100,000 × 14% = 14,000 جنيه تعكس كاملة من مدخلات 1150، فلا تخصم في إقرار نموذج 10 ما دامت الفاتورة مرفوضة وغير معتمدة؛ يعاد الإصدار الصحيح من المورد بفاتورة جديدة. بعد انتهاء مهلة الرفض أو الإلغاء لا تحذف الفاتورة، بل يعالج التصحيح بإشعار دائن أو مدين مرتبط بها.", en: "The wrongly posted VAT is 100,000 x 14% = EGP 14,000, reversed in full out of input account 1150, so it is not deducted in the Form 10 return while the invoice stands rejected and unrelied on; the supplier reissues a correct new invoice. Once the rejection/cancellation window has passed the invoice is never deleted; correction is by a linked credit or debit note." },
        sourceSectionId: "e-invoicing-eta", xp: 40,
      },
      {
        ...base, id: "country-eg-form10-reconciliation", kind: "filing-deadline",
        title: { ar: "مصر: مطابقة دفتر ضريبة القيمة المضافة مع نموذج 10", en: "Egypt: VAT ledger to Form 10 reconciliation" },
        scenario: { ar: "في شهر واحد باعت شركة مصرية مسجلة بضاعة صافيها 1,000,000 جنيه بضريبة 14%، وأصدرت إشعاراً دائناً ETA لمردودات صافيها 50,000 جنيه، واشترت مدخلات صافيها 400,000 جنيه بضريبة 14% بفواتير ETA معتمدة، ولا توجد أرصدة مرحلة من فترات سابقة. احسب صافي ضريبة القيمة المضافة المستحقة في إقرار نموذج 10 عن الشهر.", en: "In one month a registered Egyptian company sells goods of EGP 1,000,000 net at 14% VAT, issues an ETA credit note for returns of EGP 50,000 net, and buys inputs of EGP 400,000 net at 14% on accepted ETA invoices, with no balances carried from earlier periods. Compute the net VAT payable in the Form 10 return for the month." },
        expectedAnswer: 77000, unit: { ar: "EGP", en: "EGP" }, tolerance: 770,
        explanation: { ar: "ضريبة المخرجات 1,000,000 × 14% = 140,000، يخصم منها عكس الإشعار الدائن 50,000 × 14% = 7,000 وضريبة المدخلات المعتمدة 400,000 × 14% = 56,000، فالصافي المستحق 140,000 − 7,000 − 56,000 = 77,000 جنيه، ويطابق رصيد حسابي 2050 و1150 قبل الإقرار الذي يقدم بنهاية الشهر التالي. إهمال الإشعار الدائن يعطي 84,000 جنيه وهو الخطأ المستهدف.", en: "Output VAT is 1,000,000 x 14% = EGP 140,000, less the credit-note reversal 50,000 x 14% = EGP 7,000 and accepted input VAT 400,000 x 14% = EGP 56,000, so net payable is 140,000 - 7,000 - 56,000 = EGP 77,000, agreeing to accounts 2050 and 1150 before the return filed by the end of the following month. Ignoring the credit note gives EGP 84,000, the target error." },
        sourceSectionId: "vat", xp: 40,
      },
      {
        ...base, id: "country-eg-salary-tax-bands", kind: "salary-tax",
        title: { ar: "مصر: ضريبة المرتبات بالشرائح والإعفاء الشخصي", en: "Egypt: salary tax bands and personal exemption" },
        scenario: { ar: "موظف في مصر صافي دخله السنوي من المرتب بعد خصم حصة التأمينات الاجتماعية الخاصة به 320,000 جنيه، ولا خصومات أخرى له. احسب ضريبة المرتبات السنوية المستحقة، علماً بأن الإعفاء الشخصي 20,000 جنيه سنوياً، وشرائح صافي الدخل السنوي بعد الإعفاء (حتى 600,000 جنيه) هي: حتى 40,000 بنسبة 0%، ثم حتى 55,000 بنسبة 10%، ثم حتى 70,000 بنسبة 15%، ثم حتى 200,000 بنسبة 20%، ثم حتى 400,000 بنسبة 22.5%، ثم ما زاد بنسبة 25%، ويخصمها صاحب العمل شهرياً من المنبع.", en: "An employee in Egypt has annual net salary income of EGP 320,000 after deducting the employee social-insurance share, with no other deductions. Compute the annual salary tax due, given the EGP 20,000 annual personal exemption and the annual net-income bands after the exemption (up to EGP 600,000): 0% to 40,000, 10% to 55,000, 15% to 70,000, 20% to 200,000, 22.5% to 400,000 and 25% above, withheld monthly by the employer." },
        expectedAnswer: 52250, unit: { ar: "EGP", en: "EGP" }, tolerance: 100,
        explanation: { ar: "الوعاء بعد الإعفاء الشخصي 320,000 − 20,000 = 300,000 جنيه، ويحسب شريحة شريحة لا بسعر أعلى شريحة على الكل: 40,000 × 0% = 0، و15,000 × 10% = 1,500، و15,000 × 15% = 2,250، و130,000 × 20% = 26,000، و100,000 × 22.5% = 22,500، فالمجموع 52,250 جنيهاً سنوياً يخصم شهرياً من المنبع مع تسوية سنوية. تطبيق 22.5% على الوعاء كله يعطي 67,500 جنيه وهو الخطأ المستهدف، ونسيان الإعفاء الشخصي خطأ آخر.", en: "Taxable base after the personal exemption is 320,000 - 20,000 = EGP 300,000, taxed band by band, never at the top rate on the whole: 40,000 x 0% = 0, 15,000 x 10% = 1,500, 15,000 x 15% = 2,250, 130,000 x 20% = 26,000 and 100,000 x 22.5% = 22,500, totalling EGP 52,250 a year, withheld monthly with an annual settlement. Applying 22.5% to the whole base gives EGP 67,500, the target error; forgetting the personal exemption is another." },
        sourceSectionId: "income-corporate-tax", xp: 40,
      },
    ];
  }
  if (pack.code === "AE") {
    return [
      {
        ...base, id: "country-ae-gpssa-gov-support", kind: "payroll-social",
        title: { ar: "الإمارات: دعم الحكومة في GPSSA دون 20,000 درهم", en: "UAE: GPSSA government support below AED 20,000" },
        scenario: { ar: "مواطن إماراتي أول التحاقه بالعمل في 31 أكتوبر 2023 أو بعده، يعمل في القطاع الخاص في دبي (ليست جهة حكومية في أبوظبي أو الشارقة) خاضعاً لمرسوم بقانون 57/2023 لدى GPSSA، وراتب حساب اشتراكه هو راتب عقده الشهري 15,000 درهم. احسب ما يدفعه صاحب العمل فعلياً شهرياً إلى GPSSA، علماً بأن حصة صاحب العمل 15% وحصة الموظف 11% وتتحمل الحكومة 2.5% من حصة صاحب العمل إذا قل راتب حساب الاشتراك عن 20,000 درهم.", en: "An Emirati first employed on or after 31 Oct 2023 works in the private sector in Dubai (not an Abu Dhabi or Sharjah government entity) under GPSSA Decree-Law 57/2023, with a contribution salary equal to the AED 15,000 monthly contract salary. Compute what the employer actually pays monthly to GPSSA, given employer share 15%, employee 11%, and government bears 2.5% of the employer share when the contribution salary is under AED 20,000." },
        expectedAnswer: 1875, unit: { ar: "AED", en: "AED" }, tolerance: 20,
        explanation: { ar: "راتب حساب الاشتراك 15,000 درهم داخل نطاق 3,000–70,000 ودون 20,000، فيدفع صاحب العمل فعلياً 12.5%: ‏15,000 × 12.5% = 1,875 درهماً، وتتحمل الحكومة 375 درهماً، ويدفع الموظف 15,000 × 11% = 1,650 درهماً. دفع 15% كاملة (2,250) يهمل الدعم الحكومي.", en: "Contribution salary AED 15,000 is inside the AED 3,000-70,000 band and under AED 20,000, so the employer effectively pays 12.5%: 15,000 x 12.5% = AED 1,875, government bears AED 375, and the employee pays 15,000 x 11% = AED 1,650. Paying the full 15% (AED 2,250) ignores the government support." },
        sourceSectionId: "payroll", xp: 40,
      },
      {
        ...base, id: "country-ae-corporate-tax", kind: "corporate-tax",
        title: { ar: "الإمارات: ضريبة الشركات فوق 375,000 درهم", en: "UAE: corporate tax above AED 375,000" },
        scenario: { ar: "شركة إماراتية في البر الرئيسي إيراداتها 10,000,000 درهم ودخلها الخاضع لضريبة الشركات 1,375,000 درهم، ولا ينطبق عليها إعفاء الأعمال الصغيرة ولا نظام المنطقة الحرة المؤهلة. احسب ضريبة الشركات المستحقة، علماً بأن النسبة 0% حتى 375,000 درهم و9% على ما زاد.", en: "A UAE mainland company has AED 10,000,000 revenue and AED 1,375,000 taxable income, with no Small Business Relief or qualifying free-zone regime. Compute corporate tax due at 0% up to AED 375,000 and 9% on the excess." },
        expectedAnswer: 90000, unit: { ar: "AED", en: "AED" }, tolerance: 900,
        explanation: { ar: "الخاضع فوق الحد فقط: (1,375,000 − 375,000) × 9% = 1,000,000 × 9% = 90,000 درهم. تطبيق 9% على كامل الدخل يعطي 123,750 درهماً وهو الخطأ الشائع، والإقرار خلال 9 أشهر من نهاية السنة المالية.", en: "Only the excess is taxed: (1,375,000 - 375,000) x 9% = 1,000,000 x 9% = AED 90,000. Applying 9% to all income gives AED 123,750, the common error; the return is due within 9 months of year-end." },
        sourceSectionId: "corporate-tax", xp: 40,
      },
      {
        ...base, id: "country-ae-excise-sweetened", kind: "excise-tax",
        title: { ar: "الإمارات: انتقائية المشروبات المحلاة الحجمية 2026", en: "UAE: 2026 volumetric sweetened-drink excise" },
        scenario: { ar: "منتج إماراتي مسجل للضريبة الانتقائية طرح 20,000 لتر من مشروب محلى يحتوي على 6 غرامات سكر لكل 100 مل خلال فترة شهرية في 2026. احسب الضريبة الانتقائية المستحقة وفق النموذج الحجمي المتدرج، علماً بأن شريحة 5 إلى أقل من 8 غرامات هي 0.79 درهم للتر والإقرار والسداد بحلول يوم 15 من الشهر التالي.", en: "A UAE excise-registered producer releases 20,000 litres of a sweetened drink with 6g sugar per 100ml in a monthly period in 2026. Compute excise due under the tiered volumetric model, where the 5 to under 8g band is AED 0.79/litre, filed and paid by the 15th of the following month." },
        expectedAnswer: 15800, unit: { ar: "AED", en: "AED" }, tolerance: 160,
        explanation: { ar: "المشروبات المحلاة لم تعد نسبة مئوية من السعر: 20,000 لتر × 0.79 درهم/لتر = 15,800 درهم. عند 8 غرامات فأكثر تصبح 1.09 درهم/لتر، ودون 5 غرامات صفر.", en: "Sweetened drinks are no longer a percentage of price: 20,000 litres x AED 0.79/litre = AED 15,800. At 8g or more the rate is AED 1.09/litre, and below 5g it is zero." },
        sourceSectionId: "corporate-tax", xp: 40,
      },
      {
        ...base, id: "country-ae-eos-over-five", kind: "end-of-service",
        title: { ar: "الإمارات: مكافأة نهاية خدمة بعد 7 سنوات", en: "UAE: gratuity after 7 years" },
        scenario: { ar: "وافد في الإمارات أجره الأساسي الشهري الأخير 12,000 درهم وأتم 7 سنوات خدمة مستمرة وانتهت خدمته بما يستحق المكافأة كاملة. احسب مكافأة نهاية الخدمة: 21 يوم أجر أساسي عن كل سنة من أول 5 سنوات و30 يوماً عما زاد، والأجر اليومي هو الأساسي مقسوماً على 30.", en: "An expatriate in the UAE has last monthly basic pay of AED 12,000 and 7 years of continuous service ending with full gratuity entitlement. Compute end-of-service gratuity: 21 days' basic pay per year for the first 5 years and 30 days thereafter, daily pay being basic divided by 30." },
        expectedAnswer: 66000, unit: { ar: "AED", en: "AED" }, tolerance: 660,
        explanation: { ar: "الأيام المستحقة: 5 × 21 + 2 × 30 = 165 يوماً. الأجر اليومي 12,000 ÷ 30 = 400 درهم، فالمكافأة 165 × 400 = 66,000 درهم، ولا GPSSA للوافد.", en: "Entitled days: 5 x 21 + 2 x 30 = 165 days. Daily pay is 12,000 / 30 = AED 400, so gratuity is 165 x 400 = AED 66,000, with no GPSSA for expatriates." },
        sourceSectionId: "payroll", xp: 40,
      },
      {
        ...base, id: "country-ae-gpssa-legacy-1999", kind: "payroll-social",
        title: { ar: "الإمارات: GPSSA قانون 7/1999 بسقف 50,000 درهم", en: "UAE: GPSSA Law 7/1999 capped at AED 50,000" },
        scenario: { ar: "مواطن إماراتي مؤمن عليه لدى GPSSA قبل 31 أكتوبر 2023 فيبقى خاضعاً لقانون 7/1999، يعمل في القطاع الخاص في دبي (ليست جهة حكومية في أبوظبي أو الشارقة)، وراتب عقده الشهري 60,000 درهم. احسب ما يدفعه صاحب العمل فعلياً شهرياً إلى GPSSA، علماً بأن حصة صاحب العمل 15% تتحمل الحكومة منها 2.5% في القطاع الخاص دون حد 20,000 درهم، وحصة الموظف 5%، وراتب حساب الاشتراك محصور بين 1,000 و50,000 درهم.", en: "An Emirati insured with GPSSA before 31 Oct 2023 remains under Law 7/1999, works in the private sector in Dubai (not an Abu Dhabi or Sharjah government entity), and has a monthly contract salary of AED 60,000. Compute what the employer actually pays monthly to GPSSA, given the employer share is 15% with government bearing 2.5% in the private sector with no AED 20,000 threshold, the employee share is 5%, and the contribution salary is clamped to AED 1,000-50,000." },
        expectedAnswer: 6250, unit: { ar: "AED", en: "AED" }, tolerance: 65,
        explanation: { ar: "الراتب يحصر عند سقف نظام 1999 وهو 50,000 درهم لا سقف 70,000 في نظام 2023، ويدفع صاحب العمل فعلياً 12.5%: ‏50,000 × 12.5% = 6,250 درهماً، وتتحمل الحكومة 1,250 درهماً، ويدفع الموظف 50,000 × 5% = 2,500 درهم (إجمالي 20%). تطبيق نظام 2023 (11% وسقف 70,000 وحد دعم 20,000) على مؤمن قديم هو الخطأ المستهدف.", en: "Salary clamps at the 1999 cap of AED 50,000, not the 2023 cap of AED 70,000, and the employer effectively pays 12.5%: 50,000 x 12.5% = AED 6,250, government bears AED 1,250, and the employee pays 50,000 x 5% = AED 2,500 (20% total). Applying the 2023 regime (11%, AED 70,000 cap, AED 20,000 support threshold) to a legacy insured is the target error." },
        sourceSectionId: "payroll", xp: 40,
      },
      {
        ...base, id: "country-ae-gpssa-late-registration", kind: "payroll-social",
        title: { ar: "الإمارات: غرامة تأخير تسجيل GPSSA", en: "UAE: GPSSA late-registration penalty" },
        scenario: { ar: "شركة خاصة في دبي أخرت تسجيل 3 مواطنين إماراتيين لدى GPSSA مدة 12 يوماً بعد مهلة التسجيل البالغة 30 يوماً من التحاق كل منهم بالعمل. احسب إجمالي مبلغ التأخير المستحق، علماً بأنه 200 درهم عن كل يوم تأخير لكل مؤمن عليه.", en: "A Dubai private company registers 3 Emirati employees with GPSSA 12 days after the 30-day registration deadline from each joining date. Compute the total late amount due, given it is AED 200 per day of delay per insured." },
        expectedAnswer: 7200, unit: { ar: "AED", en: "AED" }, tolerance: 75,
        explanation: { ar: "مبلغ التأخير 3 مؤمنين × 12 يوماً × 200 درهم = 7,200 درهم، وهو مبلغ إضافي لا يعفي من الاشتراكات نفسها المستحقة من تاريخ الالتحاق. التسجيل خلال 30 يوماً وإبلاغ انتهاء الخدمة خلال 15 يوماً والسداد من أول الشهر التالي حتى يوم 15 منه.", en: "The late amount is 3 insured x 12 days x AED 200 = AED 7,200, an additional amount that does not remove the contributions themselves due from the joining date. Register within 30 days, notify end of service within 15 days, and pay from the 1st to the 15th of the following month." },
        sourceSectionId: "payroll", xp: 40,
      },
      {
        ...base, id: "country-ae-gpssa-gcc-extension", kind: "payroll-social",
        title: { ar: "الإمارات: مد الحماية التأمينية لمواطن خليجي عبر GPSSA", en: "UAE: GCC insurance protection extension via GPSSA" },
        scenario: { ar: "مواطن بحريني يعمل في جهة حكومية في دبي، وراتب حساب اشتراكه وفق قانون بلده (الأساسي مع العلاوة الاجتماعية) 20,000 درهم شهرياً. في نظام مد الحماية التأمينية الخليجي حصة صاحب العمل في بلده 17% وحصة الموظف 7%، ولا يلزم صاحب العمل في الإمارات بأكثر من حصته عن المواطن الإماراتي وهي 15%، ويتحمل الموظف أي فرق. احسب ما يخصم شهرياً من الموظف البحريني ويسدد عبر GPSSA.", en: "A Bahraini national works for a government entity in Dubai with a subscription salary under his home law (basic plus social allowance) of AED 20,000 a month. Under the GCC insurance protection extension system his home employer share is 17% and employee share 7%, the UAE employer is not required to pay more than its 15% share for an Emirati, and the employee bears any difference. Compute the monthly amount deducted from the Bahraini employee and remitted through GPSSA." },
        expectedAnswer: 1800, unit: { ar: "AED", en: "AED" }, tolerance: 20,
        explanation: { ar: "يسجل صاحب العمل في الإمارات الموظف الخليجي لدى GPSSA ويسدد وفق قانون بلده، لكن حصته لا تتجاوز 15% عن المواطن الإماراتي: يدفع 20,000 × 15% = 3,000 درهم، ويتحمل الموظف حصته 7% مضافاً إليها فرق حصة صاحب العمل 2%، أي 20,000 × 9% = 1,800 درهم، فيصل الإجمالي 4,800 درهم. خصم 7% فقط (1,400) يهمل قاعدة تحمل الفرق.", en: "The UAE employer registers the GCC employee with GPSSA and remits under the home-country law, but its share cannot exceed the 15% it pays for an Emirati: it pays 20,000 x 15% = AED 3,000, and the employee bears his 7% plus the 2% employer-share difference, i.e. 20,000 x 9% = AED 1,800, for a total of AED 4,800. Deducting only 7% (AED 1,400) ignores the difference rule." },
        sourceSectionId: "payroll", xp: 40,
      },
      {
        ...base, id: "country-ae-eos-alternative-savings", kind: "end-of-service",
        title: { ar: "الإمارات: نظام الادخار البديل لمكافأة نهاية الخدمة", en: "UAE: alternative end-of-service savings scheme" },
        scenario: { ar: "اشتركت شركة خاصة في دبي اختياراً في نظام الادخار البديل لمكافأة نهاية الخدمة وفق قرار مجلس الوزراء 96/2023، وأدرجت موظفاً أكمل أكثر من خمس سنوات خدمة لديها راتبه الأساسي الشهري 10,000 درهم. احسب الاشتراك الأساسي الشهري الذي تحوله الشركة إلى صندوق الاستثمار المعتمد، علماً بأنه 5.83% من الأساسي حتى خمس سنوات و8.33% بعدها، ولا يخصم من راتب الموظف.", en: "A Dubai private company voluntarily joins the alternative end-of-service savings scheme under Cabinet Resolution 96/2023 and enrols an employee with more than five years of service with it whose monthly basic salary is AED 10,000. Compute the monthly basic contribution the company transfers to the approved investment fund, given it is 5.83% of basic salary up to five years and 8.33% thereafter, and is not deducted from the employee's salary." },
        expectedAnswer: 833, unit: { ar: "AED", en: "AED" }, tolerance: 10,
        explanation: { ar: "تجاوزت الخدمة خمس سنوات، فالاشتراك الأساسي 10,000 × 8.33% = 833 درهماً شهرياً يحول إلى الصندوق المعتمد خلال 15 يوماً من بداية الشهر، ولا يخصم من الموظف؛ ويجوز للموظف اشتراك اختياري إضافي حتى 25% من إجمالي أجره. تطبيق 5.83% يعطي 583 درهماً وهو سعر ما قبل خمس سنوات، والنظام اختياري لصاحب العمل ولا يلغي مكافأة ما قبل الإدراج.", en: "Service exceeds five years, so the basic contribution is 10,000 x 8.33% = AED 833 a month, transferred to the approved fund within 15 days of the start of the month and not deducted from the employee; the employee may add voluntary contributions up to 25% of total wage. Applying 5.83% gives AED 583, the pre-five-year rate, and the scheme is voluntary for the employer and does not cancel gratuity accrued before enrolment." },
        sourceSectionId: "payroll", xp: 40,
      },
    ];
  }
  if (pack.code === "SA") {
    return [
      {
        ...base, id: "country-sa-gosi-new-entrant", kind: "payroll-social",
        title: { ar: "السعودية: GOSI الداخل الجديد من يوليو 2026", en: "Saudi: GOSI new entrant from July 2026" },
        scenario: { ar: "سعودي أول اشتراك له في التأمينات الاجتماعية في 3 يوليو 2024 أو بعده دون أي مدة اشتراك سابقة، فيخضع لنظام التأمينات الاجتماعية الجديد، وأجر اشتراكه (الأساسي + بدل السكن) 10,000 ريال شهرياً في أغسطس 2026. احسب حصة صاحب العمل الشهرية في GOSI، علماً بأن فرع المعاشات 10% على كل طرف من يوليو 2026، وساند 0.75% على كل طرف، والأخطار المهنية 2% على صاحب العمل.", en: "A Saudi first insured on or after 3 July 2024 with no earlier contribution period is under the new Social Insurance Law, with a contribution wage (basic + housing) of SAR 10,000 a month in August 2026. Compute the employer's monthly GOSI share, given annuities are 10% per side from July 2026, SANED 0.75% per side, and occupational hazards 2% on the employer." },
        expectedAnswer: 1275, unit: { ar: "SAR", en: "SAR" }, tolerance: 15,
        explanation: { ar: "حصة صاحب العمل للداخل الجديد من يوليو 2026 إلى يونيو 2027 هي 12.75% (معاشات 10% + ساند 0.75% + أخطار مهنية 2%): 10,000 × 12.75% = 1,275 ريالاً، وحصة الموظف 10.75% = 1,075 ريالاً. تطبيق نسب النظام السابق 11.75%/9.75% على داخل جديد هو الخطأ المستهدف، وترتفع المعاشات نصف نقطة على كل طرف كل يوليو حتى 11% في 2028.", en: "The new-entrant employer share from July 2026 to June 2027 is 12.75% (annuities 10% + SANED 0.75% + occupational hazards 2%): 10,000 x 12.75% = SAR 1,275, and the employee share is 10.75% = SAR 1,075. Applying the legacy 11.75%/9.75% rates to a new entrant is the target error; annuities rise half a point per side each July to 11% in 2028." },
        sourceSectionId: "payroll-gosi", xp: 40,
      },
      {
        ...base, id: "country-sa-gosi-non-saudi", kind: "payroll-social",
        title: { ar: "السعودية: GOSI غير السعودي أخطار مهنية فقط", en: "Saudi: GOSI for non-Saudis is hazards only" },
        scenario: { ar: "موظف غير سعودي في شركة سعودية أجر اشتراكه (الأساسي + بدل السكن) 10,000 ريال شهرياً. احسب ما يدفعه صاحب العمل شهرياً إلى GOSI عن هذا الموظف، وما يخصم من الموظف نفسه.", en: "A non-Saudi employee in a Saudi company has a contribution wage (basic + housing) of SAR 10,000 a month. Compute what the employer pays monthly to GOSI for this employee, and what is deducted from the employee." },
        expectedAnswer: 200, unit: { ar: "SAR", en: "SAR" }, tolerance: 5,
        explanation: { ar: "غير السعودي يخضع لفرع الأخطار المهنية فقط بنسبة 2% على صاحب العمل: 10,000 × 2% = 200 ريال، ولا يخصم منه شيء ولا معاشات ولا ساند له. خصم نسبة السعودي منه أو تحميل صاحب العمل 11.75% خطأ شائع في الرواتب المختلطة.", en: "A non-Saudi is covered by occupational hazards only at 2% on the employer: 10,000 x 2% = SAR 200, with nothing deducted from the employee and no annuities or SANED. Deducting the Saudi rate from him, or charging the employer 11.75%, is the common mixed-payroll error." },
        sourceSectionId: "payroll-gosi", xp: 40,
      },
      {
        ...base, id: "country-sa-zakat-base", kind: "corporate-tax",
        title: { ar: "السعودية: الزكاة على الوعاء الزكوي لا على الربح", en: "Saudi: zakat on the zakat base, not profit" },
        scenario: { ar: "شركة سعودية مملوكة بالكامل لمواطنين سعوديين سنتها المالية هجرية، ووعاؤها الزكوي المحسوب وفق لائحة جباية الزكاة (حقوق الملكية والالتزامات طويلة الأجل بعد الحسميات النظامية) 4,000,000 ريال، وربحها الصافي المعدل 1,000,000 ريال. احسب الزكاة المستحقة، علماً بأن نسبتها 2.5% من الوعاء الزكوي للسنة الهجرية.", en: "A wholly Saudi-owned company with a Hijri financial year has a zakat base computed under the Zakat Collection Regulations (equity and long-term liabilities after statutory deductions) of SAR 4,000,000 and adjusted net profit of SAR 1,000,000. Compute zakat due at 2.5% of the zakat base for a Hijri year." },
        expectedAnswer: 100000, unit: { ar: "SAR", en: "SAR" }, tolerance: 1000,
        explanation: { ar: "الزكاة 4,000,000 × 2.5% = 100,000 ريال على الوعاء الزكوي، وهو مقياس صافي أموال لا مقياس ربح، فقد تستحق الزكاة في سنة خسارة. الربح المعدل حد أدنى للوعاء لا بديل عنه: لو قل الوعاء المحسوب عن الربح المعدل لكان الربح المعدل هو الوعاء. وتعدل النسبة بأيام السنة إن لم تكن هجرية، والإقرار والسداد خلال 120 يوماً من نهاية السنة المالية.", en: "Zakat is 4,000,000 x 2.5% = SAR 100,000 on the zakat base, a net-funds measure rather than a profit measure, so zakat can be due in a loss year. Adjusted profit is a floor for the base, not a substitute: if the computed base were below adjusted profit, adjusted profit would be the base. The rate is prorated by days for a non-Hijri year, and filing and payment are within 120 days of year-end." },
        sourceSectionId: "zakat-income-tax", xp: 40,
      },
      {
        ...base, id: "country-sa-mixed-ownership", kind: "corporate-tax",
        title: { ar: "السعودية: ملكية مختلطة زكاة وضريبة دخل معاً", en: "Saudi: mixed ownership pays zakat and income tax" },
        scenario: { ar: "شركة مقيمة في السعودية مملوكة بنسبة 60% لشريك أجنبي غير خليجي و40% لشريك سعودي، سنتها المالية هجرية، ربحها الصافي المعدل 1,000,000 ريال ووعاؤها الزكوي 4,000,000 ريال. احسب إجمالي ما يستحق عليها من زكاة وضريبة دخل معاً، علماً بأن ضريبة الدخل 20% على حصة الأجنبي من الربح والزكاة 2.5% على حصة السعودي من الوعاء.", en: "A Saudi resident company owned 60% by a non-GCC foreign partner and 40% by a Saudi partner, with a Hijri financial year, has adjusted net profit of SAR 1,000,000 and a zakat base of SAR 4,000,000. Compute its total zakat plus income tax, given income tax is 20% on the foreign share of profit and zakat 2.5% on the Saudi share of the base." },
        expectedAnswer: 160000, unit: { ar: "SAR", en: "SAR" }, tolerance: 1600,
        explanation: { ar: "الملكية المختلطة تخضع للنظامين معاً بنسبة الملكية: ضريبة دخل 20% × (60% × 1,000,000) = 120,000 ريال، وزكاة 2.5% × (40% × 4,000,000) = 40,000 ريال، والإجمالي 160,000 ريال. اختيار نظام واحد للشركة كلها أو تطبيق النسبتين على الربح نفسه خطأ مستهدف.", en: "Mixed ownership is under both regimes pro rata: income tax 20% x (60% x 1,000,000) = SAR 120,000, zakat 2.5% x (40% x 4,000,000) = SAR 40,000, total SAR 160,000. Choosing one regime for the whole company, or applying both rates to the same profit, is the target error." },
        sourceSectionId: "zakat-income-tax", xp: 40,
      },
      {
        ...base, id: "country-sa-withholding-management", kind: "withholding-tax",
        title: { ar: "السعودية: استقطاع أتعاب إدارة لغير مقيم 20%", en: "Saudi: 20% withholding on non-resident management fees" },
        scenario: { ar: "شركة سعودية دفعت 500,000 ريال أتعاب إدارة لشركة أم غير مقيمة لا منشأة دائمة لها في المملكة، مقابل خدمات من مصدر سعودي. احسب ضريبة الاستقطاع التي تحجزها الشركة وتوردها إلى ZATCA، علماً بأن أتعاب الإدارة تخضع لـ20% والإتاوات 15% والخدمات الفنية والاستشارية 5%.", en: "A Saudi company pays SAR 500,000 in management fees to a non-resident parent with no permanent establishment in the Kingdom, for Saudi-source services. Compute the withholding tax it deducts and remits to ZATCA, given management fees are 20%, royalties 15%, and technical and consulting services 5%." },
        expectedAnswer: 100000, unit: { ar: "SAR", en: "SAR" }, tolerance: 1000,
        explanation: { ar: "الاستقطاع 500,000 × 20% = 100,000 ريال يورد إلى ZATCA خلال الأيام العشرة الأولى من الشهر التالي للدفع، وتستلم الشركة الأم 400,000 ريال صافياً ما لم يتفق على تحمل الضريبة. تصنيف الدفعة هو القرار: أتعاب إدارة 20% لا خدمات فنية 5% (25,000) ولا إتاوات 15% (75,000).", en: "Withholding is 500,000 x 20% = SAR 100,000, remitted to ZATCA within the first ten days of the month after payment, and the parent receives SAR 400,000 net unless gross-up was agreed. Classifying the payment is the decision: management fees 20%, not technical services 5% (SAR 25,000) or royalties 15% (SAR 75,000)." },
        sourceSectionId: "zakat-income-tax", xp: 40,
      },
      {
        ...base, id: "country-sa-zatca-credit-note", kind: "credit-note",
        title: { ar: "السعودية: إشعار دائن ZATCA وعكس ضريبة المخرجات", en: "Saudi: ZATCA credit note reversing output VAT" },
        scenario: { ar: "باعت شركة سعودية مسجلة بضاعة لمنشأة أخرى بفاتورة ضريبية إلكترونية قياسية معتمدة من منصة فاتورة صافيها 800,000 ريال وضريبة قيمة مضافة 15%، ثم رد العميل بضاعة صافيها 200,000 ريال. احسب ضريبة المخرجات التي تعكس بإشعار دائن إلكتروني مرتبط بالفاتورة الأصلية في حساب 2050.", en: "A registered Saudi company sells goods to another business on a standard e-invoice cleared by the Fatoora platform, SAR 800,000 net plus 15% VAT, then the customer returns goods of SAR 200,000 net. Compute the output VAT reversed by an electronic credit note linked to the original invoice in account 2050." },
        expectedAnswer: 30000, unit: { ar: "SAR", en: "SAR" }, tolerance: 300,
        explanation: { ar: "يعكس من ضريبة المخرجات 200,000 × 15% = 30,000 ريال: مدين مردودات مبيعات 200,000 ومدين ضريبة مخرجات 2050 بمبلغ 30,000، ودائن ذمم العملاء 1100 بمبلغ 230,000 ريال. الفاتورة الصادرة لا تعدل ولا تحذف؛ يصدر إشعار دائن إلكتروني مرتبط بها يخضع للاعتماد نفسه في B2B، ويصدر في موعد أقصاه اليوم الخامس عشر من الشهر التالي لشهر واقعة التعديل.", en: "Output VAT reversed is 200,000 x 15% = SAR 30,000: debit sales returns 200,000 and debit output VAT 2050 by 30,000, credit receivables 1100 by SAR 230,000. An issued invoice is never edited or deleted; a linked electronic credit note is issued, cleared the same way in B2B, no later than the 15th day of the month after the month of the adjustment event." },
        sourceSectionId: "e-invoicing-zatca", xp: 40,
      },
      {
        ...base, id: "country-sa-vat-return-reconciliation", kind: "filing-deadline",
        title: { ar: "السعودية: مطابقة دفتر VAT مع إقرار ZATCA", en: "Saudi: VAT ledger to ZATCA return reconciliation" },
        scenario: { ar: "في فترة ضريبية واحدة باعت شركة سعودية مسجلة بضاعة صافيها 2,000,000 ريال بضريبة 15%، وأصدرت إشعاراً دائناً إلكترونياً لمردودات صافيها 200,000 ريال، واشترت مدخلات صافيها 800,000 ريال بضريبة 15% بفواتير إلكترونية صحيحة، ولا أرصدة مرحلة. احسب صافي ضريبة القيمة المضافة المستحقة في إقرار ZATCA عن الفترة.", en: "In one tax period a registered Saudi company sells goods of SAR 2,000,000 net at 15% VAT, issues an electronic credit note for returns of SAR 200,000 net, and buys inputs of SAR 800,000 net at 15% on valid e-invoices, with no carried balances. Compute net VAT payable in the ZATCA return for the period." },
        expectedAnswer: 150000, unit: { ar: "SAR", en: "SAR" }, tolerance: 1500,
        explanation: { ar: "ضريبة المخرجات 2,000,000 × 15% = 300,000، يخصم منها عكس الإشعار الدائن 200,000 × 15% = 30,000 وضريبة المدخلات 800,000 × 15% = 120,000، فالصافي 150,000 ريال يطابق حسابي 2050 و1150 قبل الإقرار. الفترة شهرية إن تجاوزت التوريدات السنوية 40,000,000 ريال وربع سنوية لغيرها، والإقرار والسداد بنهاية الشهر التالي للفترة. إهمال الإشعار الدائن يعطي 180,000 ريال.", en: "Output VAT is 2,000,000 x 15% = SAR 300,000, less the credit-note reversal 200,000 x 15% = SAR 30,000 and input VAT 800,000 x 15% = SAR 120,000, so net payable is SAR 150,000, agreeing to accounts 2050 and 1150 before the return. The period is monthly where annual supplies exceed SAR 40,000,000 and quarterly otherwise, filed and paid by the end of the month after the period. Ignoring the credit note gives SAR 180,000." },
        sourceSectionId: "vat", xp: 40,
      },
      {
        ...base, id: "country-sa-eos-resignation", kind: "end-of-service",
        title: { ar: "السعودية: مكافأة نهاية خدمة عند الاستقالة بعد 7 سنوات", en: "Saudi: end-of-service award on resignation after 7 years" },
        scenario: { ar: "موظف في السعودية آخر أجر شهري له 12,000 ريال وأتم 7 سنوات خدمة ثم استقال استقالة عادية لا تدخل في حالات الاستحقاق الكامل الاستثنائية. احسب مكافأة نهاية الخدمة المستحقة، علماً بأن الاستحقاق الكامل أجر نصف شهر عن كل سنة من أول 5 سنوات وأجر شهر عما زاد، وأن المستقيل بعد 5 إلى 10 سنوات يستحق ثلثي المكافأة.", en: "An employee in Saudi Arabia with a last monthly wage of SAR 12,000 completes 7 years of service and resigns ordinarily, outside the exceptional full-entitlement cases. Compute the end-of-service award due, given full entitlement is half a month's wage per year for the first 5 years and one month thereafter, and a resigner after 5 to 10 years receives two-thirds of the award." },
        expectedAnswer: 36000, unit: { ar: "SAR", en: "SAR" }, tolerance: 400,
        explanation: { ar: "المكافأة الكاملة: 5 × 6,000 + 2 × 12,000 = 54,000 ريال. الاستقالة بعد 7 سنوات في شريحة 5 إلى 10 سنوات فتستحق الثلثين: 54,000 × 2/3 = 36,000 ريال. دفع الكاملة عند الاستقالة العادية أو حساب نصف شهر عن السنوات كلها خطآن مستهدفان، ويراعى رصيد الإجازات غير المستعملة منفصلاً.", en: "The full award is 5 x 6,000 + 2 x 12,000 = SAR 54,000. Resignation after 7 years falls in the 5-to-10-year band, so two-thirds is due: 54,000 x 2/3 = SAR 36,000. Paying the full award on ordinary resignation, or half a month for every year, are the target errors; unused leave balance is settled separately." },
        sourceSectionId: "payroll-gosi", xp: 40,
      },
    ];
  }
  if (pack.code === "KW") {
    // Kuwait is next in the Arab/Gulf order after Egypt/Saudi/UAE.
    // Figures re-verified 2026-12-18: PIFSS employer 11.5% / employee
    // 10.5% to KWD 1,500 then 8% to the KWD 2,750 ceiling (Kuwaitis
    // only); foreign-entity income tax 15% (Decree 3/1955 as amended
    // by Law 2/2008); zakat 1% (Law 46/2006), NLST 2.5% listed
    // (Law 19/2000), KFAS 1%; 5% contractor retention until tax
    // clearance; Labour Law 6/2010 Arts. 51-53 indemnity (15 days x
    // first 5 years, month thereafter, 18-month cap, daily wage =
    // monthly/26, resignation shares 0 / half / two-thirds / full).
    return [
      {
        ...base, id: "country-kw-pifss-ceiling", kind: "payroll-social",
        title: { ar: "الكويت: سقف راتب PIFSS التأميني", en: "Kuwait: PIFSS insurable-salary ceiling" },
        scenario: { ar: "موظف كويتي في القطاع الخاص راتبه التأميني الشهري 3,500 دينار. احسب حصة صاحب العمل في تأمينات PIFSS بنسبة 11.5%، علماً بأن سقف الراتب التأميني 2,750 ديناراً شهرياً وأن الوافدين خارج النظام.", en: "A Kuwaiti private-sector employee has a monthly insurable salary of KWD 3,500. Compute the employer PIFSS share at 11.5%, given the insurable-salary ceiling is KWD 2,750/month and expatriates are outside the scheme." },
        expectedAnswer: 316.25, unit: { ar: "KWD", en: "KWD" }, tolerance: 0.01,
        explanation: { ar: "يحصر الراتب عند السقف: 2,750 × 11.5% = 316.250 ديناراً لصاحب العمل، وحصة الموظف القصوى 257.500 دينار. الحساب على 3,500 يعطي 402.500 دينار وهو الخطأ المستهدف، والدينار بثلاث خانات عشرية.", en: "Salary clamps at the ceiling: 2,750 x 11.5% = KWD 316.250 employer share; the employee maximum is KWD 257.500. Using KWD 3,500 gives KWD 402.500, the target error; KWD carries three decimals." },
        sourceSectionId: "payroll-pifss", xp: 40,
      },
      {
        ...base, id: "country-kw-pifss-employee-tier", kind: "payroll-social",
        title: { ar: "الكويت: شريحتا حصة الموظف في PIFSS", en: "Kuwait: two-tier employee PIFSS share" },
        scenario: { ar: "موظف كويتي راتبه التأميني الشهري 2,000 دينار. احسب حصته في PIFSS، علماً بأنها 10.5% حتى 1,500 دينار و8% لما زاد حتى سقف 2,750 ديناراً، وحصة صاحب العمل 11.5%.", en: "A Kuwaiti employee earns KWD 2,000/month insurable salary. Compute the employee PIFSS share, given it is 10.5% up to KWD 1,500 and 8% above that to the KWD 2,750 ceiling, with the employer at 11.5%." },
        expectedAnswer: 197.5, unit: { ar: "KWD", en: "KWD" }, tolerance: 0.01,
        explanation: { ar: "شريحتان: 1,500 × 10.5% = 157.500 و500 × 8% = 40، والمجموع 197.500 دينار. تطبيق 10.5% على كامل الراتب يعطي 210 دنانير وهو الخطأ الشائع، وحصة صاحب العمل 2,000 × 11.5% = 230 ديناراً.", en: "Two tiers: 1,500 x 10.5% = 157.500 and 500 x 8% = 40, totalling KWD 197.500. Applying 10.5% to the whole salary gives KWD 210, the common error; the employer share is 2,000 x 11.5% = KWD 230." },
        sourceSectionId: "payroll-pifss", xp: 40,
      },
      {
        ...base, id: "country-kw-foreign-entity-tax", kind: "corporate-tax",
        title: { ar: "الكويت: ضريبة دخل الكيان الأجنبي 15%", en: "Kuwait: 15% foreign-entity income tax" },
        scenario: { ar: "شركة أجنبية تزاول نشاطاً في الكويت حققت صافي ربح خاضعاً قدره 400,000 دينار في سنة مالية تنتهي في 31 ديسمبر، وهي خارج نطاق الضريبة الدنيا DMTT. احسب ضريبة الدخل المستحقة، واذكر في ذهنك موعد الإقرار.", en: "A foreign company carrying on business in Kuwait earns net taxable profit of KWD 400,000 in a financial year ending 31 December and is outside the DMTT regime. Compute the income tax due, keeping the filing date in mind." },
        expectedAnswer: 60000, unit: { ar: "KWD", en: "KWD" }, tolerance: 1,
        explanation: { ar: "400,000 × 15% = 60,000 دينار (مرسوم 3/1955 المعدل بقانون 2/2008)، والإقرار بحلول اليوم 15 من الشهر الرابع بعد نهاية السنة المالية، أي 15 أبريل هنا. الشركات المملوكة كلياً لكويتيين أو خليجيين خارج ضريبة الدخل هذه، فتطبيقها عليها خطأ مستهدف.", en: "400,000 x 15% = KWD 60,000 (Decree 3/1955 as amended by Law 2/2008), with the return due by the 15th day of the fourth month after year-end, i.e. 15 April here. Wholly Kuwaiti/GCC-owned companies are outside this income tax; applying it to them is the target error." },
        sourceSectionId: "corporate-tax", xp: 40,
      },
      {
        ...base, id: "country-kw-zakat-nlst-kfas", kind: "corporate-tax",
        title: { ar: "الكويت: الزكاة وNLST وKFAS لشركة مساهمة مدرجة", en: "Kuwait: zakat, NLST and KFAS for a listed shareholding company" },
        scenario: { ar: "شركة مساهمة كويتية مدرجة في بورصة الكويت، وأوعية الاحتساب بعد التعديلات القانونية لكل التزام تساوي 2,000,000 دينار. احسب مجموع الزكاة 1% ودعم العمالة الوطنية NLST بنسبة 2.5% ومساهمة KFAS بنسبة 1%.", en: "A Kuwaiti shareholding company listed on Boursa Kuwait has a legally adjusted base of KWD 2,000,000 for each levy. Compute the total of zakat at 1%, NLST at 2.5% and the KFAS contribution at 1%." },
        expectedAnswer: 90000, unit: { ar: "KWD", en: "KWD" }, tolerance: 1,
        explanation: { ar: "الزكاة 20,000 (قانون 46/2006) + NLST ‏50,000 (قانون 19/2000، للمدرجة فقط) + KFAS ‏20,000 = 90,000 دينار، أي 4.5% في هذا السيناريو. إغفال NLST يعطي 40,000 دينار، وتطبيقها على شركة غير مدرجة أو ذات مسؤولية محدودة خطأ مستهدف؛ أوعية الاحتساب تختلف قانوناً وتعدل قبل النسبة.", en: "Zakat 20,000 (Law 46/2006) + NLST 50,000 (Law 19/2000, listed only) + KFAS 20,000 = KWD 90,000, i.e. 4.5% in this scenario. Omitting NLST gives KWD 40,000, and applying it to an unlisted or limited-liability company is the target error; each base is legally adjusted before the rate." },
        sourceSectionId: "corporate-tax", xp: 40,
      },
      {
        ...base, id: "country-kw-contractor-retention", kind: "withholding-tax",
        title: { ar: "الكويت: احتجاز 5% من مستحقات المقاول", en: "Kuwait: 5% retention from contractor payments" },
        scenario: { ar: "جهة كويتية تدفع لمقاول أجنبي دفعة قدرها 800,000 دينار ولم يقدم شهادة براءة ذمة ضريبية بعد. احسب المبلغ المحتجز لحين تقديم الشهادة.", en: "A Kuwaiti payer pays a foreign contractor KWD 800,000 and no tax clearance certificate has been presented yet. Compute the amount retained until the certificate is produced." },
        expectedAnswer: 40000, unit: { ar: "KWD", en: "KWD" }, tolerance: 1,
        explanation: { ar: "800,000 × 5% = 40,000 دينار يحتجز أمانة لحين شهادة براءة الذمة من وزارة المالية، ويصرف للمقاول 760,000 دينار. الاحتجاز ليس ضريبة استقطاع نهائية ولا ضريبة قيمة مضافة، والإفراج عنه دون الشهادة يعرض الدافع للمسؤولية.", en: "800,000 x 5% = KWD 40,000 retained in trust until a Ministry of Finance tax clearance certificate, paying the contractor KWD 760,000. The retention is neither a final withholding tax nor VAT, and releasing it without the certificate exposes the payer." },
        sourceSectionId: "corporate-tax", xp: 40,
      },
      {
        ...base, id: "country-kw-eos-resignation", kind: "end-of-service",
        title: { ar: "الكويت: مكافأة نهاية الخدمة عند الاستقالة", en: "Kuwait: end-of-service indemnity on resignation" },
        scenario: { ar: "عامل بأجر شهري آخر أجره 1,300 دينار، خدم 7 سنوات في عقد غير محدد المدة ثم استقال. احسب مكافأة نهاية الخدمة، علماً بأن الاستحقاق الكامل أجر 15 يوماً عن كل سنة من أول 5 سنوات وأجر شهر عما زاد، والأجر اليومي هو الشهري مقسوماً على 26، والمستقيل بعد 5 إلى 10 سنوات يستحق الثلثين.", en: "A monthly-paid worker on a last wage of KWD 1,300 served 7 years under an indefinite contract and resigned. Compute the indemnity, given full entitlement is 15 days' wage per year for the first 5 years and one month thereafter, daily wage is monthly/26, and a resigner after 5 to 10 years receives two-thirds." },
        expectedAnswer: 4500, unit: { ar: "KWD", en: "KWD" }, tolerance: 1,
        explanation: { ar: "الأجر اليومي 1,300 ÷ 26 = 50 ديناراً. الكاملة: 5 × 15 × 50 + 2 × 1,300 = 3,750 + 2,600 = 6,750 ديناراً. الاستقالة بعد 7 سنوات تستحق الثلثين (مادة 53 من قانون العمل 6/2010): 6,750 × 2/3 = 4,500 دينار. دفع الكاملة أو النصف خطآن مستهدفان.", en: "Daily wage 1,300 / 26 = KWD 50. Full award: 5 x 15 x 50 + 2 x 1,300 = 3,750 + 2,600 = KWD 6,750. Resignation after 7 years earns two-thirds (Labour Law 6/2010 Art. 53): 6,750 x 2/3 = KWD 4,500. Paying the full award or one half are the target errors." },
        sourceSectionId: "payroll-pifss", xp: 40,
      },
      {
        ...base, id: "country-kw-eos-cap", kind: "end-of-service",
        title: { ar: "الكويت: سقف مكافأة نهاية الخدمة سنة ونصف", en: "Kuwait: 18-month indemnity cap" },
        scenario: { ar: "عامل بأجر شهري آخر أجره 1,300 دينار، خدم 25 سنة وأنهى صاحب العمل عقده. احسب المكافأة، علماً بأن الاستحقاق أجر 15 يوماً عن كل سنة من أول 5 سنوات وأجر شهر عما زاد، بسقف أجر سنة ونصف.", en: "A monthly-paid worker on a last wage of KWD 1,300 served 25 years and the employer ended the contract. Compute the indemnity, given entitlement is 15 days' wage per year for the first 5 years and one month thereafter, capped at 18 months' wage." },
        expectedAnswer: 23400, unit: { ar: "KWD", en: "KWD" }, tolerance: 1,
        explanation: { ar: "قبل السقف: 5 × 650 + 20 × 1,300 = 3,250 + 26,000 = 29,250 ديناراً. السقف 18 × 1,300 = 23,400 دينار وهو المستحق (مادة 51). إغفال السقف يعطي 29,250 ديناراً وهو الخطأ المستهدف.", en: "Before the cap: 5 x 650 + 20 x 1,300 = 3,250 + 26,000 = KWD 29,250. The cap is 18 x 1,300 = KWD 23,400, which is what is due (Art. 51). Ignoring the cap gives KWD 29,250, the target error." },
        sourceSectionId: "payroll-pifss", xp: 40,
      },
      {
        ...base, id: "country-kw-no-vat-invoice", kind: "invoice-tax",
        title: { ar: "الكويت: فاتورة بيع دون ضريبة قيمة مضافة", en: "Kuwait: sales invoice with no VAT" },
        scenario: { ar: "شركة كويتية باعت بضاعة بصافي 10,000 دينار داخل الكويت. احسب ضريبة القيمة المضافة على الفاتورة، علماً بأن الكويت لم تطبق ضريبة القيمة المضافة حتى تاريخ مراجعة الحزمة.", en: "A Kuwaiti company sells goods for a net KWD 10,000 inside Kuwait. Compute the VAT on the invoice, given Kuwait has not implemented VAT as of the pack review date." },
        expectedAnswer: 0, unit: { ar: "KWD", en: "KWD" }, tolerance: 0,
        explanation: { ar: "لا ضريبة قيمة مضافة مطبقة، فالضريبة صفر والذمم المدينة 1100 مدينة بكامل 10,000 دينار مقابل إيراد 10,000، دون أي ترحيل لحسابي 1150 أو 2050. تطبيق 5% الخليجية يعطي 500 دينار وهو الخطأ المستهدف؛ الاتفاقية الإطارية لا تعني التطبيق المحلي.", en: "No VAT is in force, so tax is zero and receivables 1100 debit the full KWD 10,000 against revenue of KWD 10,000, with nothing posted to 1150 or 2050. Applying the GCC 5% gives KWD 500, the target error; the framework agreement is not local implementation." },
        sourceSectionId: "vat", xp: 40,
      },
    ];
  }
  if (pack.code === "QA") {
    // Qatar is next in the Arab/Gulf order after Kuwait. Figures
    // re-verified 2026-12-18: GRSIA Law 1/2022 employer 14% /
    // employee 7% of contributory wage (basic + social allowance +
    // housing counted to QAR 6,000), ceiling QAR 100,000/month,
    // Qataris only, paid by the 5th of the following month; income
    // tax Law 24/2018 10% on the non-Qatari/non-GCC ownership share
    // only (wholly Qatari/GCC-owned exempt, petroleum/petrochemical
    // at least 35%), return via Dhareeba within 4 months; final
    // withholding 5% on royalties/interest/commissions/technical
    // service fees to non-residents without a PE, remitted by the
    // 16th of the following month; excise Law 25/2018 as amended by
    // Law 2/2026 from 6 Jul 2026: tobacco/energy/special goods 100%,
    // sweetened drinks volumetric QAR 0.77/litre (5-<8g sugar/100ml)
    // and QAR 1.06/litre (>=8g), carbonated-drinks 50% category
    // abolished; no VAT in force. EOS Labour Law 14/2004 Art. 54:
    // at least 3 weeks' basic wage per year after 1 year.
    return [
      {
        ...base, id: "country-qa-grsia-ceiling", kind: "payroll-social",
        title: { ar: "قطر: سقف الأجر الخاضع لاشتراكات GRSIA", en: "Qatar: GRSIA contributory-wage ceiling" },
        scenario: { ar: "موظف قطري في القطاع الخاص أجره الخاضع للاشتراك شهرياً 120,000 ريال. احسب حصة صاحب العمل في تأمينات GRSIA بنسبة 14%، علماً بأن سقف الأجر الخاضع 100,000 ريال شهرياً وأن الوافدين خارج النظام.", en: "A Qatari private-sector employee has a monthly contributory wage of QAR 120,000. Compute the employer GRSIA share at 14%, given the contributory-wage ceiling is QAR 100,000/month and expatriates are outside the scheme." },
        expectedAnswer: 14000, unit: { ar: "QAR", en: "QAR" }, tolerance: 1,
        explanation: { ar: "يحصر الأجر عند السقف: 100,000 × 14% = 14,000 ريال لصاحب العمل، وحصة الموظف القصوى 7,000 ريال (7%)، ويسدد المجموع بحلول يوم 5 من الشهر التالي. الحساب على 120,000 يعطي 16,800 ريال وهو الخطأ المستهدف.", en: "Wage clamps at the ceiling: 100,000 x 14% = QAR 14,000 employer share; the employee maximum is QAR 7,000 (7%), both paid by the 5th of the following month. Using QAR 120,000 gives QAR 16,800, the target error." },
        sourceSectionId: "payroll-grsia", xp: 40,
      },
      {
        ...base, id: "country-qa-grsia-housing-cap", kind: "payroll-social",
        title: { ar: "قطر: حد بدل السكن في أجر GRSIA الخاضع", en: "Qatar: housing-allowance cap in the GRSIA wage" },
        scenario: { ar: "موظف قطري راتبه الأساسي الشهري 15,000 ريال، وبدل اجتماعي 1,000 ريال، وبدل سكن 9,000 ريال. احسب حصته في GRSIA بنسبة 7%، علماً بأن الأجر الخاضع هو الأساسي والبدل الاجتماعي وبدل السكن بحد أقصى 6,000 ريال لبدل السكن.", en: "A Qatari employee earns QAR 15,000 basic salary, QAR 1,000 social allowance and QAR 9,000 housing allowance monthly. Compute the employee GRSIA share at 7%, given the contributory wage is basic plus social allowance plus housing counted up to QAR 6,000." },
        expectedAnswer: 1540, unit: { ar: "QAR", en: "QAR" }, tolerance: 1,
        explanation: { ar: "الأجر الخاضع: 15,000 + 1,000 + 6,000 (بدل السكن محصوراً) = 22,000 ريال، وحصة الموظف 22,000 × 7% = 1,540 ريالاً، وصاحب العمل 3,080 ريالاً. إدخال بدل السكن كاملاً يعطي أجراً 25,000 وحصة 1,750 ريالاً وهو الخطأ المستهدف.", en: "Contributory wage: 15,000 + 1,000 + 6,000 (housing capped) = QAR 22,000; employee share 22,000 x 7% = QAR 1,540 and employer QAR 3,080. Counting housing in full gives a QAR 25,000 wage and QAR 1,750 share, the target error." },
        sourceSectionId: "payroll-grsia", xp: 40,
      },
      {
        ...base, id: "country-qa-mixed-ownership-tax", kind: "corporate-tax",
        title: { ar: "قطر: ضريبة الدخل على حصة الملكية الأجنبية فقط", en: "Qatar: income tax on the foreign-ownership share only" },
        scenario: { ar: "شركة قطرية مملوكة بنسبة 51% لقطريين و49% لشريك أجنبي غير خليجي، حققت ربحاً خاضعاً قدره 2,000,000 ريال في سنة تنتهي في 31 ديسمبر، وليست نشاطاً نفطياً أو بتروكيماوياً. احسب ضريبة الدخل المستحقة بنسبة 10%.", en: "A Qatari company owned 51% by Qataris and 49% by a non-GCC foreign partner earns taxable profit of QAR 2,000,000 in a year ending 31 December and is not a petroleum or petrochemical activity. Compute income tax due at 10%." },
        expectedAnswer: 98000, unit: { ar: "QAR", en: "QAR" }, tolerance: 1,
        explanation: { ar: "الضريبة على حصة الملكية الأجنبية فقط: 2,000,000 × 49% = 980,000 ريال خاضعة، × 10% = 98,000 ريال (قانون 24/2018)، والإقرار عبر ضريبة Dhareeba خلال 4 أشهر من نهاية السنة، أي 30 أبريل هنا. تطبيق 10% على كامل الربح يعطي 200,000 ريال وهو الخطأ المستهدف، والشركة المملوكة كلياً لقطريين/خليجيين معفاة.", en: "Tax applies only to the foreign-ownership share: 2,000,000 x 49% = QAR 980,000 taxable, x 10% = QAR 98,000 (Law 24/2018), filed via Dhareeba within 4 months of year-end, i.e. 30 April here. Applying 10% to the whole profit gives QAR 200,000, the target error; a wholly Qatari/GCC-owned company is exempt." },
        sourceSectionId: "corporate-tax", xp: 40,
      },
      {
        ...base, id: "country-qa-withholding-services", kind: "withholding-tax",
        title: { ar: "قطر: استقطاع 5% عن خدمات فنية لغير مقيم", en: "Qatar: 5% withholding on technical services to a non-resident" },
        scenario: { ar: "شركة قطرية تدفع 400,000 ريال لشركة غير مقيمة لا منشأة دائمة لها في قطر، مقابل خدمات فنية استُفيد منها في قطر، ولا توجد معاهدة تخفف النسبة. احسب ضريبة الاستقطاع النهائية الواجب خصمها وتوريدها.", en: "A Qatari company pays QAR 400,000 to a non-resident company with no permanent establishment in Qatar for technical services benefited from in Qatar, with no treaty relief. Compute the final withholding tax to deduct and remit." },
        expectedAnswer: 20000, unit: { ar: "QAR", en: "QAR" }, tolerance: 1,
        explanation: { ar: "400,000 × 5% = 20,000 ريال استقطاعاً نهائياً (قانون 24/2018)، يورد مع الإقرار الشهري بحلول يوم 16 من الشهر التالي للدفع، ويصرف للمستفيد 380,000 ريال. الاستقطاع على إجمالي المبلغ لا على صافي ربح المستفيد، وتطبيق 10% يعطي 40,000 ريال وهو خطأ مستهدف.", en: "400,000 x 5% = QAR 20,000 final withholding (Law 24/2018), remitted with the monthly statement by the 16th of the month after payment, paying the beneficiary QAR 380,000. Withholding is on the gross amount, not the beneficiary's net profit; applying 10% gives QAR 40,000, a target error." },
        sourceSectionId: "corporate-tax", xp: 40,
      },
      {
        ...base, id: "country-qa-excise-energy", kind: "excise-tax",
        title: { ar: "قطر: انتقائية مشروبات الطاقة 100%", en: "Qatar: 100% excise on energy drinks" },
        scenario: { ar: "مستورد مسجل للضريبة الانتقائية في قطر طرح للاستهلاك مشروبات طاقة قيمتها الخاضعة للانتقائية (الأعلى من السعر القياسي وسعر البيع بالتجزئة قبل الضريبة) 50,000 ريال. احسب الضريبة الانتقائية المستحقة.", en: "A Qatar excise-registered importer releases energy drinks for consumption with an excise value (the higher of the standard price and the retail price before tax) of QAR 50,000. Compute the excise tax due." },
        expectedAnswer: 50000, unit: { ar: "QAR", en: "QAR" }, tolerance: 1,
        explanation: { ar: "مشروبات الطاقة والتبغ والسلع ذات الطبيعة الخاصة بنسبة 100% (قانون 25/2018): 50,000 × 100% = 50,000 ريال. الانتقائية تفرض مرة واحدة عند الاستيراد أو الإنتاج لا عند كل مرحلة بيع كضريبة القيمة المضافة، وتطبيق 50% يعطي 25,000 ريال وهو خطأ مستهدف.", en: "Energy drinks, tobacco and special-category goods are taxed at 100% (Law 25/2018): 50,000 x 100% = QAR 50,000. Excise is charged once at import or production, not at each sale stage like VAT; applying 50% gives QAR 25,000, a target error." },
        sourceSectionId: "vat", xp: 40,
      },
      {
        ...base, id: "country-qa-excise-sweetened", kind: "excise-tax",
        title: { ar: "قطر: انتقائية المشروبات المحلاة باللتر 2026", en: "Qatar: 2026 volumetric sweetened-drink excise" },
        scenario: { ar: "منتج مسجل في قطر طرح 10,000 لتر من مشروب محلى يحتوي على 9 غرامات سكر لكل 100 مل، بعد 6 يوليو 2026. احسب الضريبة الانتقائية، علماً بأن شريحة 8 غرامات فأكثر هي 1.06 ريال للتر وشريحة 5 إلى أقل من 8 غرامات هي 0.77 ريال للتر.", en: "A Qatar-registered producer releases 10,000 litres of a sweetened drink with 9g sugar per 100ml after 6 July 2026. Compute the excise tax, given the band at 8g or more is QAR 1.06/litre and the 5 to under 8g band is QAR 0.77/litre." },
        expectedAnswer: 10600, unit: { ar: "QAR", en: "QAR" }, tolerance: 1,
        explanation: { ar: "10,000 × 1.06 = 10,600 ريال وفق النموذج الحجمي المتدرج (قانون 2/2026 المعدل لقانون 25/2018، نافذ من 6 يوليو 2026). فئة المشروبات الغازية بنسبة 50% أُلغيت كفئة مستقلة، فتطبيقها على سعر البيع خطأ مستهدف، ودون 5 غرامات لا ضريبة.", en: "10,000 x 1.06 = QAR 10,600 under the tiered volumetric model (Law 2/2026 amending Law 25/2018, effective 6 July 2026). The 50% carbonated-drinks category was abolished as a separate category, so applying it to the sale price is the target error; below 5g there is no tax." },
        sourceSectionId: "vat", xp: 40,
      },
      {
        ...base, id: "country-qa-eos-basic", kind: "end-of-service",
        title: { ar: "قطر: مكافأة نهاية الخدمة على الأجر الأساسي", en: "Qatar: end-of-service gratuity on basic wage" },
        scenario: { ar: "عامل وافد أجره الأساسي الشهري 13,000 ريال وإجمالي أجره مع البدلات 16,000 ريال، خدم 6 سنوات كاملة. احسب مكافأة نهاية الخدمة بالحد الأدنى القانوني، علماً بأنها أجر أساسي 3 أسابيع عن كل سنة بعد إتمام سنة، والأجر الأسبوعي هو الأساسي السنوي مقسوماً على 52.", en: "An expatriate worker on QAR 13,000 monthly basic wage and QAR 16,000 total pay with allowances served 6 full years. Compute the statutory minimum end-of-service gratuity, given it is three weeks' basic wage per year after one year, with weekly wage being annual basic divided by 52." },
        expectedAnswer: 54000, unit: { ar: "QAR", en: "QAR" }, tolerance: 1,
        explanation: { ar: "الأجر الأسبوعي الأساسي: 13,000 × 12 ÷ 52 = 3,000 ريال، فعن كل سنة 9,000 ريال، وعن 6 سنوات 54,000 ريال (قانون العمل 14/2004 مادة 54، حد أدنى يجوز الاتفاق على أعلى منه، ويحسب تناسبياً عن أجزاء السنة). الحساب على إجمالي الأجر 16,000 يعطي نحو 66,462 ريالاً وهو الخطأ المستهدف.", en: "Weekly basic wage: 13,000 x 12 / 52 = QAR 3,000, so QAR 9,000 per year and QAR 54,000 for 6 years (Labour Law 14/2004 Art. 54, a minimum that contract may exceed, pro-rated for part years). Using total pay of QAR 16,000 gives about QAR 66,462, the target error." },
        sourceSectionId: "payroll-grsia", xp: 40,
      },
      {
        ...base, id: "country-qa-no-vat-invoice", kind: "invoice-tax",
        title: { ar: "قطر: فاتورة خدمات دون ضريبة قيمة مضافة", en: "Qatar: service invoice with no VAT" },
        scenario: { ar: "شركة خدمات مهنية قطرية أصدرت فاتورة بصافي 10,000 ريال لعميل داخل قطر. احسب ضريبة القيمة المضافة على الفاتورة، علماً بأن قطر لم تطبق ضريبة القيمة المضافة حتى تاريخ مراجعة الحزمة.", en: "A Qatari professional-services company invoices a domestic client a net QAR 10,000. Compute the VAT on the invoice, given Qatar has not implemented VAT as of the pack review date." },
        expectedAnswer: 0, unit: { ar: "QAR", en: "QAR" }, tolerance: 0,
        explanation: { ar: "لا ضريبة قيمة مضافة مطبقة، فالضريبة صفر والذمم المدينة 1100 مدينة بكامل 10,000 ريال مقابل إيراد 10,000، دون أي ترحيل لحسابي 1150 أو 2050. تطبيق 5% الخليجية يعطي 500 ريال وهو الخطأ المستهدف؛ الاتفاقية الإطارية لا تعني التطبيق المحلي، والانتقائية على سلع محددة ليست VAT على الخدمات.", en: "No VAT is in force, so tax is zero and receivables 1100 debit the full QAR 10,000 against revenue of QAR 10,000, with nothing posted to 1150 or 2050. Applying the GCC 5% gives QAR 500, the target error; the framework agreement is not local implementation, and excise on specified goods is not VAT on services." },
        sourceSectionId: "vat", xp: 40,
      },
    ];
  }
  if (pack.code === "OM") {
    // Oman is next in the Arab/Gulf order after Qatar. Figures
    // re-verified 2026-12-19: SPF (Decree 52/2023) Omani branches —
    // old age/disability/death employer 11% / employee 7.5% and work
    // injury employer 1%, both on wage capped at OMR 3,000/month
    // (Art. 52); job security 0.5%/0.5%, maternity employer 1% (from
    // Jul 2024) and sick/extraordinary leave employer 1% (from
    // 19 Jul 2026), all uncapped — employer 14.5%, employee 8% below
    // the cap. Non-Omanis: maternity + sick branches only for now;
    // the 9%-of-basic savings scheme replacing gratuity starts by
    // 19 Jul 2027 (Decree 60/2025), work injury from Jul 2028.
    // Income tax 15% standard, 3% qualifying small establishments,
    // 55% petroleum; withholding 10% of gross on royalties, R&D,
    // software, management and service fees to non-residents without
    // a PE, remitted within 14 days after month-end. VAT 5% (Decree
    // 121/2020), mandatory registration above OMR 38,500, quarterly
    // return/payment within 30 days, reverse charge on imported
    // services. Excise: tobacco/pork/alcohol/energy drinks 100%,
    // carbonated and sugar-sweetened drinks 50% of retail price.
    // EOS Labour Law 53/2023 Art. 61: at least one month's final
    // basic wage per year from 31 Jul 2023; earlier service at the
    // old scale (15 days/year for the first three years). Personal
    // income tax (Decree 56/2025): 5% above OMR 42,000/year from 2028.
    return [
      {
        ...base, id: "country-om-spf-ceiling", kind: "payroll-social",
        title: { ar: "عُمان: سقف أجر صندوق الحماية الاجتماعية", en: "Oman: SPF contributory-wage ceiling" },
        scenario: { ar: "موظف عُماني أجره الشهري الكامل 4,000 ريال. احسب حصة صاحب العمل الشهرية في صندوق الحماية الاجتماعية، علماً بأن فرعي الشيخوخة والعجز والوفاة (11% لصاحب العمل) وإصابات العمل (1%) يحسبان على أجر بسقف 3,000 ريال، وأن الأمان الوظيفي 0.5% والأمومة 1% والإجازات المرضية والطارئة 1% تحسب على الأجر الكامل دون سقف.", en: "An Omani employee earns a full monthly wage of OMR 4,000. Compute the employer's monthly Social Protection Fund share, given the old-age/disability/death branch (11% employer) and work-injury branch (1%) apply to wage capped at OMR 3,000, while job security 0.5%, maternity 1% and sick/extraordinary leave 1% apply to the full wage uncapped." },
        expectedAnswer: 460, unit: { ar: "OMR", en: "OMR" }, tolerance: 0.5,
        explanation: { ar: "المحصور بالسقف: (11% + 1%) × 3,000 = 360 ريالاً، وغير المحصور: (0.5% + 1% + 1%) × 4,000 = 100 ريال، والمجموع 460 ريالاً. حصة الموظف: 7.5% × 3,000 + 0.5% × 4,000 = 245 ريالاً. تطبيق 14.5% على كامل 4,000 يعطي 580 ريالاً وهو الخطأ المستهدف؛ السقف 3,000 يخص فرعين فقط لا كل الفروع.", en: "Capped branches: (11% + 1%) x 3,000 = OMR 360; uncapped: (0.5% + 1% + 1%) x 4,000 = OMR 100; total OMR 460. The employee pays 7.5% x 3,000 + 0.5% x 4,000 = OMR 245. Applying 14.5% to the full OMR 4,000 gives OMR 580, the target error; the OMR 3,000 ceiling binds only two branches, not all of them." },
        sourceSectionId: "payroll-spf", xp: 40,
      },
      {
        ...base, id: "country-om-spf-non-omani", kind: "payroll-social",
        title: { ar: "عُمان: اشتراكات صاحب العمل عن موظف غير عُماني", en: "Oman: employer SPF contributions for a non-Omani employee" },
        scenario: { ar: "موظف غير عُماني أجره الشهري 2,000 ريال في ديسمبر 2026. احسب اشتراكات صندوق الحماية الاجتماعية الشهرية على صاحب العمل عنه، علماً بأن فرعي الأمومة (1%) والإجازات المرضية والطارئة (1% منذ 19 يوليو 2026) يشملانه، وأن نظام الادخار بنسبة 9% من الأجر الأساسي لم يبدأ بعد وسيبدأ بحلول 19 يوليو 2027.", en: "A non-Omani employee earns OMR 2,000 monthly in December 2026. Compute the employer's monthly Social Protection Fund contributions for this employee, given the maternity branch (1%) and sick/extraordinary-leave branch (1% since 19 Jul 2026) cover non-Omanis, while the 9%-of-basic savings scheme has not started yet and begins by 19 Jul 2027." },
        expectedAnswer: 40, unit: { ar: "OMR", en: "OMR" }, tolerance: 0.5,
        explanation: { ar: "(1% أمومة + 1% إجازات مرضية وطارئة) × 2,000 = 40 ريالاً على صاحب العمل، ولا اشتراك على الموظف. لا فرع شيخوخة ولا أمان وظيفي لغير العُماني، ونظام الادخار 9% لا يخصم قبل بدئه؛ إضافته الآن تعطي 220 ريالاً وهو الخطأ المستهدف، وفرع إصابات العمل لغير العُمانيين يبدأ في يوليو 2028.", en: "(1% maternity + 1% sick/extraordinary leave) x 2,000 = OMR 40 from the employer, with nothing from the employee. There is no pension or job-security branch for non-Omanis, and the 9% savings scheme is not charged before it starts; adding it now gives OMR 220, the target error, and work-injury cover for non-Omanis starts in Jul 2028." },
        sourceSectionId: "payroll-spf", xp: 40,
      },
      {
        ...base, id: "country-om-small-establishment-tax", kind: "corporate-tax",
        title: { ar: "عُمان: ضريبة المنشأة الصغيرة المؤهلة 3%", en: "Oman: 3% qualifying small-establishment tax" },
        scenario: { ar: "منشأة عُمانية صغيرة تستوفي جميع شروط التأهل (رأس المال والدخل الإجمالي وعدد العمال وطبيعة النشاط غير المستبعد) دخلها الخاضع للضريبة 40,000 ريال. احسب ضريبة الدخل المستحقة.", en: "A small Omani establishment meeting every qualifying condition (capital, gross income, headcount and a non-excluded activity) has taxable income of OMR 40,000. Compute the income tax due." },
        expectedAnswer: 1200, unit: { ar: "OMR", en: "OMR" }, tolerance: 1,
        explanation: { ar: "النسبة المخفضة للمنشآت الصغيرة المؤهلة 3%: 40,000 × 3% = 1,200 ريال، وتقدم إقراراً مبسطاً. النسبة القياسية 15% تعطي 6,000 ريال وهو الخطأ المستهدف؛ التأهل مشروط باستيفاء جميع الشروط معاً، فإخلال شرط واحد يعيد المنشأة إلى 15%، والدخل النفطي بنسبة 55% خارج هذا السيناريو.", en: "The qualifying small-establishment rate is 3%: 40,000 x 3% = OMR 1,200, with a simplified return. The standard 15% gives OMR 6,000, the target error; qualification requires every condition together, so failing one returns the establishment to 15%, and petroleum income at 55% is outside this scenario." },
        sourceSectionId: "corporate-tax", xp: 40,
      },
      {
        ...base, id: "country-om-withholding-services", kind: "withholding-tax",
        title: { ar: "عُمان: ضريبة استقطاع 10% على رسوم إدارة لغير مقيم", en: "Oman: 10% withholding on non-resident management fees" },
        scenario: { ar: "شركة عُمانية تدفع رسوم إدارة إجمالية 80,000 ريال لشركة أجنبية لا منشأة دائمة لها في عُمان، دون إعفاء اتفاقية. احسب ضريبة الاستقطاع الواجب خصمها وتوريدها.", en: "An Omani company pays gross management fees of OMR 80,000 to a foreign company with no permanent establishment in Oman, with no treaty relief. Compute the withholding tax to deduct and remit." },
        expectedAnswer: 8000, unit: { ar: "OMR", en: "OMR" }, tolerance: 1,
        explanation: { ar: "ضريبة الاستقطاع 10% من الإجمالي: 80,000 × 10% = 8,000 ريال تخصم وتورد لجهاز الضرائب خلال 14 يوماً من نهاية شهر الدفع، فيستلم مقدم الخدمة 72,000 ريال. تشمل القائمة الإتاوات والبحث والتطوير واستخدام البرمجيات ورسوم الإدارة والخدمات؛ معاملتها كمصروف صاف دون استقطاع هي الخطأ المستهدف.", en: "Withholding is 10% of gross: 80,000 x 10% = OMR 8,000 deducted and remitted to the Tax Authority within 14 days after the end of the payment month, so the provider receives OMR 72,000. The list covers royalties, R&D, software use, management fees and service fees; treating it as a net expense with no withholding is the target error." },
        sourceSectionId: "corporate-tax", xp: 40,
      },
      {
        ...base, id: "country-om-vat-reverse-charge", kind: "invoice-tax",
        title: { ar: "عُمان: الاحتساب العكسي لخدمات مستوردة", en: "Oman: reverse charge on imported services" },
        scenario: { ar: "شركة عُمانية مسجلة في ضريبة القيمة المضافة اشترت خدمات استشارية من مورد خارج عُمان بقيمة 20,000 ريال دون ضريبة في الفاتورة، وتستخدمها كلياً في توريدات خاضعة. احسب ضريبة القيمة المضافة التي تحتسبها ذاتياً بالآلية العكسية بنسبة 5%.", en: "An Omani VAT-registered company buys consultancy services from a supplier outside Oman for OMR 20,000 with no tax on the invoice, using them wholly for taxable supplies. Compute the VAT it self-accounts for under the reverse charge at 5%." },
        expectedAnswer: 1000, unit: { ar: "OMR", en: "OMR" }, tolerance: 1,
        explanation: { ar: "الاحتساب العكسي: 20,000 × 5% = 1,000 ريال ضريبة مخرجات على المشتري في إقراره الربع سنوي، ويخصمها ضريبة مدخلات في الإقرار نفسه لاستخدامها في توريدات خاضعة، فصافي النقد صفر دون إعفاء من الإثبات. تسجيل صفر لأن المورد الأجنبي لم يفرض ضريبة هو الخطأ المستهدف، وقيمة الخدمات المستوردة تدخل في حد التسجيل 38,500 ريال.", en: "Reverse charge: 20,000 x 5% = OMR 1,000 output VAT self-accounted by the buyer in its quarterly return, deducted as input VAT in the same return because the services serve taxable supplies, so net cash is zero but reporting is not optional. Recording zero because the foreign supplier charged no tax is the target error, and imported-service values count toward the OMR 38,500 registration threshold." },
        sourceSectionId: "vat", xp: 40,
      },
      {
        ...base, id: "country-om-excise-carbonated", kind: "excise-tax",
        title: { ar: "عُمان: الضريبة الانتقائية على المشروبات الغازية", en: "Oman: excise tax on carbonated drinks" },
        scenario: { ar: "مستورد عُماني مسجل في الضريبة الانتقائية يستورد مشروبات غازية سعر بيعها بالتجزئة 10,000 ريال وسعر جملة شرائها 6,000 ريال. احسب الضريبة الانتقائية المستحقة عند الاستيراد بنسبة 50% من سعر التجزئة.", en: "An excise-registered Omani importer imports carbonated drinks with a retail selling price of OMR 10,000 bought wholesale for OMR 6,000. Compute the excise due on import at 50% of the retail price." },
        expectedAnswer: 5000, unit: { ar: "OMR", en: "OMR" }, tolerance: 1,
        explanation: { ar: "المشروبات الغازية والمحلاة بالسكر 50% من سعر البيع بالتجزئة: 10,000 × 50% = 5,000 ريال تستحق مرة واحدة عند الاستيراد أو الإنتاج المحلي. الحساب على سعر الجملة يعطي 3,000 ريال وهو الخطأ المستهدف؛ التبغ والكحول ومنتجات الخنزير ومشروبات الطاقة بنسبة 100%، والانتقائية منفصلة عن ضريبة القيمة المضافة 5%.", en: "Carbonated and sugar-sweetened drinks bear 50% of the retail selling price: 10,000 x 50% = OMR 5,000, charged once on import or local production. Using the wholesale price gives OMR 3,000, the target error; tobacco, alcohol, pork products and energy drinks bear 100%, and excise is separate from 5% VAT." },
        sourceSectionId: "vat", xp: 40,
      },
      {
        ...base, id: "country-om-pit-not-yet", kind: "corporate-tax",
        title: { ar: "عُمان: ضريبة دخل الأفراد قبل سريانها", en: "Oman: personal income tax before it takes effect" },
        scenario: { ar: "فرد دخله السنوي الإجمالي 60,000 ريال في عام 2027. احسب ضريبة دخل الأفراد المستحقة عليه عن ذلك العام، علماً بأن الضريبة المقررة بالمرسوم 56/2025 بنسبة 5% على ما فوق 42,000 ريال سنوياً تسري من بداية 2028.", en: "An individual has total annual income of OMR 60,000 in 2027. Compute the personal income tax due for that year, given the tax enacted by Decree 56/2025 at 5% above OMR 42,000 a year applies from the start of 2028." },
        expectedAnswer: 0, unit: { ar: "OMR", en: "OMR" }, tolerance: 0,
        explanation: { ar: "لا ضريبة دخل أفراد عن 2027 لأن السريان من 2028، فالمستحق صفر ولا خصم من الرواتب قبل ذلك. تطبيق 5% على ما فوق 42,000 يعطي 900 ريال وهو الخطأ المستهدف لهذا العام؛ من 2028 يصبح الحساب على الشريحة فوق الحد لا على كامل الدخل.", en: "No personal income tax is due for 2027 because the tax applies from 2028, so the amount is zero with no salary withholding before then. Applying 5% above OMR 42,000 gives OMR 900, the target error for this year; from 2028 the charge falls on the slice above the threshold, not on total income." },
        sourceSectionId: "corporate-tax", xp: 40,
      },
      {
        ...base, id: "country-om-eos-split", kind: "end-of-service",
        title: { ar: "عُمان: مكافأة نهاية خدمة مقسومة قبل قانون 2023 وبعده", en: "Oman: end-of-service gratuity split across the 2023 law" },
        scenario: { ar: "عامل غير عُماني آخر أجر أساسي شهري له 600 ريال، خدم سنتين قبل 31 يوليو 2023 ثم ثلاث سنوات بعدها. احسب مكافأة نهاية الخدمة، علماً بأن خدمة ما قبل قانون العمل 53/2023 تحسب بأجر 15 يوماً عن كل سنة من أول ثلاث سنوات، وخدمة ما بعده بأجر أساسي شهر كامل عن كل سنة (مادة 61).", en: "A non-Omani worker with a final monthly basic wage of OMR 600 served two years before 31 Jul 2023 and three years after it. Compute the end-of-service gratuity, given pre-Labour Law 53/2023 service counts at 15 days' wage per year for the first three years and later service at one full month's basic wage per year (Art. 61)." },
        expectedAnswer: 2400, unit: { ar: "OMR", en: "OMR" }, tolerance: 1,
        explanation: { ar: "قبل القانون: سنتان × نصف شهر × 600 = 600 ريال، وبعده: 3 سنوات × شهر × 600 = 1,800 ريال، والمجموع 2,400 ريال على آخر أجر أساسي وحده دون البدلات. تطبيق شهر كامل على السنوات الخمس يعطي 3,000 ريال وهو الخطأ المستهدف؛ ومن بدء نظام الادخار بحلول 19 يوليو 2027 يستبدل بالمكافأة عن الخدمة اللاحقة اشتراك صاحب عمل 9% من الأساسي.", en: "Before the law: 2 years x half a month x 600 = OMR 600; after it: 3 years x one month x 600 = OMR 1,800; total OMR 2,400 on the final basic wage alone, allowances excluded. Applying a full month to all five years gives OMR 3,000, the target error; once the savings scheme starts by 19 Jul 2027, an employer 9%-of-basic contribution replaces gratuity for later service." },
        sourceSectionId: "payroll-spf", xp: 40,
      },
    ];
  }
  return [];
}

/** All country simulation tasks, in pack rollout order (Egypt/Saudi/UAE/Kuwait/Qatar/Oman carry deep-focus extras). */
export const COUNTRY_TASKS: CountryTask[] = COUNTRY_PACKS.flatMap((pack) => [
  ...buildTasks(pack),
  ...buildDeepFocusTasks(pack),
  ...buildRemainingArabTasks(pack.code),
]);

export function getCountryTasks(
  codeOrName: string | null | undefined,
): CountryTask[] {
  const pack = getCountryPack(codeOrName);
  return pack ? COUNTRY_TASKS.filter((t) => t.countryCode === pack.code) : [];
}

export function gradeCountryTask(
  taskId: string,
  answer: number,
): { correct: boolean; expectedAnswer: number; explanation: Bilingual } | null {
  const task = COUNTRY_TASKS.find((t) => t.id === taskId);
  if (!task) return null;
  return {
    correct: Math.abs(answer - task.expectedAnswer) <= task.tolerance,
    expectedAnswer: task.expectedAnswer,
    explanation: task.explanation,
  };
}

/**
 * MCQ adapter for the existing mini-challenges engine (XP + persisted
 * attempts + server grading). Distractors are the classic local errors:
 * employee share instead of employer, another country's rate, net/gross
 * confusion, and posting VAT where none exists.
 */
export function countryTaskToMcq(task: CountryTask) {
  const fmt = (n: number) =>
    n.toLocaleString("en-US", { maximumFractionDigits: 3 });
  const wrong = [
    task.expectedAnswer * 1.5,
    task.expectedAnswer * 0.5,
    task.expectedAnswer + Math.max(10, task.expectedAnswer * 0.1),
  ]
    .map((n) => Math.round(n * 1000) / 1000)
    .filter((n, i, a) => n !== task.expectedAnswer && a.indexOf(n) === i);
  while (wrong.length < 3) wrong.push(task.expectedAnswer + wrong.length + 1);
  const values = [task.expectedAnswer, ...wrong.slice(0, 3)];
  // Deterministic rotation so the correct option is not always first.
  const shift = task.id.length % 4;
  const rotated = [...values.slice(shift), ...values.slice(0, shift)];
  const keys = ["a", "b", "c", "d"];
  return {
    type: "mcq" as const,
    key: task.id,
    stage: "training",
    topic: "VAT" as const,
    titleAr: task.title.ar,
    titleEn: task.title.en,
    questionAr: task.scenario.ar,
    questionEn: task.scenario.en,
    options: rotated.map((v, i) => ({
      key: keys[i],
      ar: `${fmt(v)} ${task.unit.ar}`,
      en: `${fmt(v)} ${task.unit.en}`,
    })),
    correctKey: keys[rotated.indexOf(task.expectedAnswer)],
    explanationAr: task.explanation.ar,
    explanationEn: task.explanation.en,
    xp: task.xp,
  };
}

export const COUNTRY_TASK_MCQS = COUNTRY_TASKS.map(countryTaskToMcq);

/**
 * Retention plan: spaced repetition + weekly rotation + churn guard.
 * `completed` maps taskId -> ISO date of last completion. Reviews due
 * today come first, then the next new task in rotation; if nothing was
 * done for 7+ days the manager nudge fires instead of silent churn.
 */
export function buildCountryRetentionPlan(
  codeOrName: string | null | undefined,
  completed: Record<string, string>,
  todayIso: string,
): {
  dueReviewTaskIds: string[];
  nextTaskId: string | null;
  daysSinceLastActivity: number | null;
  churnRisk: "low" | "medium" | "high";
  managerNudge: Bilingual | null;
} {
  const tasks = getCountryTasks(codeOrName);
  const today = Date.parse(todayIso);
  const dayMs = 86_400_000;
  const dueReviewTaskIds = tasks
    .filter((t) => {
      const done = completed[t.id];
      if (!done) return false;
      const elapsed = Math.floor((today - Date.parse(done)) / dayMs);
      return t.reviewAfterDays.some((d) => elapsed >= d);
    })
    .map((t) => t.id);
  const nextTaskId = tasks.find((t) => !completed[t.id])?.id ?? null;
  const dates = Object.values(completed)
    .map((d) => Date.parse(d))
    .filter((n) => !Number.isNaN(n));
  const daysSinceLastActivity = dates.length
    ? Math.floor((today - Math.max(...dates)) / dayMs)
    : null;
  const churnRisk =
    daysSinceLastActivity === null || daysSinceLastActivity >= 7
      ? "high"
      : daysSinceLastActivity >= 3 || dueReviewTaskIds.length >= 3
        ? "medium"
        : "low";
  const pack = getCountryPack(codeOrName);
  const managerNudge =
    churnRisk === "high" && pack
      ? {
          ar: `مديرك الافتراضي: مر ${daysSinceLastActivity ?? "—"} يوماً دون مهمة ${pack.name.ar}. مهمة واحدة اليوم تحفظ سلسلتك وتراجع قاعدة محلية قبل أن تنساها.`,
          en: `Your virtual manager: ${daysSinceLastActivity ?? "—"} days without a ${pack.name.en} task. One task today keeps your streak and refreshes a local rule before you forget it.`,
        }
      : null;
  return {
    dueReviewTaskIds,
    nextTaskId,
    daysSinceLastActivity,
    churnRisk,
    managerNudge,
  };
}
