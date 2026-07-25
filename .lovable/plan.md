# فيديو أفاتار يشرح المنصة — 10 دقائق (AR + EN)

## لماذا مشغّل متزامن بدل MP4 مُصدَّر

10 دقائق فيديو MP4 مُصدَّر عبر Remotion داخل sandbox غير عملي (حد التنفيذ 600 ثانية والدليل ينصح بأقل من 30 ثانية، وحجم الملف سيتجاوز 150MB لكل لغة). لذلك سنبني **مشغّل شرح داخلي** يجمع بين:

- **صوت احترافي (voice-over)** مُولَّد مسبقاً بـ Lovable AI TTS (`openai/gpt-4o-mini-tts`) ومخزَّن كملفات MP3 في Lovable Assets.
- **مشاهد متحركة متزامنة** مبنية بـ React + Framer-motion-lite (نستخدم CSS/transform فقط)، تتبدّل تلقائياً حسب الطابع الزمني للصوت.
- **زر تبديل AR / EN فوري** بدون إعادة تحميل، مربوط بـ `useLang()`.

النتيجة: تجربة مشاهدة بجودة "فيديو أفاتار" بدون الحاجة لخدمة أفاتار خارجية، مع تحكّم كامل في المحتوى وسهولة تحديث النصوص لاحقاً بدون إعادة إخراج.

## السيناريو (10 فصول × دقيقة تقريباً)

| # | العنوان | ما يظهر على الشاشة |
|---|---|---|
| 1 | ما هي BMK Career Simulation | Logo يتكوّن، شعارات ERP تتحرك |
| 2 | المشكلة: الفجوة بين الشهادة والوظيفة | إحصائيات متحركة، مقارنة قبل/بعد |
| 3 | اختيار الوظيفة المستهدفة | لقطات من صفحة Career Paths |
| 4 | التقييم الذكي بالـ AI | رسوم لبطاقات الأسئلة والنتائج |
| 5 | خطة تدريبية شخصية | Timeline متحرك للأكاديميات |
| 6 | المحاكاة داخل 8 أنظمة ERP | Grid يعرض SAP, Oracle, D365, Odoo, NetSuite, Workday, Sage, QBO |
| 7 | يوم العمل الافتراضي | إعادة استخدام VirtualDay component |
| 8 | ورش عمل ومهام يومية | لقطات من Office/Workspace |
| 9 | التقييم النهائي والشهادة الرقمية | شهادة تُختم بأنيميشن |
| 10 | ابدأ رحلتك الآن | CTA + رابط تسجيل |

النصوص الكاملة (AR + EN) ستُكتب داخل ملف `src/data/explainer-script.ts` كمصفوفة فصول مع `startAt` بالثواني.

## البنية التقنية

### 1. توليد الصوت (خطوة بناء مرّة واحدة)
- سكربت `scripts/generate-explainer-audio.mjs` يقرأ `explainer-script.ts`، يقسّم كل فصل، ويستدعي Lovable AI TTS:
  - AR: صوت `alloy` مع `instructions: "Speak in clear Modern Standard Arabic, professional narrator tone, moderate pace."`
  - EN: صوت `onyx` مع تعليمات مشابهة.
- يدمج الفصول ويحفظ ملفين MP3 (~ 8-10MB لكل لغة).
- يرفعهما عبر `lovable-assets create` وينتج `.asset.json` تحت `src/assets/explainer-ar.mp3.asset.json` و `explainer-en.mp3.asset.json`.

### 2. مشغّل الشرح — `src/components/explainer/PlatformExplainer.tsx`
- `<audio ref>` يحمّل ملف اللغة الحالية.
- يستمع لـ `timeupdate` ويحدّد الفصل النشط من `startAt`.
- ينقل انتقالياً بين مشاهد React (فصل لكل مكوّن) مع تأثيرات fade/slide/scale مبنية على `transition-*` CSS العادية (المشغّل ليس Remotion، فالسماح بـ CSS transitions هنا آمن).
- ضوابط: Play/Pause, Mute, Progress bar قابل للسحب، فصائل قابلة للنقر (chapter jump)، زر AR/EN.
- التصميم يستخدم palette الحالية: `navy-deep`, `gold`, `cream` مع خلفية `radial-gradient`.
- Responsive: يعمل عمودياً على الموبايل مع تكديس الـ chapter list أسفل المشغّل.

### 3. المشاهد — `src/components/explainer/scenes/`
عشر ملفات صغيرة (`Scene01Intro.tsx` … `Scene10CTA.tsx`)، كل واحدة `AbsoluteFill` مع مؤقّتها الداخلي المعتمد على prop `progress: 0..1`.

### 4. الاستبدال في الصفحة الرئيسية
- في `src/routes/index.tsx` نستبدل `<VideoHero src={heroMarketing.url} …/>` الحالي بـ `<PlatformExplainer />` داخل نفس البطاقة (نفس الأبعاد والحواف الذهبية).
- الفيديو القديم `hero-marketing.mp4` يبقى في الأصول لاستخدامات أخرى (لا نحذفه).

### 5. النصوص والترجمة
- `src/data/explainer-script.ts` يصدّر:
  ```ts
  export type Chapter = { id: string; startAt: number; title: {ar:string;en:string}; narration: {ar:string;en:string} };
  export const CHAPTERS: Chapter[] = [...];
  ```
- كل النصوص المرئية داخل المشاهد تستخدم `useLang()` مباشرة.

## Deliverables

1. `src/data/explainer-script.ts` — السيناريو الكامل بلغتين.
2. `scripts/generate-explainer-audio.mjs` — سكربت توليد الصوت (يُنفَّذ مرة واحدة داخل sandbox).
3. `src/assets/explainer-ar.mp3.asset.json` + `explainer-en.mp3.asset.json` — الأصول على CDN.
4. `src/components/explainer/PlatformExplainer.tsx` + 10 مشاهد.
5. تحديث `src/routes/index.tsx` لاستبدال الفيديو الحالي.
6. `translations.ts` تحديثات صغيرة للأزرار (Play, Chapter, …).

## Risks & Notes

- **مدة التوليد**: توليد ~10 دقائق TTS يستغرق 2-4 دقائق داخل الـ sandbox لكل لغة. سنقسّم الفصول ونستدعي TTS بالتوازي (بحد أقصى 3 طلبات متزامنة لتجنّب 429).
- **حجم الأصول**: MP3 128kbps ≈ 9MB لكل لغة → مقبول عبر CDN. الصفحة تحمّل لغة واحدة فقط (lazy load عند تبديل اللغة).
- **إمكانية الوصول**: كل مشهد سيحتوي نصّاً مرئياً مطابقاً للسرد ليعمل بدون صوت.
- **بدون Remotion**: هذا القرار متعمّد. لو رغبت لاحقاً بإصدار MP4 قابل للتحميل/المشاركة، يمكن إضافة سكربت Remotion يصدّر نسخة قصيرة (60-90 ثانية) من نفس السيناريو كـ "Teaser".

هل تعتمد الخطة لأبدأ التنفيذ؟
