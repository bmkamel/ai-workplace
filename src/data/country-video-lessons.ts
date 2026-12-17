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
      {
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
