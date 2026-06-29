# نظام إدارة محتوى الصفحات (CMS) للأدمن

## الهدف
تمكين الأدمن من تعديل نصوص الصفحات الرئيسية وروابط الفيديوهات من لوحة تحكم داخل المنصة دون الحاجة لتعديل الكود.

## البنية

### 1. قاعدة البيانات (migration واحد)
جدول `site_content` كمخزن key-value مرن:

```
site_content
- key         text PK         (مثال: home.hero.title, academies.video.url)
- value_ar    text
- value_en    text
- type        text            ('text' | 'richtext' | 'url' | 'video')
- page        text            (home, about, academies, ...) للتجميع في الـ UI
- updated_at  timestamptz
- updated_by  uuid
```
+ GRANT SELECT للـ anon/authenticated، GRANT ALL للـ service_role
+ RLS: قراءة عامة، كتابة فقط لمن لديه دور `admin` (عبر `has_role`)

### 2. طبقة الـ Server Functions
ملف `src/lib/site-content.functions.ts`:
- `getSiteContent({ page? })` — عام، يجلب القيم
- `upsertSiteContent({ key, value_ar, value_en, type, page })` — محمي بـ `requireSupabaseAuth` + فحص دور admin

### 3. Hook موحّد
`src/hooks/use-site-content.ts`:
- يجلب محتوى الصفحة مرة واحدة عبر TanStack Query
- يوفر `c(key, fallback)` يرجع النص بحسب اللغة الحالية مع fallback للترجمة الثابتة في `translations.ts`

### 4. تعديل الصفحات الرئيسية
استبدال النصوص الثابتة في:
- `src/routes/index.tsx` (الهيرو، البطاقات، CTA، بيانات الاتصال، روابط الفيديو)
- `src/routes/about.tsx`, `contact.tsx`, `for-organizations.tsx`, `simulation.tsx`, `intellectual-property.tsx`
- `src/routes/academies.index.tsx` و `career-paths.index.tsx` (روابط الفيديو والعناوين)

النمط: `c('home.hero.title', t.home.heroTitle)` — أي قيمة من DB تتجاوز الترجمة الافتراضية، وإن لم توجد تُعرض الترجمة الأصلية. لا يكسر أي شيء قائم.

### 5. واجهة الأدمن
صفحة جديدة `src/routes/_authenticated/admin.content.tsx`:
- تبويبات لكل صفحة (Home / About / Academies / ...)
- لكل مفتاح: حقلان (عربي/إنجليزي) + معاينة فورية
- لحقول الفيديو: حقل URL + معاينة `<video>`
- زر "إعادة تعيين للقيمة الافتراضية" يحذف السجل
- زر إضافة مفتاح مخصص

إضافة رابط "محتوى الموقع" في قائمة الأدمن داخل `SiteHeader` (يظهر فقط لذوي دور admin).

### 6. الفيديوهات
المفاتيح الافتراضية:
- `home.hero.video.url` → `hero-marketing.mp4`
- `academies.explainer.video.url` → `academy-explainer.mp4`
- `home.tour.video.url` → `company-tour.mp4`

الأدمن يقدر يستبدلها بأي URL (CDN, YouTube embed, إلخ).

## ملاحظات
- لا تغيير على هيكل i18n الحالي — الترجمات الثابتة تبقى كـ fallback آمن.
- التغييرات تظهر فوراً بعد الحفظ (invalidate الـ query).
- الأدمن فقط يعدل؛ القراءة عامة عبر الـ anon key.

هل أبدأ التنفيذ؟
