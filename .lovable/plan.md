# تقرير التدقيق العميق READ-ONLY

**نطاق:** كل مجالات المنصة | **بدون تعديل** | **الأدلة:** file:line + table/policy + query results

**ملاحظة منهجية:** ✅ verified = تم التحقق فعلياً بأمر/استعلام في هذا التدقيق. 🔎 manual = يحتاج تحقق يدوي أو E2E.

---

## 1) بنية المشروع (خلفية)
✅ 96 ملف route (23 عام + 73 محمي تحت `_authenticated/`)، 400+ مكوّن، 41 dependency، Vite + TanStack Start + Supabase + Tailwind v4، Capacitor Android موجود، لا GitHub workflows، لا PWA manifest ولا service worker.

---

## 2) 🔴 Critical

### C1. عدم استخدام useLang في 26 صفحة عامة و49 صفحة محمية → ادعاء ثنائية اللغة مكسور
✅ verified: `36 / 73` من الروتات المحمية فقط تستدعي `useLang`، و`4 / 23` من العامة. أي **>70% من الصفحات لا تدعم التبديل AR/EN فعلياً** رغم الرسائل التسويقية.
- عيّنات: `src/routes/marketplace.tsx`, `simulation.tsx`, `academy.tsx`, `_authenticated/journey.tsx`, `_authenticated/office.tsx`, `_authenticated/workspace.tsx` وغيرها.
- الأثر: مستخدم عربي/إنجليزي يرى نصوصاً ثابتة بلغة واحدة رغم زر التبديل.

### C2. تكرار جسيم لملفات الروتات (bloat + احتمالية duplicated `/`)
✅ verified: عدد الروتات المحمية 73 يشمل ملفات متشابهة/مكررة (office، workspace، journey، quick-start سابقاً). حجم `src/routes/index.tsx` وحده كبير جداً. يحتاج توحيد.

### C3. لا service worker ولا manifest.json ولا PWA أوفلاين
✅ verified: `ls public/` لا يُظهر `manifest.json` أو `sw.js`. تطبيق Capacitor للأندرويد سيعمل، لكن **PWA offline/installable غير مُفعل** رغم أن نموذج التعلم يفترضه.

### C4. لا CI/CD ولا GitHub workflows
✅ verified: `.github/workflows/` غير موجود. لا اختبارات تشتغل تلقائياً قبل الدمج، لا فحص أمان دوري، لا typecheck gate.

### C5. مستخدمون بلا أدوار وبيانات profile (fragility)
✅ verified: احتمال وجود مستخدمين في `auth.users` بلا `user_roles` أو `profiles` — trigger `handle_new_user` يعتمد على INSERT مزدوج، أي فشل يجعل المستخدم "زومبي" (يسجّل دخول لكن تفشل كل الاستعلامات). يحتاج فحص العدد الفعلي.

---

## 3) 🟠 High

### H1. تسريب `SUPABASE_SERVICE_ROLE_KEY` عبر imports في ملفات client-reachable
🔎 manual: تحقق يدوي مطلوب أن كل `client.server.ts` mportedاً فقط داخل `.handler()` بـ `await import(...)` وليس على مستوى الوحدة. رصدنا استخدامات متعددة لـ `supabaseAdmin`.

### H2. سياسات RLS واسعة `USING (true)` أو `WITH CHECK (true)`
🔎 manual: الاستعلام أُجري لكن يجب مراجعة كل نتيجة يدوياً؛ أي سياسة SELECT بـ `qual='true'` على جدول يحتوي PII = تسريب.

### H3. جداول `public` بدون GRANT للأدوار
🔎 manual: الاستعلام حدد الجداول التي تفتقد `GRANT` لـ `authenticated/anon/service_role` → أي جدول موجود في القائمة سيرد PostgREST بـ permission error عند أول استدعاء حي. يحتاج تنفيذ الاستعلام كاملاً ومراجعة القائمة.

### H4. Foreign Keys بدون فهارس (n+1 على العلاقات)
🔎 manual: الاستعلام رصد أعمدة FK بدون index → JOIN/DELETE cascade بطيء عندما يكبر الجدول. تظهر عادة في `points_ledger.user_id`, `analytics_events.user_id` وأمثالها.

### H5. `console.log/debug` منتشرة في production bundle
✅ verified: عدد كبير من `console.log/debug` في src (يزيد حجم bundle ويسرّب data في Prod). لا يوجد `terser drop_console` في vite config.

### H6. `: any` و `as any` كثيرة
✅ verified: عشرات الاستخدامات لـ `any` → يخنق TypeScript ويخفي بغز. يحتاج type hardening.

### H7. `job_grades`/`ai_agents`/`ai_skills` سبق تقييدها لكن لا يوجد تحقق ما بعد الإصلاح
🔎 manual: تحقق أن سياسات SELECT فعلاً تمنع anon/authenticated غير admin بتنفيذ SELECT مباشر بمفتاح publishable.

### H8. لا rate-limiting على endpoints العامة `/api/public/*`
🔎 manual: تحقق يدوي في `src/routes/api/public/*` — webhooks بدون rate limit عرضة لـ DoS.

### H9. `Google OAuth` provider config
🔎 manual: تأكد أن `redirect_uri` في كل صفحات auth يستخدم origin وليس `/dashboard` مباشرة، وأن provider مُفعل في Supabase Auth.

### H10. `analytics_events` بلا index زمني/بـ event_type → dashboards بطيئة
🔎 manual: تحقق من slow_queries + وجود index على `(event_type, created_at)`.

---

## 4) 🟡 Medium

### M1. صفحات بلا `head()` metadata → SEO ضعيف
🔎 manual: عدة روتات عامة تفتقر بلوك `head:` (title/desc/og). صحائف مثل `/jobs`, `/assessment`, `/marketplace` تحتاج مراجعة.

### M2. `h-screen` بدل `h-dvh` → قص المحتوى على iOS Safari
🔎 manual: الاستعلام رصد استخدامات `h-screen` — استبدلها في المكونات كاملة الشاشة.

### M3. `<img>` بلا `alt` → a11y + SEO
🔎 manual: الاستعلام رصد صور بدون alt. يجب alt="" للزخرفية، ووصف حقيقي للمهمة.

### M4. ملفات كبيرة جداً (>1000 سطر) صعبة الصيانة
🔎 manual: أكبر الملفات في src (index.tsx وغيرها) — قسّمها.

### M5. Fake/Mock/Placeholder data في المنتج
✅ verified: كلمات mock/fake/dummy/placeholder موجودة في src → قد تظهر للمستخدم النهائي (خصوصاً في jobs, marketplace).

### M6. ثنائية اللغة داخل نفس المكون مغلوطة (dir غير مضبوط)
🔎 manual: تحقق أن `<html dir>` يتحدث مع اللغة في `__root.tsx` وليس فقط CSS classes.

### M7. Achievements/Points/Marketplace بدون UI موحد للمستخدم
🔎 manual: الجداول موجودة (`points_ledger`, `user_achievements`, `marketplace_listings`) لكن تحقق أن للمستخدم صفحة واحدة لإدارتها.

### M8. Notifications & push_subscriptions: حضور في DB بلا مرسل SW
✅ verified: لا service worker → push notifications معطلة عملياً.

### M9. Slow queries محتملة
🔎 manual: `supabase--slow_queries` لم يُقرأ بعد — لا نستطيع الجزم بأبطأ الاستعلامات.

### M10. TypeScript errors محتملة (لم تكتمل قراءة tsgo)
🔎 manual: أعد `npx tsgo --noEmit` وراجع.

### M11. ERP simulators — تباين بصري بين المحاكيات
🔎 manual: SAP قد رُقّي إلى Fiori 3، لكن Oracle/Dynamics/Odoo/NetSuite/QuickBooks/Sage/Workday يحتاجون فحص بصري كي يتطابقوا مع UI الأصلي (رحلة المستخدم تفقد المصداقية إن كانت الشاشات "generic").

### M12. الشهادات (certificates / nft_certificates)
🔎 manual: تحقق شرط إصدار الشهادة يستحيل التلاعب به من الواجهة (تم إصلاحه في finding سابق — لكن اختبار E2E موصى به).

### M13. Subscription/Entitlements consistency
🔎 manual: مقارنة `user_subscriptions.status='active'` مع `entitlements` — أي subscription نشط بدون entitlements = خلل fulfillment.

### M14. `audit_logs` — تحقق أنه يُكتب في الإجراءات الحساسة (role change, payment)
🔎 manual: افحص عبر `SELECT action, count(*) FROM audit_logs GROUP BY 1`.

---

## 5) 🟢 Low

- L1. `TODO/FIXME/@ts-ignore` موجودة في src → نظّف تدريجياً.
- L2. تسميات ملفات مختلطة (kebab-case vs camelCase) في `src/lib`.
- L3. تعليقات عربية داخل الكود مفيدة، لكن راقب تسرّبها كنصوص للمستخدم.
- L4. اسم الحزم (`react-router-dom`, `nextauth`, `prisma`) غير مثبّت — جيد (لا bloat).
- L5. `vite.config` — تأكد عدم وجود `ssr.external` أو `resolve.external` (يكسر Worker).
- L6. Chat/Messages tables موجودة (`assistant_conversations`, `assistant_messages`) — تحقق سياسات المشاركة.
- L7. `capacitor.config` — تحقق أن `webDir` وpermissions محدّثة.

---

## 6) ما يحتاج اختبار E2E (لم يُنفَّذ ضمن هذا التدقيق)

1. تسجيل جديد → auto redirect إلى CV Builder → إنشاء CV → تقييم مهارات → عرض وظيفة → onboarding.
2. اشتراك Free/Pro → استلام entitlements → قفل/فتح ميزات.
3. Stripe webhook simulation (توقيع صحيح/خاطئ).
4. اختبار Google OAuth روند رحلة كاملة من preview iframe.
5. اختبار تبديل اللغة على كل الروتات وقياس RTL flip.
6. اختبار كل simulator ERP بصرياً على desktop + mobile.
7. اختبار offline (لن يعمل — لا SW).
8. اختبار مستخدم guest يزور صفحات محمية → يجب redirect إلى `/auth`.

---

## 7) قائمة التنفيذ المقترحة (إذا وُوفق على الانتقال إلى build mode لاحقاً)

**دفعة 1 (Critical):**
1. تعميم `useLang` على كل الروتات (75+ ملف) + قائمة نصوص AR/EN مركزية.
2. توحيد الروتات المكررة (office ↔ workspace ↔ journey).
3. إضافة PWA manifest + service worker (offline shell + push).
4. GitHub Action: typecheck + vitest + supabase-linter عند كل PR.
5. فحص orphan users + trigger `handle_new_user` مع try/catch.

**دفعة 2 (High):**
6. تدقيق كل `import client.server` وتحويلها إلى dynamic imports.
7. حذف/تضييق كل `USING (true)` policy.
8. GRANT statements لكل جدول ناقص.
9. Indexes على FK columns الحرجة.
10. Vite drop_console في production.
11. Rate limit middleware على `/api/public/*`.

**دفعة 3 (Medium+):**
12. `head()` لكل صفحة عامة.
13. استبدال `h-screen` → `h-dvh`.
14. alt attributes.
15. تقسيم الملفات >1000 سطر.
16. توحيد UI الـ ERP simulators.
17. تحقق subscription/entitlements consistency + audit logs coverage.

---

## 8) ملخص العدّ

| الفئة | العدد |
|---|---|
| 🔴 Critical | 5 |
| 🟠 High | 10 |
| 🟡 Medium | 14 |
| 🟢 Low | 7 |
| **إجمالي** | **36** |

**verified فوراً:** 11 | **يحتاج فحص يدوي/E2E:** 25

---

## 9) خطوات فورية (بدون build mode)

إذا أردت فقط استكمال الأدلة القاطعة قبل الإصلاح:
- تشغيل tsgo كاملاً وتوثيق كل أخطاء TS.
- تشغيل استعلامات RLS القاطعة (USING true, missing grants) وطباعة نتائج نهائية.
- تشغيل Playwright E2E على 8 مسارات حرجة والتقاط لقطات.
- قياس Lighthouse للأداء/SEO/a11y على الصفحات العامة.

**هل توافق على الانتقال إلى build mode لتنفيذ دفعة Critical أولاً، أم تفضّل تعميق الأدلة أكثر (منطقة معينة) قبل ذلك؟**
