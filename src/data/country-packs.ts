/**
 * Country packs — structured, dated, source-labelled local rules that plug
 * into the same simulation engine. Country order (Bassem): Egypt, Saudi,
 * UAE, rest of Gulf (Kuwait, Qatar, Oman, Bahrain), remaining Arab,
 * Europe, USA, Canada. Content is educational summary, not tax advice;
 * every figure carries a source label and review date so stale content is
 * visible instead of silently wrong.
 */
import { KUWAIT_PACK } from "./country-packs/kuwait";
import { QATAR_PACK } from "./country-packs/qatar";
import { OMAN_PACK } from "./country-packs/oman";
import { BAHRAIN_PACK } from "./country-packs/bahrain";

export type Bilingual = { ar: string; en: string };
export type CountryPackSection = { id: string; title: Bilingual; points: Bilingual[] };
/**
 * Simulation injection profile: the rates/accounts ERP simulators must use
 * for this country instead of hard-coded defaults. vatRatePercent 0 with
 * vatInForce false (Kuwait, Qatar) means no tax line and no VAT posting.
 */
export type CountrySimulationProfile = {
  vatRatePercent: number;
  vatInForce: boolean;
  inputVatAccount: string | null; // model COA 1150 when VAT is in force
  outputVatAccount: string | null; // model COA 2050 when VAT is in force
  corporateTaxRatePercent: number;
  corporateTaxNote: Bilingual;
  currencyDecimals: number;
};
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
  simulation?: CountrySimulationProfile;
};

export { KUWAIT_PACK, QATAR_PACK, OMAN_PACK, BAHRAIN_PACK };
/** Rest-of-Gulf batch, in Bassem's country order after Egypt/Saudi/UAE. */
export const GULF_PACKS: CountryPack[] = [KUWAIT_PACK, QATAR_PACK, OMAN_PACK, BAHRAIN_PACK];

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


export const SAUDI_PACK: CountryPack = {
  code: "SA",
  aliases: ["SA", "SAU", "KSA", "Saudi", "السعودية", "المملكة العربية السعودية"],
  name: { ar: "المملكة العربية السعودية", en: "Kingdom of Saudi Arabia" },
  currency: { code: "SAR", symbol: "ر.س" },
  workWeek: { ar: "الأحد–الخميس غالباً، عطلة الجمعة والسبت", en: "Sunday–Thursday for most employers; Fri–Sat weekend" },
  reviewedAt: "2026-12-16",
  sources: [
    { label: "Zakat, Tax and Customs Authority (ZATCA)", url: "https://zatca.gov.sa" },
    { label: "General Organization for Social Insurance (GOSI)", url: "https://www.gosi.gov.sa" },
    { label: "Saudi Labour Law — Ministry of Human Resources and Social Development", url: "https://www.hrsd.gov.sa" },
    { label: "SOCPA — Saudi Organization for Chartered and Professional Accountants", url: "https://socpa.org.sa" },
  ],
  coaNotes: [
    { ar: "قوائم مالية وفق IFRS المعتمدة من SOCPA مع تعديلات محلية؛ دليل حسابات الشركة متوافق معها، والمنصة تستخدم دليلها النموذجي (VAT مدخلات 1150 / مخرجات 2050 / ذمم 1100).", en: "Financial statements under IFRS as endorsed by SOCPA with local amendments; company COA aligned to it. BMK uses its model chart (input VAT 1150 / output VAT 2050 / receivables 1100)." },
    { ar: "حسابات مستقلة لضريبة القيمة المضافة والزكاة وضريبة الدخل والتأمينات الاجتماعية ومكافأة نهاية الخدمة.", en: "Separate accounts for VAT, zakat, income tax, GOSI contributions and end-of-service benefits." },
    { ar: "الفوترة الإلكترونية (فاتورة) إلزامية على مراحل ربط وتكامل مع ZATCA؛ الفاتورة الضريبية تحمل الرقم الضريبي للطرفين.", en: "E-invoicing (Fatoora) is mandatory in integration phases with ZATCA; tax invoices carry both parties' VAT numbers." },
  ],
  sections: [
    {
      id: "vat",
      title: { ar: "ضريبة القيمة المضافة VAT", en: "Value Added Tax (VAT)" },
      points: [
        { ar: "النسبة القياسية 15% على معظم السلع والخدمات، مع إعفاءات ونسبة صفر لقطاعات محددة.", en: "Standard rate 15% on most goods/services, with exemptions and zero-rating for specific sectors." },
        { ar: "التسجيل إلزامي عند تجاوز التوريدات الخاضعة 375,000 ريال خلال 12 شهراً، واختياري من 187,500 ريال.", en: "Mandatory registration above SAR 375,000 taxable supplies in 12 months; voluntary from SAR 187,500." },
        { ar: "الإقرار شهري للمنشآت الكبيرة وربع سنوي لغيرها عبر بوابة ZATCA، والسداد بنهاية الشهر التالي للفترة.", en: "Monthly returns for large taxpayers, quarterly otherwise via ZATCA, payable by end of the month after the period." },
        { ar: "فواتير إلكترونية متوافقة مع متطلبات ZATCA وحفظ السجلات 6 سنوات على الأقل.", en: "ZATCA-compliant e-invoices and records retained at least 6 years." },
      ],
    },
    {
      id: "zakat-income-tax",
      title: { ar: "الزكاة وضريبة الدخل", en: "Zakat & Income Tax" },
      points: [
        { ar: "الزكاة 2.5% على الوعاء الزكوي للمنشآت السعودية والخليجية المملوكة لمواطنين، وفق لائحة ZATCA.", en: "Zakat at 2.5% on the zakat base for Saudi/GCC-owned entities under ZATCA rules." },
        { ar: "ضريبة دخل 20% على حصة الشريك الأجنبي في الأرباح الخاضعة، مع قواعد خاصة لقطاعات محددة.", en: "Income tax at 20% on the foreign partner's share of taxable profit, with sector-specific rules." },
        { ar: "إقرار سنوي خلال 120 يوماً من نهاية السنة المالية، وقوائم مالية مدققة ترفع عبر منصة قوائم.", en: "Annual return within 120 days of financial year-end; audited statements filed via the Qawaem platform." },
        { ar: "ضريبة استقطاع على مدفوعات لغير مقيمين بنسب تختلف حسب نوع الدفع.", en: "Withholding tax on payments to non-residents at rates varying by payment type." },
      ],
    },
    {
      id: "payroll-gosi",
      title: { ar: "الرواتب والتأمينات ونهاية الخدمة", en: "Payroll, GOSI & End of Service" },
      points: [
        { ar: "التأمينات الاجتماعية GOSI: للسعودي مساهمة صاحب عمل وموظف في فرع المعاشات، ولغير السعودي فرع الأخطار المهنية على صاحب العمل؛ النسب الدقيقة من جدول GOSI الساري.", en: "GOSI: pension branch contributions (employer + employee) for Saudis; occupational-hazards branch on the employer for non-Saudis — exact rates per the current GOSI table." },
        { ar: "نظام حماية الأجور يلزم تحويل الرواتب عبر البنوك ورفع ملفات الأجور على منصة مدد.", en: "Wage Protection System requires bank salary transfers and wage-file uploads via Mudad." },
        { ar: "مكافأة نهاية الخدمة: أجر نصف شهر عن كل سنة من أول 5 سنوات، وأجر شهر عما زاد، بشروط نظام العمل وحالات الاستقالة.", en: "End-of-service award: half a month's wage per year for the first 5 years, one month thereafter, per Labour Law and resignation rules." },
        { ar: "إجازة سنوية 21 يوماً ترتفع إلى 30 بعد 5 سنوات، وساعات عمل 8 يومياً / 48 أسبوعياً.", en: "Annual leave 21 days rising to 30 after 5 years; 8h/day and 48h/week standard hours." },
      ],
    },
  ],
  filingCalendar: [
    { item: { ar: "إقرار VAT", en: "VAT return" }, cadence: { ar: "شهري أو ربع سنوي حسب الحجم", en: "Monthly or quarterly by size" }, note: { ar: "بنهاية الشهر التالي للفترة", en: "By end of month after period" } },
    { item: { ar: "إقرار الزكاة/ضريبة الدخل", en: "Zakat / income-tax return" }, cadence: { ar: "سنوي", en: "Annual" }, note: { ar: "خلال 120 يوماً من نهاية السنة المالية", en: "Within 120 days of year-end" } },
    { item: { ar: "اشتراكات GOSI", en: "GOSI contributions" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "سداد شهري وفق جدول GOSI", en: "Monthly payment per GOSI schedule" } },
    { item: { ar: "رواتب وحماية أجور", en: "Payroll & WPS" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "تحويل بنكي وملف مدد", en: "Bank transfer and Mudad wage file" } },
  ],
};

export const COUNTRY_PACKS: CountryPack[] = [UAE_PACK, SAUDI_PACK, ...GULF_PACKS];

export function getCountryPack(codeOrName: string | null | undefined): CountryPack | null {
  if (!codeOrName) return null;
  const needle = codeOrName.trim().toLowerCase();
  return COUNTRY_PACKS.find((p) => p.aliases.some((a) => a.toLowerCase() === needle)) ?? null;
}

export const COUNTRY_PACK_DISCLAIMER: Bilingual = {
  ar: "محتوى تعليمي ملخص بمصادر رسمية وتاريخ مراجعة، وليس استشارة ضريبية أو قانونية. تحقق من المصدر الرسمي قبل التطبيق العملي.",
  en: "Educational summary with official sources and a review date — not tax or legal advice. Verify with the official source before applying in practice.",
};

/** Simulation profile for a country code/name, or null when no deep pack. */
export function getCountrySimulationProfile(
  codeOrName: string | null | undefined,
): CountrySimulationProfile | null {
  return getCountryPack(codeOrName)?.simulation ?? null;
}

/**
 * Tax on a net invoice amount under the country's simulation profile.
 * Countries without VAT in force (KW, QA) return zero tax and null VAT
 * accounts, so simulators never post tax to 1150/2050 there.
 */
export function simulationTaxForInvoice(
  codeOrName: string | null | undefined,
  net: number,
): { ratePercent: number; tax: number; gross: number; inputVatAccount: string | null; outputVatAccount: string | null } | null {
  const profile = getCountrySimulationProfile(codeOrName);
  if (!profile) return null;
  const factor = 10 ** profile.currencyDecimals;
  const tax = Math.round(net * (profile.vatRatePercent / 100) * factor) / factor;
  return {
    ratePercent: profile.vatRatePercent,
    tax,
    gross: Math.round((net + tax) * factor) / factor,
    inputVatAccount: profile.inputVatAccount,
    outputVatAccount: profile.outputVatAccount,
  };
}
