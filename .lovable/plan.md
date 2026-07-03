## الهدف
1. تقصير الصفحة الرئيسية لتصبح مركّزة وسريعة الاستيعاب.
2. جعل زر "شاهد عرضاً في 60 ثانية" يفتح فيديو حقيقي (بدلاً من التوجيه إلى `/simulation`).

## 1) تقصير الصفحة الرئيسية `src/routes/index.tsx`
الصفحة الحالية تحتوي على 9 أقسام (Hero + Journey + MeetAICompany + VirtualWorkplace + EnterpriseSoftware + WhyDifferent + ImpactStats + Testimonials + FinalCta). سنُبقيها في 4 أقسام فقط:

- **Hero** — العنوان + الوصف + زرّي CTA + شريط KPIs المصغّر (يبقى كما هو).
- **JourneyRoadmap مضغوط** — 11 خطوة تبقى ولكن بتصميم أفقي/شبكي مبسّط بدون سرد طويل.
- **EnterpriseSoftware** — شريط شعارات الأنظمة (SAP/Oracle/…) كإثبات مصداقية سريع.
- **FinalCta** — دعوة نهائية للتسجيل.

سنحذف الأقسام التالية من الصفحة الرئيسية (يظل الكود موجوداً في الملف كمكوّنات غير مستدعاة، أو نُزيلها بالكامل — سنُزيلها للتنظيف):
- `MeetAICompany`
- `VirtualWorkplace`
- `WhyDifferent`
- `ImpactStats`
- `Testimonials`

هذه المحتويات موجودة أصلاً بشكل موسّع في `/about` و `/career-paths` و `/simulation`، فلا تُفقد.

## 2) الفيديو التعريفي
- إنشاء فيديو تسويقي جديد (~5 ثوانٍ، 16:9) عبر videogen يعرض واجهة مكتب افتراضي/شركة ذكاء اصطناعي بألوان الهوية (كحلي + ذهبي).
- حفظه في `src/assets/bmk-demo.mp4` مع pointer `.asset.json`.
- استبدال زر `<Link to="/simulation">` بزرّ يفتح **Dialog (shadcn)** يشغّل الفيديو مع أزرار Play/Mute (باستخدام `VideoHero` الموجود أو `<video controls>` مباشرة).

## ملاحظات تقنية
- سنُبقي `AmbientBackground` و `Hero` كما هما.
- الترجمة العربية/الإنجليزية تبقى عبر `COPY` — سنحذف فقط المفاتيح غير المستخدمة (execs, depts, diffRows, stats, testis) لتقليل الحجم.
- لن نمس أي منطق backend أو routes أخرى.

## الملفات المتأثرة
- `src/routes/index.tsx` (تعديل رئيسي — تقصير + Dialog للفيديو)
- `src/assets/bmk-demo.mp4.asset.json` (جديد)
