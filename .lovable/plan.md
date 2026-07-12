## الهدف
جعل محاكي SAP في `/erp-sap` يبدو بصرياً مطابقاً لواجهة **SAP S/4HANA Fiori Launchpad** الحقيقية بدلاً من التصميم الحالي (navy/gold).

## المرجع البصري
سأعتمد على العناصر المميزة لـ SAP Fiori 3:
- **شريط علوي (Shell Bar)** أزرق داكن `#354a5f` مع شعار SAP، أيقونات بحث/إشعارات/مستخدم
- **خلفية** رمادية فاتحة `#f7f7f7` مع Tiles مربعة بيضاء وحدود ناعمة
- **Tiles** بأيقونة كبيرة + عنوان + رقم KPI + كود Transaction (ME21N, FB60...)
- **Section headers** بخط Arial/72 (SAP font) رقيق
- **صفحات الإدخال** بشكل Object Page: header بار + tabs + form بحقول label-left
- **ألوان الحالة** SAP: أزرق `#0a6ed1`, أخضر `#107e3e`, برتقالي `#e9730c`, أحمر `#bb0000`

## نطاق التغيير (Frontend فقط)

### 1. Layout الرئيسي — `src/routes/_authenticated/erp-sap.tsx`
- استبدال الشريط الحالي بـ **Fiori Shell Bar** (خلفية `#354a5f`، ارتفاع 44px، شعار SAP على اليسار، أيقونات على اليمين)
- استبدال الـ hub grid بـ **Fiori Launchpad Tiles** (مربعات 176×176 بخلفية بيضاء، ظل خفيف، أيقونة SAP-style، T-code في الأسفل)
- تجميع الـ tiles تحت أقسام: "Master Data" / "Procurement" / "Finance"
- خلفية الصفحة `#f7f7f7`

### 2. صفحات الـ Transactions (XK01, XD01, ME21N, MIGO, FB60, FB70)
تطبيق **SAP Object Page pattern** على الصفحات الموجودة:
- **Header bar** أبيض مع T-code + وصف + أزرار (Save/Post/Cancel) بأيقونات Fiori
- **Tabs** بخط رقيق تحتها خط برتقالي للنشط
- حقول Form بـ **label على اليسار + input بحدود سفلية فقط** (SAP style)
- جداول الأسطر بصفوف مضغوطة (32px) وحدود رمادية `#e5e5e5`
- Status strip سفلي رمادي مع رسائل النظام

### 3. مكون مشترك جديد — `src/components/sap/`
- `SapShellBar.tsx` — الشريط العلوي
- `SapTile.tsx` — بلاطة Launchpad
- `SapObjectHeader.tsx` — رأس صفحة المعاملة (T-code chip + عنوان + actions)
- `SapFormField.tsx` — حقل بنمط SAP (label يسار، input بحد سفلي)
- `sap-theme.css` — متغيرات لونية `--sap-blue`, `--sap-shell`, `--sap-bg`, `--sap-border` مضافة في `src/styles.css` تحت namespace `.sap-theme`

### 4. ثنائية اللغة
- الحفاظ على العربي/الإنجليزي كما هو (النصوص من `useLang`)
- دعم RTL: عكس محاذاة الـ Shell Bar وحقول الفورم في وضع العربية

## ما لن أغيّره
- منطق `erp-sap.functions.ts` (server functions)
- schema قاعدة البيانات
- محاكي Dynamics 365 (`/erp-dynamics`) — يبقى بهويته الزرقاء الحالية
- التنقل والصلاحيات

## الملفات المتأثرة
- تعديل: `src/routes/_authenticated/erp-sap.tsx`
- تعديل: 6 صفحات تحت `src/routes/_authenticated/erp-sap/*.tsx`
- تعديل: `src/styles.css` (إضافة SAP tokens فقط، بدون كسر tokens الحالية)
- إنشاء: `src/components/sap/SapShellBar.tsx`, `SapTile.tsx`, `SapObjectHeader.tsx`, `SapFormField.tsx`

## النتيجة المتوقعة
عند فتح `/erp-sap` سيرى المستخدم شاشة مطابقة بصرياً لـ SAP Fiori Launchpad، وعند الدخول لأي معاملة (مثل ME21N) سيرى شكل SAP Object Page الحقيقي مع نفس الحقول والوظائف الحالية.
