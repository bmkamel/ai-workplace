/**
 * Country packs (foundation). Original BMK training summaries written for the
 * simulation; they are not legal or tax advice and do not reproduce official text.
 * Every pack is dated and lists the official bodies to confirm figures with,
 * because rates, thresholds and deadlines change.
 *
 * Author: BMK content (AI-assisted draft). Reviewer: pending owner review.
 */
export type Bi = { ar: string; en: string };
export type PackFact = { key: string; label: Bi; value: Bi; note?: Bi };
export type PackSource = { body: Bi; topic: Bi; url: string };
export type CalendarItem = { what: Bi; when: Bi };
export type CoaNote = { account: "1150" | "2050" | "1100"; note: Bi };

export type CountryPack = {
  code: "AE" | "SA";
  name: Bi;
  currency: { code: string; name: Bi };
  /** Date this pack was last checked against the sources below. */
  asOf: string;
  author: string;
  reviewer: string;
  /** Standard VAT rate in percent, used by simulator hints. */
  vatRatePercent: number;
  facts: PackFact[];
  calendar: CalendarItem[];
  coaNotes: CoaNote[];
  sources: PackSource[];
};

const DISCLAIMER: Bi = {
  ar: "ملخص تدريبي من إعداد BMK لأغراض المحاكاة، وليس استشارة قانونية أو ضريبية. تتغير النسب والحدود والمواعيد؛ تحقق من الجهة الرسمية قبل الاعتماد على أي رقم.",
  en: "A BMK training summary for simulation purposes, not legal or tax advice. Rates, thresholds and deadlines change; confirm with the official body before relying on any figure.",
};
export const COUNTRY_PACK_DISCLAIMER = DISCLAIMER;

const COA_NOTES: CoaNote[] = [
  { account: "1150", note: { ar: "ضريبة المدخلات على المشتريات القابلة للاسترداد تُسجَّل مدينة في حساب 1150.", en: "Recoverable input VAT on purchases is debited to account 1150." } },
  { account: "2050", note: { ar: "ضريبة المخرجات على المبيعات تُسجَّل دائنة في حساب 2050؛ صافي 2050 ناقص 1150 هو المستحق للهيئة عن الفترة.", en: "Output VAT on sales is credited to account 2050; 2050 less 1150 is the amount due to the authority for the period." } },
  { account: "1100", note: { ar: "فواتير العملاء تُسجَّل مدينة في الذمم المدينة 1100 بالمبلغ الإجمالي شاملًا الضريبة.", en: "Customer invoices are debited to receivables 1100 at the gross amount including VAT." } },
];

export const UAE_PACK: CountryPack = {
  code: "AE",
  name: { ar: "الإمارات العربية المتحدة", en: "United Arab Emirates" },
  currency: { code: "AED", name: { ar: "درهم إماراتي", en: "UAE dirham" } },
  asOf: "2026-12-16",
  author: "BMK content team (AI-assisted draft)",
  reviewer: "Pending owner review",
  vatRatePercent: 5,
  facts: [
    { key: "vat_rate", label: { ar: "ضريبة القيمة المضافة", en: "VAT" }, value: { ar: "5% النسبة الأساسية", en: "5% standard rate" }, note: { ar: "توجد توريدات بنسبة صفر وأخرى معفاة.", en: "Some supplies are zero-rated and some are exempt." } },
    { key: "vat_threshold", label: { ar: "حد التسجيل الإلزامي للضريبة", en: "Mandatory VAT registration threshold" }, value: { ar: "375,000 درهم من التوريدات والواردات الخاضعة خلال 12 شهرًا", en: "AED 375,000 of taxable supplies and imports over 12 months" }, note: { ar: "التسجيل الاختياري من 187,500 درهم.", en: "Voluntary registration from AED 187,500." } },
    { key: "vat_filing", label: { ar: "إقرار ضريبة القيمة المضافة", en: "VAT return" }, value: { ar: "ربع سنوي غالبًا (وشهري لبعض المنشآت)، ويُقدَّم ويُسدَّد حتى اليوم 28 بعد نهاية الفترة", en: "Usually quarterly (monthly for some businesses), filed and paid by the 28th day after the period ends" } },
    { key: "corporate_tax", label: { ar: "ضريبة الشركات", en: "Corporate tax" }, value: { ar: "0% حتى 375,000 درهم من الدخل الخاضع، و9% على ما زاد", en: "0% up to AED 375,000 of taxable income, 9% above it" }, note: { ar: "تُطبَّق قواعد خاصة للمناطق الحرة والمجموعات الكبرى متعددة الجنسيات.", en: "Special rules apply to free zones and large multinational groups." } },
    { key: "payroll", label: { ar: "الرواتب", en: "Payroll" }, value: { ar: "تُدفع الأجور عبر نظام حماية الأجور (WPS)", en: "Wages are paid through the Wages Protection System (WPS)" }, note: { ar: "لا توجد ضريبة دخل على رواتب الأفراد.", en: "There is no personal income tax on salaries." } },
    { key: "eos", label: { ar: "مكافأة نهاية الخدمة", en: "End-of-service gratuity" }, value: { ar: "أجر 21 يومًا أساسيًا عن كل سنة من أول خمس سنوات، و30 يومًا عن كل سنة بعدها", en: "21 days' basic wage per year for the first five years, 30 days per year after that" }, note: { ar: "بعد إتمام سنة خدمة، وبحد أقصى أجر سنتين.", en: "After one completed year of service, capped at two years' wage." } },
  ],
  calendar: [
    { what: { ar: "إقرار وسداد ضريبة القيمة المضافة", en: "VAT return and payment" }, when: { ar: "حتى اليوم 28 بعد نهاية كل فترة ضريبية", en: "By the 28th day after each tax period ends" } },
    { what: { ar: "إقرار وسداد ضريبة الشركات", en: "Corporate tax return and payment" }, when: { ar: "خلال 9 أشهر من نهاية الفترة الضريبية", en: "Within 9 months of the end of the tax period" } },
    { what: { ar: "تحويل الأجور عبر WPS", en: "Wage transfer through WPS" }, when: { ar: "في موعد الاستحقاق المحدد بعقد العمل، شهريًا على الأقل", en: "On the due date set in the employment contract, at least monthly" } },
    { what: { ar: "تسوية مكافأة نهاية الخدمة", en: "End-of-service settlement" }, when: { ar: "خلال 14 يومًا من انتهاء عقد العمل", en: "Within 14 days of the end of the employment contract" } },
  ],
  coaNotes: COA_NOTES,
  sources: [
    { body: { ar: "الهيئة الاتحادية للضرائب", en: "Federal Tax Authority" }, topic: { ar: "التسجيل في ضريبة القيمة المضافة والحدود", en: "VAT registration and thresholds" }, url: "https://tax.gov.ae/en/taxes/Vat/Vat.Topics/registration.for.vat.aspx" },
    { body: { ar: "الهيئة الاتحادية للضرائب", en: "Federal Tax Authority" }, topic: { ar: "ضريبة الشركات", en: "Corporate tax" }, url: "https://tax.gov.ae/en/taxes/corporate.tax.aspx" },
    { body: { ar: "وزارة المالية", en: "Ministry of Finance" }, topic: { ar: "تشريعات الضرائب", en: "Tax legislation" }, url: "https://mof.gov.ae/en/public-finance/tax/" },
    { body: { ar: "وزارة الموارد البشرية والتوطين", en: "Ministry of Human Resources and Emiratisation" }, topic: { ar: "نظام حماية الأجور ومكافأة نهاية الخدمة", en: "Wages Protection System and end-of-service gratuity" }, url: "https://www.mohre.gov.ae/en/home.aspx" },
  ],
};

export const KSA_PACK: CountryPack = {
  code: "SA",
  name: { ar: "المملكة العربية السعودية", en: "Saudi Arabia" },
  currency: { code: "SAR", name: { ar: "ريال سعودي", en: "Saudi riyal" } },
  asOf: "2026-12-16",
  author: "BMK content team (AI-assisted draft)",
  reviewer: "Pending owner review",
  vatRatePercent: 15,
  facts: [
    { key: "vat_rate", label: { ar: "ضريبة القيمة المضافة", en: "VAT" }, value: { ar: "15% النسبة الأساسية", en: "15% standard rate" }, note: { ar: "حد التسجيل الإلزامي 375,000 ريال من التوريدات الخاضعة خلال 12 شهرًا.", en: "Mandatory registration from SAR 375,000 of taxable supplies over 12 months." } },
    { key: "vat_filing", label: { ar: "إقرار ضريبة القيمة المضافة", en: "VAT return" }, value: { ar: "شهري للمنشآت التي تتجاوز توريداتها 40 مليون ريال، وربع سنوي لغيرها؛ حتى آخر يوم من الشهر التالي للفترة", en: "Monthly above SAR 40 million of supplies, quarterly otherwise; due by the last day of the month after the period" } },
    { key: "zakat", label: { ar: "الزكاة", en: "Zakat" }, value: { ar: "2.5% من الوعاء الزكوي لحصة السعوديين ومواطني دول الخليج", en: "2.5% of the zakat base on the Saudi and GCC share" }, note: { ar: "تُحتسب على الوعاء الزكوي لا على الربح فقط.", en: "Calculated on the zakat base, not on profit alone." } },
    { key: "income_tax", label: { ar: "ضريبة الدخل", en: "Income tax" }, value: { ar: "20% من الربح الخاضع لحصة غير السعوديين وغير الخليجيين", en: "20% of taxable profit on the non-Saudi, non-GCC share" } },
    { key: "gosi", label: { ar: "التأمينات الاجتماعية (GOSI)", en: "Social insurance (GOSI)" }, value: { ar: "اشتراكات شهرية يتحملها صاحب العمل والموظف السعودي، وفرع الأخطار المهنية على صاحب العمل لجميع الموظفين", en: "Monthly contributions shared by the employer and the Saudi employee; occupational hazards cover is paid by the employer for all employees" }, note: { ar: "تختلف النسب بحسب الجنسية وتاريخ الالتحاق؛ راجع جداول المؤسسة الحالية.", en: "Rates differ by nationality and joining date; use GOSI's current tables." } },
    { key: "eos", label: { ar: "مكافأة نهاية الخدمة", en: "End-of-service award" }, value: { ar: "أجر نصف شهر عن كل سنة من أول خمس سنوات، وأجر شهر عن كل سنة بعدها", en: "Half a month's wage per year for the first five years, one month's wage per year after that" }, note: { ar: "تُخفَّض عند الاستقالة قبل إتمام عشر سنوات.", en: "Reduced when the employee resigns before ten years." } },
    { key: "einvoicing", label: { ar: "الفوترة الإلكترونية (فاتورة)", en: "E-invoicing (FATOORA)" }, value: { ar: "إصدار الفواتير الضريبية إلكترونيًا إلزامي، والربط مع منصة الهيئة يُطبَّق على مجموعات متتالية", en: "Tax invoices must be issued electronically; integration with the authority's platform is rolled out in successive groups" } },
  ],
  calendar: [
    { what: { ar: "إقرار وسداد ضريبة القيمة المضافة", en: "VAT return and payment" }, when: { ar: "حتى آخر يوم من الشهر التالي لنهاية الفترة", en: "By the last day of the month after the period ends" } },
    { what: { ar: "إقرار الزكاة / ضريبة الدخل", en: "Zakat / income tax return" }, when: { ar: "خلال 120 يومًا من نهاية السنة المالية", en: "Within 120 days of the end of the financial year" } },
    { what: { ar: "ضريبة الاستقطاع", en: "Withholding tax" }, when: { ar: "خلال أول عشرة أيام من الشهر التالي للدفع", en: "Within the first ten days of the month after payment" } },
    { what: { ar: "اشتراكات التأمينات الاجتماعية", en: "GOSI contributions" }, when: { ar: "خلال أول خمسة عشر يومًا من الشهر التالي", en: "Within the first fifteen days of the following month" } },
  ],
  coaNotes: COA_NOTES,
  sources: [
    { body: { ar: "هيئة الزكاة والضريبة والجمارك", en: "Zakat, Tax and Customs Authority (ZATCA)" }, topic: { ar: "اللائحة التنفيذية لنظام ضريبة القيمة المضافة", en: "Implementing Regulations of the VAT Law" }, url: "https://zatca.gov.sa/en/RulesRegulations/Taxes/Documents/Implmenting%20Regulations%20of%20the%20VAT%20Law_EN.pdf" },
    { body: { ar: "هيئة الزكاة والضريبة والجمارك", en: "Zakat, Tax and Customs Authority (ZATCA)" }, topic: { ar: "الزكاة وضريبة الدخل والفوترة الإلكترونية", en: "Zakat, income tax and e-invoicing" }, url: "https://zatca.gov.sa/en/Pages/default.aspx" },
    { body: { ar: "المؤسسة العامة للتأمينات الاجتماعية", en: "General Organization for Social Insurance (GOSI)" }, topic: { ar: "نسب الاشتراكات", en: "Contribution rates" }, url: "https://www.gosi.gov.sa/en" },
    { body: { ar: "وزارة الموارد البشرية والتنمية الاجتماعية", en: "Ministry of Human Resources and Social Development" }, topic: { ar: "نظام العمل ومكافأة نهاية الخدمة", en: "Labor Law and end-of-service award" }, url: "https://www.hrsd.gov.sa/en" },
  ],
};

export const COUNTRY_PACKS: readonly CountryPack[] = [UAE_PACK, KSA_PACK];

export function getCountryPack(code: string | null | undefined): CountryPack | null {
  const c = (code ?? "").trim().toUpperCase();
  return COUNTRY_PACKS.find((p) => p.code === c) ?? null;
}

/** UAE gratuity on basic wage: 21 days/year for the first five years, 30 days/year after; capped at two years' wage. */
export function uaeEndOfService(basicMonthlyWage: number, years: number): number {
  if (!(basicMonthlyWage > 0) || !(years >= 1)) return 0;
  const daily = basicMonthlyWage / 30;
  const first = Math.min(years, 5) * 21 * daily;
  const rest = Math.max(years - 5, 0) * 30 * daily;
  return Math.round(Math.min(first + rest, basicMonthlyWage * 24) * 100) / 100;
}

/** Saudi award at end of contract: half a month/year for the first five years, a full month/year after. */
export function ksaEndOfService(monthlyWage: number, years: number): number {
  if (!(monthlyWage > 0) || !(years > 0)) return 0;
  const first = Math.min(years, 5) * 0.5 * monthlyWage;
  const rest = Math.max(years - 5, 0) * monthlyWage;
  return Math.round((first + rest) * 100) / 100;
}

/** UAE corporate tax: 0% up to AED 375,000 of taxable income, 9% above. */
export function uaeCorporateTax(taxableIncome: number): number {
  return Math.round(Math.max(taxableIncome - 375_000, 0) * 0.09 * 100) / 100;
}
