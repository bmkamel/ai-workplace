/**
 * Country packs — structured, dated, source-labelled local rules that plug
 * into the same simulation engine. Foundation pack: UAE (approved first,
 * then Saudi, then Egypt). Content is educational summary, not tax advice;
 * every figure carries a source label and review date so stale content is
 * visible instead of silently wrong.
 */
export type Bilingual = { ar: string; en: string };
export type CountryPackSection = { id: string; title: Bilingual; points: Bilingual[] };
export type CountryPack = {
  code: string; // ISO-ish code as stored in countries.code (AE, SA, EG...)
  aliases: string[];
  name: Bilingual;
  currency: { code: string; symbol: string };
  workWeek: Bilingual;
  reviewedAt: string; // ISO date of last content review
  sources: { label: string; url: string }[];
  coaNotes: Bilingual[];
  sections: CountryPackSection[];
  filingCalendar: { item: Bilingual; cadence: Bilingual; note: Bilingual }[];
};

export const UAE_PACK: CountryPack = {
  code: "AE",
  aliases: ["AE", "UAE", "ARE", "الإمارات", "الامارات"],
  name: { ar: "الإمارات العربية المتحدة", en: "United Arab Emirates" },
  currency: { code: "AED", symbol: "د.إ" },
  workWeek: { ar: "الاثنين–الجمعة (قطاع خاص غالباً)، عطلة السبت والأحد", en: "Monday–Friday for most private sector; Sat–Sun weekend" },
  reviewedAt: "2026-12-16",
  sources: [
    { label: "UAE Federal Tax Authority (FTA)", url: "https://tax.gov.ae" },
    { label: "UAE Ministry of Finance", url: "https://mof.gov.ae" },
    { label: "UAE Labour Law (Federal Decree-Law 33/2021) — MOHRE", url: "https://www.mohre.gov.ae" },
  ],
  coaNotes: [
    { ar: "لا دليل حسابات إلزامي موحد؛ الشركات تبني COA خاصاً متوافقاً مع IFRS، والمنصة تستخدم دليلها النموذجي (VAT مدخلات 1150 / مخرجات 2050 / ذمم 1100).", en: "No single mandatory COA; companies build an IFRS-aligned chart. BMK uses its model chart (input VAT 1150 / output VAT 2050 / receivables 1100)." },
    { ar: "حسابات مستقلة لضريبة القيمة المضافة وضريبة الشركات ومكافأة نهاية الخدمة لسهولة الإقرار والتدقيق.", en: "Separate accounts for VAT, corporate tax and end-of-service gratuity to ease filing and audit." },
  ],
  sections: [
    {
      id: "vat",
      title: { ar: "ضريبة القيمة المضافة VAT", en: "Value Added Tax (VAT)" },
      points: [
        { ar: "النسبة القياسية 5% على معظم السلع والخدمات، مع إعفاءات ونسبة صفر لقطاعات محددة.", en: "Standard rate 5% on most goods/services, with exemptions and zero-rating for specific sectors." },
        { ar: "التسجيل إلزامي عند تجاوز التوريدات الخاضعة 375,000 درهم خلال 12 شهراً، واختياري من 187,500 درهم.", en: "Mandatory registration above AED 375,000 taxable supplies in 12 months; voluntary from AED 187,500." },
        { ar: "الإقرار عادة ربع سنوي (شهري لبعض المنشآت) عبر بوابة FTA، والسداد خلال 28 يوماً من نهاية الفترة.", en: "Returns usually quarterly (monthly for some) via the FTA portal, payable within 28 days of period end." },
        { ar: "فاتورة ضريبية كاملة برقم التسجيل الضريبي TRN للمورد والعميل في معاملات B2B.", en: "Full tax invoices with supplier/customer TRN for B2B supplies." },
      ],
    },
    {
      id: "corporate-tax",
      title: { ar: "ضريبة الشركات", en: "Corporate Tax" },
      points: [
        { ar: "9% على الأرباح الخاضعة التي تتجاوز 375,000 درهم، و0% حتى هذا الحد للمنشآت المؤهلة.", en: "9% on taxable profit above AED 375,000; 0% up to that threshold for qualifying businesses." },
        { ar: "إقرار سنوي خلال 9 أشهر من نهاية السنة المالية، مع متطلبات تسجيل لدى FTA.", en: "Annual return within 9 months of financial year-end, with FTA registration requirements." },
        { ar: "قوائم مالية وفق IFRS، وتدقيق مطلوب عند تجاوز حدود إيرادات محددة.", en: "IFRS financial statements; audit required above specified revenue thresholds." },
      ],
    },
    {
      id: "payroll",
      title: { ar: "الرواتب ونهاية الخدمة", en: "Payroll & End of Service" },
      points: [
        { ar: "لا ضريبة دخل على رواتب الأفراد؛ نظام حماية الأجور WPS يلزم تحويل الرواتب عبر قنوات معتمدة.", en: "No personal income tax on salaries; Wage Protection System (WPS) requires salary payment via approved channels." },
        { ar: "مكافأة نهاية الخدمة: 21 يوم أجر أساسي عن كل سنة من أول 5 سنوات، و30 يوماً عما زاد، بشروط قانون العمل.", en: "End-of-service gratuity: 21 days' basic pay per year for first 5 years, 30 days thereafter, per Labour Law conditions." },
        { ar: "إجازة سنوية 30 يوماً، وفترة تجربة حتى 6 أشهر، وساعات عمل قياسية 8 يومياً / 48 أسبوعياً.", en: "30 days annual leave, probation up to 6 months, standard 8h/day and 48h/week." },
        { ar: "معاشات وتأمينات المواطنين عبر GPSSA؛ للوافدين أنظمة ادخار/نهاية خدمة بديلة في بعض الجهات.", en: "Citizen pensions via GPSSA; expatriates covered by gratuity and, in some entities, savings schemes." },
      ],
    },
  ],
  filingCalendar: [
    { item: { ar: "إقرار VAT", en: "VAT return" }, cadence: { ar: "ربع سنوي غالباً", en: "Usually quarterly" }, note: { ar: "خلال 28 يوماً من نهاية الفترة", en: "Within 28 days of period end" } },
    { item: { ar: "إقرار ضريبة الشركات", en: "Corporate tax return" }, cadence: { ar: "سنوي", en: "Annual" }, note: { ar: "خلال 9 أشهر من نهاية السنة المالية", en: "Within 9 months of year-end" } },
    { item: { ar: "رواتب WPS", en: "WPS payroll" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "في موعد الاستحقاق التعاقدي", en: "On contractual due date" } },
    { item: { ar: "إقفال شهري وتسويات", en: "Monthly close & reconciliations" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "ممارسة مهنية لا إلزام قانوني", en: "Professional practice, not a legal filing" } },
  ],
};

export const COUNTRY_PACKS: CountryPack[] = [UAE_PACK];

export function getCountryPack(codeOrName: string | null | undefined): CountryPack | null {
  if (!codeOrName) return null;
  const needle = codeOrName.trim().toLowerCase();
  return COUNTRY_PACKS.find((p) => p.aliases.some((a) => a.toLowerCase() === needle)) ?? null;
}

export const COUNTRY_PACK_DISCLAIMER: Bilingual = {
  ar: "محتوى تعليمي ملخص بمصادر رسمية وتاريخ مراجعة، وليس استشارة ضريبية أو قانونية. تحقق من المصدر الرسمي قبل التطبيق العملي.",
  en: "Educational summary with official sources and a review date — not tax or legal advice. Verify with the official source before applying in practice.",
};
