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

/** Worked numeric example scripted into each Egypt/UAE section video. */
const DEEP_FOCUS_VIDEO_EXAMPLES: Record<string, Bilingual> = {
  "EG:vat": { ar: "مثال النص: معدات تأدية خدمة بصافي 2,000,000 جنيه بالمستندات تخضع لـ5% فتكون ضريبة المدخلات 100,000 جنيه في 1150، لا 280,000 بنسبة 14%", en: "Script example: service equipment at EGP 2,000,000 net with documents takes 5%, so input VAT is EGP 100,000 in 1150, not EGP 280,000 at 14%" },
  "EG:income-corporate-tax": { ar: "مثال النص: ربح خاضع 4,000,000 جنيه × 22.5% = 900,000 جنيه ضريبة شركات، والإقرار خلال 4 أشهر", en: "Script example: EGP 4,000,000 taxable profit x 22.5% = EGP 900,000 corporate tax, return within 4 months" },
  "EG:payroll-social-insurance": { ar: "مثال النص: راتب 2,000 جنيه يحسب تأمينياً على حد NOSI الأدنى 2,700 فيدفع صاحب العمل 506.25 جنيه، وراتب 20,000 يحسب على السقف 16,700 فيدفع 3,131.25 جنيه", en: "Script example: EGP 2,000 salary is insured on the NOSI floor of 2,700 so the employer pays EGP 506.25, while EGP 20,000 is insured on the 16,700 cap so the employer pays EGP 3,131.25" },
  "AE:corporate-tax": { ar: "مثال النص: دخل خاضع 1,375,000 درهم يعطي ضريبة شركات 90,000 درهم فوق حد 375,000، ومشروب محلى 6 غرامات يعطي انتقائية 0.79 درهم للتر", en: "Script example: AED 1,375,000 taxable income gives AED 90,000 corporate tax above the 375,000 threshold, and a 6g sweetened drink gives AED 0.79/litre excise" },
  "AE:payroll": { ar: "مثال النص: مواطن براتب 15,000 درهم يدفع صاحب عمله فعلياً 1,875 درهماً إلى GPSSA بعد دعم الحكومة 2.5%، ووافد بأساسي 12,000 وخدمة 7 سنوات مكافأته 66,000 درهم", en: "Script example: an Emirati on AED 15,000 costs the employer AED 1,875 to GPSSA after the 2.5% government support, and an expatriate on AED 12,000 basic with 7 years gets AED 66,000 gratuity" },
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
