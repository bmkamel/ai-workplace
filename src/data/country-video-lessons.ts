/**
 * Video lesson plan for every section of every country pack.
 *
 * Honest status: these are production plans, not published videos.
 * `status: "planned"` and `videoUrl: null` until a real lesson is
 * rendered, reviewed for pace/pronunciation/branding, and published
 * with documented rights. Never present a plan as a watchable video.
 *
 * Production standard (owner direction): medium pace, formal Arabic
 * or English following platform language with per-video toggle,
 * country dialect only as context, English terms/codes pronounced in
 * English (FB60 = "FB Sixty"), correct RTL Arabic on screen, real
 * program screens, BMK watermark in every frame, and a graded task
 * at the end of each lesson.
 */
import { COUNTRY_PACKS, type Bilingual, type CountryPack } from "./country-packs";
import { COUNTRY_TASKS } from "./country-tasks";
import type { VideoProductionRecord } from "../lib/video-production";

export type CountryVideoLessonPlan = {
  id: string;
  countryCode: string;
  sectionId: string;
  title: Bilingual;
  status: "planned";
  videoUrl: null;
  targetDurationMinutes: number;
  languages: Bilingual;
  objectives: Bilingual[];
  scenes: Bilingual[];
  closingTask: Bilingual;
  /** Real graded country-task ids for this section (empty = honest gap). */
  closingTaskIds: string[];
  /** IR-13 production record; planned until the publish gate passes. */
  production: VideoProductionRecord;
};

/**
 * Worked numeric example scripted into every Egypt/Saudi/UAE section
 * video (equal focus). Figures are the graded-task figures for the
 * same section, so the narration and the closing task never disagree;
 * a unit test pins every EG/SA/AE section to an example. Plans stay
 * planned/not published until rendered and reviewed (IR-13 gate).
 */
const DEEP_FOCUS_VIDEO_EXAMPLES: Record<string, Bilingual> = {
  "EG:vat": { ar: "مثال النص: معدات تأدية خدمة بصافي 2,000,000 جنيه بالمستندات تخضع لـ5% فتكون ضريبة المدخلات 100,000 جنيه في 1150، لا 280,000 بنسبة 14%", en: "Script example: service equipment at EGP 2,000,000 net with documents takes 5%, so input VAT is EGP 100,000 in 1150, not EGP 280,000 at 14%" },
  "EG:income-corporate-tax": { ar: "مثال النص: ربح خاضع 4,000,000 جنيه × 22.5% = 900,000 جنيه ضريبة شركات، والإقرار خلال 4 أشهر", en: "Script example: EGP 4,000,000 taxable profit x 22.5% = EGP 900,000 corporate tax, return within 4 months" },
  "EG:payroll-social-insurance": { ar: "مثال النص: راتب 2,000 جنيه يحسب تأمينياً على حد NOSI الأدنى 2,700 فيدفع صاحب العمل 506.25 جنيه، وراتب 20,000 يحسب على السقف 16,700 فيدفع 3,131.25 جنيه", en: "Script example: EGP 2,000 salary is insured on the NOSI floor of 2,700 so the employer pays EGP 506.25, while EGP 20,000 is insured on the 16,700 cap so the employer pays EGP 3,131.25" },
  "AE:corporate-tax": { ar: "مثال النص: دخل خاضع 1,375,000 درهم يعطي ضريبة شركات 90,000 درهم فوق حد 375,000، ومشروب محلى 6 غرامات يعطي انتقائية 0.79 درهم للتر", en: "Script example: AED 1,375,000 taxable income gives AED 90,000 corporate tax above the 375,000 threshold, and a 6g sweetened drink gives AED 0.79/litre excise" },
  "AE:payroll": { ar: "مثال النص: مواطن براتب 15,000 درهم يدفع صاحب عمله فعلياً 1,875 درهماً إلى GPSSA بعد دعم الحكومة 2.5%، ووافد بأساسي 12,000 وخدمة 7 سنوات مكافأته 66,000 درهم", en: "Script example: an Emirati on AED 15,000 costs the employer AED 1,875 to GPSSA after the 2.5% government support, and an expatriate on AED 12,000 basic with 7 years gets AED 66,000 gratuity" },
  "EG:e-invoicing-eta": { ar: "مثال النص: إشعار دائن ETA لمردودات صافيها 50,000 جنيه يعكس ضريبة مخرجات 7,000 جنيه بنسبة 14% في حساب 2050، وفاتورة مرفوضة من ETA صافيها 100,000 جنيه لا تمنح خصم مدخلات 14,000 جنيه حتى تصحح وتقبل", en: "Script example: an ETA credit note for EGP 50,000 net returns reverses EGP 7,000 output VAT at 14% in account 2050, and an ETA-rejected EGP 100,000 net invoice grants no EGP 14,000 input credit until corrected and accepted" },
  "EG:accounting-records-audit": { ar: "مثال النص: إقفال شهري يطابق حسابي 1150 و2050 مع إقرار VAT ونموذج 10 مع كشف رواتب NOSI قبل الإقرار، وتحفظ الدفاتر والمستندات 5 سنوات على الأقل مرتبطة برقم فاتورة ETA", en: "Script example: monthly close agrees accounts 1150 and 2050 to the VAT return and Form 10 to the NOSI payroll before filing, with books and records kept at least 5 years linked to the ETA invoice number" },
  "EG:work-language": { ar: "مثال النص: يخاطب المتعلم باسمه المفضل ولقب أستاذ أو أستاذة، ويشرح مساعدك الذكي بالعربية الرسمية الراقية مع نطق ETA وNOSI بالإنجليزية كما تظهران على الشاشة", en: "Script example: the learner is addressed by preferred name with the title أستاذ or أستاذة, and your smart assistant explains in refined formal Arabic, pronouncing ETA and NOSI in English as shown on screen" },
  "SA:vat": { ar: "مثال النص: مبيعات صافيها 2,000,000 ريال بضريبة 15% تعطي مخرجات 300,000 ريال، يخصم منها إشعار دائن 30,000 ومدخلات 120,000 فيكون صافي إقرار ZATCA مبلغ 150,000 ريال", en: "Script example: SAR 2,000,000 net sales at 15% give SAR 300,000 output VAT, less a SAR 30,000 credit note and SAR 120,000 input VAT, so the ZATCA return nets SAR 150,000" },
  "SA:zakat-income-tax": { ar: "مثال النص: وعاء زكوي 4,000,000 ريال يعطي زكاة 100,000 ريال بنسبة 2.5%، وملكية مختلطة 60% أجنبي و40% سعودي تعطي ضريبة دخل 120,000 وزكاة 40,000 بمجموع 160,000 ريال", en: "Script example: a SAR 4,000,000 zakat base gives SAR 100,000 zakat at 2.5%, and 60% foreign / 40% Saudi mixed ownership gives SAR 120,000 income tax plus SAR 40,000 zakat, totalling SAR 160,000" },
  "SA:payroll-gosi": { ar: "مثال النص: داخل جديد بأجر اشتراك 10,000 ريال يدفع صاحب عمله 1,275 ريالاً إلى GOSI من يوليو 2026 بنسبة 12.75%، وغير السعودي أخطار مهنية فقط 200 ريال ولا خصم منه", en: "Script example: a new entrant on a SAR 10,000 contribution wage costs the employer SAR 1,275 to GOSI from July 2026 at 12.75%, while a non-Saudi is occupational hazards only at SAR 200 with no employee deduction" },
  "SA:e-invoicing-zatca": { ar: "مثال النص: مردودات صافيها 200,000 ريال من فاتورة قياسية معتمدة من منصة فاتورة تعكس بإشعار دائن إلكتروني مرتبط ضريبة مخرجات 30,000 ريال في حساب 2050، ولا تعدل الفاتورة الصادرة ولا تحذف", en: "Script example: SAR 200,000 net returns from a Fatoora-cleared standard invoice reverse SAR 30,000 output VAT in account 2050 through a linked electronic credit note; an issued invoice is never edited or deleted" },
  "SA:accounting-records-audit": { ar: "مثال النص: إقفال شهري يطابق حسابي 1150 و2050 مع إقرار ZATCA وحساب GOSI مع كشف الرواتب، وتحفظ سجلات VAT ست سنوات وسجلات الزكاة عشر سنوات داخل المملكة", en: "Script example: monthly close agrees accounts 1150 and 2050 to the ZATCA return and the GOSI account to payroll, with VAT records kept 6 years and zakat records 10 years in-Kingdom" },
  "SA:work-language": { ar: "مثال النص: يخاطب المتعلم باسمه المفضل ولقب أستاذ أو أستاذة، ويشرح مساعدك الذكي بالعربية الرسمية الراقية مع نطق ZATCA وGOSI بالإنجليزية كما تظهران على الشاشة", en: "Script example: the learner is addressed by preferred name with the title أستاذ or أستاذة, and your smart assistant explains in refined formal Arabic, pronouncing ZATCA and GOSI in English as shown on screen" },
  "AE:vat": { ar: "مثال النص: توريد خاضع صافي 200,000 درهم بنسبة 5% يعطي ضريبة مخرجات 10,000 درهم في حساب 2050، والتسجيل إلزامي فوق 375,000 درهم توريدات خاضعة خلال 12 شهراً والإقرار والسداد خلال 28 يوماً من نهاية الفترة", en: "Script example: an AED 200,000 net taxable supply at 5% gives AED 10,000 output VAT in account 2050; registration is mandatory above AED 375,000 taxable supplies in 12 months, with filing and payment within 28 days of period end" },
  "AE:e-invoicing": { ar: "مثال النص: شركة إيراداتها 60,000,000 درهم تدخل مرحلة الفوترة الإلكترونية من 1 يناير 2027 عبر مزود معتمد ASP بصيغة PINT AE، وملف PDF وحده لا يكفي عند سريان مرحلتها", en: "Script example: a company with AED 60,000,000 revenue enters e-invoicing from 1 Jan 2027 through an Accredited Service Provider in PINT AE format, and a PDF alone is not enough once its phase applies" },
  "AE:accounting-records-audit": { ar: "مثال النص: إقفال شهري يطابق حسابي 1150 و2050 مع إقرار FTA وحساب GPSSA مع كشف الرواتب، وتحفظ سجلات ضريبة الشركات 7 سنوات وسجلات VAT خمس سنوات و15 للعقارات", en: "Script example: monthly close agrees accounts 1150 and 2050 to the FTA return and the GPSSA account to payroll, with corporate-tax records kept 7 years and VAT records 5 years, 15 for real estate" },
  "AE:work-language": { ar: "مثال النص: يخاطب المتعلم باسمه المفضل ولقب أستاذ أو أستاذة، ويشرح مساعدك الذكي بالعربية الرسمية الراقية مع نطق GPSSA وFTA بالإنجليزية كما تظهران على الشاشة", en: "Script example: the learner is addressed by preferred name with the title أستاذ or أستاذة, and your smart assistant explains in refined formal Arabic, pronouncing GPSSA and FTA in English as shown on screen" },
};

function planForSection(pack: CountryPack, sectionId: string): CountryVideoLessonPlan {
  const section = pack.sections.find((s) => s.id === sectionId)!;
  return {
    id: `video-${pack.code.toLowerCase()}-${section.id}`,
    countryCode: pack.code,
    sectionId: section.id,
    title: {
      ar: `${pack.name.ar}: ${section.title.ar}`,
      en: `${pack.name.en}: ${section.title.en}`,
    },
    status: "planned",
    videoUrl: null,
    targetDurationMinutes: Math.min(12, 4 + section.points.length * 2),
    languages: {
      ar: "عربية رسمية راقية افتراضياً مع تبديل للإنجليزية لكل درس، والمصطلحات والأكواد الإنجليزية تنطق بالإنجليزية",
      en: "Formal Arabic by default with a per-lesson English toggle; English terms and codes pronounced in English",
    },
    objectives: section.points.map((p) => p),
    scenes: [
      {
        ar: "افتتاحية بهوية BMK وسؤال مهني واقعي من بيئة عمل الدولة",
        en: "BMK-branded opening with a realistic workplace question from this country",
      },
      {
        ar: "شرح القاعدة من المصدر الرسمي مع إظهار الشاشة أو المستند الحقيقي",
        en: "Rule explained from the official source, showing the real screen or document",
      },
      DEEP_FOCUS_VIDEO_EXAMPLES[`${pack.code}:${section.id}`] ?? {
        ar: "مثال عددي كامل بعملة الدولة وقيوده المحاسبية المتوازنة",
        en: "Full numeric example in the country currency with balanced journal entries",
      },
      {
        ar: "أخطاء شائعة ومواعيد نهائية وعواقب التأخير",
        en: "Common errors, deadlines and consequences of delay",
      },
    ],
    closingTask: {
      ar: "مهمة مقيّمة من مهام حزمة الدولة يصححها مساعدك الذكي خطوة بخطوة",
      en: "A graded country-pack task corrected step by step by your smart assistant",
    },
    closingTaskIds: COUNTRY_TASKS.filter(
      (t) => t.countryCode === pack.code && t.sourceSectionId === section.id,
    ).map((t) => t.id),
    production: {
      id: `video-${pack.code.toLowerCase()}-${section.id}`,
      stage: "planned",
      videoUrl: null,
      closingTaskIds: COUNTRY_TASKS.filter(
        (t) => t.countryCode === pack.code && t.sourceSectionId === section.id,
      ).map((t) => t.id),
      workedExample:
        DEEP_FOCUS_VIDEO_EXAMPLES[`${pack.code}:${section.id}`]?.en ?? null,
      watermark: false,
    },
  };
}

/** One detailed lesson plan per section, for every country pack. */
export const COUNTRY_VIDEO_LESSON_PLANS: CountryVideoLessonPlan[] =
  COUNTRY_PACKS.flatMap((pack) => pack.sections.map((s) => planForSection(pack, s.id)));

export function getCountryVideoLessonPlans(code: string): CountryVideoLessonPlan[] {
  return COUNTRY_VIDEO_LESSON_PLANS.filter((p) => p.countryCode === code);
}

export const COUNTRY_VIDEO_STATUS_NOTE: Bilingual = {
  ar: "خطط دروس فيديو مفصلة لكل قسم؛ الفيديوهات نفسها قيد الإنتاج ولم تنشر بعد، فلا تعرض كمحتوى قابل للمشاهدة حتى تجهز وتراجع.",
  en: "Detailed video lesson plans for every section; the videos themselves are in production and not yet published, so they are not presented as watchable content until rendered and reviewed.",
};
