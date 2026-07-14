
# خطة تنفيذ BMK Master Prompt (الأجزاء A → E)

الطلب ضخم جداً (170 سطر مواصفات، 5 أجزاء رئيسية، ~40 ملف جديد/معدل، 5 جداول قاعدة بيانات جديدة، 8 محاكيات ERP، 7 قطاعات seed، بوابتَي دفع، إطار اختبارات، طبقة تفاعل كاملة). لا يمكن شحنه كله في رد واحد بأمان — سأنفّذه على 5 مراحل، مرحلة لكل جزء، مع نقطة توقّف للمراجعة بعد كل مرحلة.

## المرحلة 1 — Part A: دقة بصرية لمحاكيات ERP

**التوسعات على SAP الحالي:**
- `SapShellBar` جديد بشريط بحث + جرس إشعارات مع badge + قائمة مستخدم + breadcrumb
- Launchpad بمجموعات (Finance / Procurement / Sales / Inventory / HR) مع KPI حية من `erp_*`
- شاشات T-code إضافية: `FB50` (قيد يومية GL)، `F-28` (تحصيل)، `FBL1N`/`FBL5N` (بنود مورد/عميل)، `MIRO` (تحقق فاتورة)، `MM03`، `XD03`/`XK03`، `S_ALR_87012277` (ميزان المراجعة)
- شريط حالة سفلي: "Document 190000123 posted in company code 1000"

**نظام تصميم لكل ERP** (`src/components/{oracle,qbo,odoo,d365,netsuite,sage,workday}/*Ui.tsx`):
- Oracle Redwood: أبيض + أحمر `#C74634`، درج تنقل يسار، Infolets
- QBO: sidebar أخضر `#2CA01C`، زر `+New` دائري
- Odoo: شريط بنفسجي `#714B67`، شبكة تطبيقات، Kanban
- D365: Fluent UI أزرق، command bar
- NetSuite: portlets، تبويبات classic
- Sage: أخضر SMB
- Workday: برتقالي، worklets cards

**شاشات جديدة لكل ERP:** Payables/Receivables workbench، Journal entry، Bank matching، إلخ.

**System switcher** في الـ workspace لعرض نفس الشركة الافتراضية بأي من الـ 8 واجهات.

**قيود:** شعار الفندور لا يُدرَج (بدل ذلك: "Simulated Environment — BMK Training"). RTL كامل. ثنائي لغة.

## المرحلة 2 — Part B: محرك Seed للقطاعات السبعة

**Migration جديد** لأي أعمدة/فهارس مطلوبة على `virtual_companies` (لتتبّع seed_status لكل قطاع).

**سبع دوال server في `src/lib/seed-engine.functions.ts`:**
- `seedManufacturingCompany` (توسيع الموجود)
- `seedRealEstateCompany`
- `seedContractingCompany`
- `seedTradingCompany`
- `seedRestaurantCompany`
- `seedSchoolCompany`
- `seedRetailCompany`

كل دالة idempotent، تُنشئ لكل شركة:
- 15 مورد + 15 عميل + 18 صنف مخزون + 15 أصل ثابت (مع جداول إهلاك مُرحّلة)
- 4 حسابات بنكية + 20 حركة بنكية (60-90 يوم، بعضها reconciled)
- 10 فواتير AP + 10 فواتير AR بحالات مختلفة (paid/open/overdue)
- أرصدة افتتاحية GL متوازنة تربط لميزان مراجعة واقعي

**بيانات MENA أصلية** — لا "Vendor 1" ولا أرقام مدوّرة.

**Hook التشغيل التلقائي** في `workspace-daily.server.ts` أول جلسة workspace للشركة.

**شاشة إدارة** في `admin.companies.tsx` لإعادة seed / reset / regenerate لكل شركة.

## المرحلة 3 — Part C: محرك الاشتراكات والدفع

**Migration:** جداول جديدة كلها بـ RLS + GRANTs:
- `subscription_plans` (id, code, name_ar, name_en, price_month, price_year, features jsonb, active)
- `user_subscriptions` (user_id, plan_id, status, current_period_end, gateway_customer_id)
- `entitlements` (user_id, resource_code, granted_at, expires_at, source)
- `payment_transactions` (user_id, gateway, gateway_txn_id, amount, currency, status)
- `invoices_billing` (user_id, number, pdf_url, total, issued_at)

**طبقة تجريد `src/lib/payment-gateway.server.ts`** بنفس نمط `ai-gateway.server.ts`:
- Stripe (بطاقات عالمية) — يستدعي `stripe--enable_stripe`
- Paymob (MENA) — أسرار عبر `secrets--add_secret`
- API موحّد: `createCheckoutSession`, `handleWebhook`, `refund`

**حارس `requireEntitlement(userId, resourceCode)`** يُستخدم في server functions لأي محتوى مدفوع (بدءاً من Stage 2 تدريب).

**Admin Control Center** — CRUD للخطط والأسعار والكوبونات وتحليلات الإيرادات.

**UI:**
- تحويل `pricing.tsx` من marketing static إلى صفحة حقيقية تقرأ الخطط من DB وتفتح checkout
- مودال Upgrade (تصميم navy/gold) عند الوصول للـ paywall
- صفحة "فواتيري" مع تحميل PDF

## المرحلة 4 — Part D: مجموعة اختبارات صحة محاسبية

**تثبيت Vitest** + سكريبت `test:unit`.

**اختبارات:**
1. **Double-entry**: لكل دالة posting في `erp-{sap,multi,extra}.functions.ts` — mocks لـ Supabase — تحقّق `SUM(debit) === SUM(credit)`
2. **الإهلاك**: straight-line + declining balance مقابل نتائج مرجعية
3. **الضريبة**: VAT + WHT حسب الدولة
4. **تجميع IFRS/IPSAS**: BS متوازن، IS يترحّل لـ Retained Earnings
5. **`standards-validator.ts`**: 20 قاعدة IFRS الأشيع

**دمج CI** في `.github/workflows/e2e.yml` — الفشل يمنع الـ merge.

## المرحلة 5 — Part E: طبقة التفاعل والمتعة

- `<CelebrationOverlay>` مشترك (confetti + chime قابل للإطفاء) على الإنجازات/الترقيات/الشهادات
- إعادة تصميم `achievements.tsx` بشارات bronze/silver/gold/platinum + progress bar + زر مشاركة LinkedIn
- طبقة أصوات UI مع mute preference بالبروفايل
- إعادة بناء `journey.tsx` كخريطة مسار متصلة (locked/unlocked nodes)
- Leaderboard أسبوعي per-virtual-company على الـ dashboard
- توسيع Avatar Builder (`profile.tsx` + `avatar.functions.ts`) بأزياء وخلفيات + شارات مرئية

## بروتوكول التنفيذ

- كل مرحلة = رد واحد ← اختبار build ← موافقتك ← المرحلة التالية
- لا placeholders، RLS كامل، ثنائي لغة، منطق المال في server فقط، migration لكل جدول
- تعديلات الأمن المكتشفة (سياسة `certificates` للـ anon) تُعالج خلال المرحلة 1 كجانب

## تفاصيل تقنية

- **بوابات الدفع:** ستُطلب أسرار Stripe عبر أداة enable_stripe؛ Paymob يحتاج `PAYMOB_API_KEY` — سأطلبه عند الوصول للمرحلة 3
- **PDF فواتير:** استخدام skill إن وُجد، بديلاً `@react-pdf/renderer` مع تحقّق توافق Worker
- **Migration فردي لكل مرحلة** (وليس migration ضخم واحد) لسهولة التراجع

هل أبدأ المرحلة 1 (Part A — واجهات ERP) الآن؟
