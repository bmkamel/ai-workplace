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

---

## إضافة إلى البرومبت الرئيسي (ERP Simulators Fidelity Requirement)

**متطلب إلزامي لجميع محاكيات البرامج المحاسبية والـ ERP في المنصة (SAP S/4HANA, Oracle Fusion, Microsoft Dynamics 365, Odoo, QuickBooks, Workday, NetSuite, Sage X3, وأي محاكي مستقبلي):**

### 1. مطابقة بصرية ووظيفية 100% للبرامج الحقيقية
- شكل الشاشات، ألوان الواجهة، أيقونات المستخدم، ترتيب الحقول، والقوائم الجانبية يجب أن تحاكي البرنامج الأصلي بدقة (SAP GUI Fiori Look & Feel، Oracle Fusion Redwood UI، Dynamics 365 Unified Interface، Odoo Backend, QuickBooks Online, إلخ).
- استخدام أكواد المعاملات (Transaction Codes) الحقيقية: XK01 / ME21N / MIGO / FB60 / FB70 / F-53 / FBL1N... إلخ لـ SAP، والمكافئات لبقية الأنظمة.
- شاشات إدخال البيانات، رسائل النظام، أرقام المستندات، وتسلسل الترقيم يجب أن يطابق آلية العمل الفعلية.

### 2. ترابط كامل بين الوحدات (End-to-End Integration)
- كل عملية تشغيلية (Procure-to-Pay، Order-to-Cash، Record-to-Report، Hire-to-Retire، Asset Lifecycle) يجب أن تُنشئ القيود المحاسبية تلقائياً في GL وتحدّث المخازن والأرصدة البنكية والأصول الثابتة والذمم والموردين في نفس اللحظة.
- الترابط بين: أمر الشراء → استلام البضاعة → فاتورة المورد → السداد → كشف البنك → المطابقة البنكية → القيد في GL → التقارير المالية.

### 3. قاعدة بيانات مبذورة (Seeded Master & Transactional Data) لكل شركة افتراضية
لكل شركة افتراضية يجب توفير بيانات تجريبية واقعية جاهزة للتدرب عليها:
- **بيانات رئيسية:** عملاء (مع حدود ائتمان وشروط سداد)، موردين (مع بيانات ضريبية وبنكية)، أصناف مخازن (SKUs) بأسعار وأرصدة، حسابات بنكية، مراكز تكلفة، أقسام، موظفين، أصول ثابتة (مع تواريخ اقتناء وإهلاك متراكم).
- **بيانات حركات:** فواتير بيع وشراء سابقة، إيصالات استلام ومناولة مخزون، سندات قبض وصرف، حركات بنكية وكشوف حساب للمطابقة، قيود افتتاحية، دفعات رواتب، إهلاكات شهرية.
- **دليل الحسابات:** يجب أن يكون خاصاً بنوع الشركة ومجال عملها (تصنيع، تجارة، مقاولات، خدمات، بنوك، حكومي، صحي، تعليمي، NGO، عقاري) طبقاً لقوالب COA القطاعية الموجودة في المنصة.
- الحجم: لا يقل عن 50 عميلاً + 50 مورداً + 100 صنف + 200 حركة تاريخية لكل شركة افتراضية حتى يشعر المستخدم أنه يعمل على بيانات حقيقية.

### 4. تقارير مطابقة للأصل
كل برنامج يجب أن يُخرج تقاريره بنفس تخطيط ورموز التقارير الأصلية:
- SAP: S_ALR_87012277 (Trial Balance)، FBL3N (GL Line Items)، F.01 (Balance Sheet).
- Oracle: Trial Balance – Detail، Account Analysis.
- QuickBooks: Profit & Loss، Balance Sheet، A/R Aging Summary.
- ونفس المنطق لباقي الأنظمة.

### 5. عزل الجلسات
بيانات كل مستخدم معزولة عن الآخرين (Multi-tenant Simulation Isolation) مع إمكانية إعادة تهيئة (Reset) لبيانات المحاكاة والعودة للحالة الأولية.

### 6. آلية العمل (Workflows)
- مصفوفات الاعتماد (Approval Matrix)، فصل المهام (SoD)، دورة الاعتماد الإلكترونية.
- الرسائل التحذيرية، رسائل الأخطاء، ورسائل النجاح يجب أن تحاكي البرنامج الأصلي.

**هذا المتطلب أساسي وغير قابل للتفاوض لكل محاكي ERP يُضاف مستقبلاً.**
