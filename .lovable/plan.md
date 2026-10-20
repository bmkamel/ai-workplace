# تقرير تدقيق منصة BMK — HEAD e63a8a25 (قراءة فقط، لم يُعدَّل أي ملف)

مستوى الدليل: **[كود]** = ثبت بقراءة الملفات · **[اختبار]** = مغطى باختبار وحدة/دخان · **[غير مختبر]** = لم يُشغَّل حيًا في هذا التدقيق.

## 1. جرد المسارات (186 ملف مسار)

| المجموعة | المسارات | الحالة |
|---|---|---|
| تسويق وتعريف (عام) | `/` about, pricing, for-organizations, contact, intellectual-property, status | [كود] head مستقل لكل صفحة |
| محتوى SEO (عام) | library, library/$slug (12 مقالة), academies, career-paths, coa-templates, practice/$slug, tools, assessment, challenge, simulation | [كود]+[اختبار دخان] |
| توظيف (عام) | jobs, jobs/$jobId (JSearch/RapidAPI) | [غير مختبر] يعتمد مفتاحًا خارجيًا |
| هوية وتحقق (عام) | auth, reset-password, u/$id, verify/$ref, cv-builder, cv-builder.manage | verify/reset بلا description/og |
| رحلة المتعلم (محمي) | onboarding, dashboard, journey(+$stage), interview/$id(+scorecard), quick-interview, training-plan/$offerId, virtual-offers, contract/$id, workspace(+$id), welcome/$sessionId, my-progress, readiness, certificates, transcript | [كود]+[اختبار وحدة لقواعد التعلم والجاهزية] |
| محاكيات ERP (محمي) | erp, erp-sap(+fb60/fb70/me21n/migo/vendors/customers), erp-oracle, erp-dynamics, erp-netsuite, erp-odoo, erp-qb, erp-sage, erp-workday + فواتيرها | [اختبار] الترحيل الذري فقط |
| وحدات محاسبية (محمي) ~45 | budgets, treasury, payroll, tax, fixed-assets, inventory, loans, investments, ipsas-*, gfs-coa-browser, gov-entities, esg, bank-reconciliation, aging-reports, financial-reports, ratios, cash-flow-forecast, fraud-detection, pos, crm, sales, procurement, manufacturing ... | [غير مختبر] غالبيتها شاشات CRUD منفصلة |
| تعلم وتفاعل (محمي) | academy/$slug, office, office-skills, knowledge, knowledge-base, case-study, challenges, cohorts, mentors, events, marketplace, future-leaders/*, points-shop, achievements, nft-certificates, workforce/$role, assistant, ask-finance, voice-clone, voice-realtime, virtual-jobs | [غير مختبر] |
| إدارة (محمي) 25 | admin.users/permissions/page-visibility/integrations/ai-providers/ai-agents/ai-skills/ai-gateway-logs/ai-content/content-control/content/seo/growth/contact-submissions/branding/modules/... | انظر المخاطر |
| API عامة | webhooks/stripe, webhook, cron (3), hooks/daily-tasks, stats, client-telemetry, sitemap.xml | cron/hooks محمية بـ`x-cron-secret` [كود] |

**تكرار/عدم اكتمال واضح:** knowledge مقابل knowledge-base، assistant مقابل ask-finance، challenge (عام) مقابل challenges (محمي)، content مقابل content-control، academies مقابل academy/$slug، points-shop وachievements مخفية فعليًا لأن `POINTS_SYSTEM_ENABLED=false`، nft-certificates وvoice-clone وmarketplace ميزات هامشية بلا تدفق مرتبط، Paymob يرمي "implementation pending".

## 2. أهم المخاطر مرتبة بالأولوية

1. **(حرج–محتمل) تكوين الدفع غير صالح للإنتاج** [كود]: `verifyStripeSignature` تستخدم `require("node:crypto")` و`Buffer` — على بيئة Workers قد تفشل فتُرفض كل webhooks أو تنهار؛ مفاتيح الاختبار فقط؛ Paymob غير منفذ. النتيجة: الاشتراك المدفوع لا يمنح صلاحيات. [غير مختبر حيًا]
2. **(عالٍ) صفحات الإدارة الـ25 بلا حارس على مستوى الصفحة** [كود]: لا تفحص `am_i_admin` في الواجهة؛ الحماية تعتمد على دوال الخادم (12 ملفًا تستخدم تحقق الأدمن) وRLS. يجب التحقق أن كل دالة إدارية (وليس 12 فقط) تفرض الدور؛ أي دالة بدون ذلك = تسريب.
3. **(عالٍ) CI لا يشغّل اختبارات الوحدة** [كود]: qa-smoke يشغّل typecheck + smoke فقط؛ 57 اختبارًا لا تعمل تلقائيًا عند الدفع.
4. **(عالٍ) اتساع النطاق مقابل العمق**: ~45 وحدة ERP منفصلة لا تنتقل للأستاذ العام تلقائيًا (خلافًا لقاعدة "كل وحدة تتكامل مع الأستاذ")؛ تشتت المستخدم وصعوبة الصيانة.
5. **(متوسط) بوابة AI**: حد يومي لكل مستخدم موجود (`AI_DAILY_CALL_LIMIT`, `ai_usage_daily`) [كود] لكن `cost_credits: 0` ثابت → لا تتبع تكلفة فعلي؛ retry بلا jitter؛ لا ميزانية شهرية عامة.
6. **(متوسط) البريد غير مفعّل** (Resend/DNS معلّق): لا ترحيب ولا تذكير ولا إشعار نماذج التواصل → يضعف الاحتفاظ.
7. **(متوسط) SEO**: صفحات verify وreset وبعض صفحات الإدارة ذات head ناقص (مقبول للمحمي)؛ المحتوى 12 مقالة فقط؛ لا hreflang/مسارات لغة منفصلة (اللغة تُبدَّل في العميل فيرى Google نسخة واحدة).
8. **(متوسط) المراقبة والنسخ الاحتياطي**: telemetry عميل + audit_logs موجودة [كود]؛ لا تنبيهات أخطاء خادم، ولا خطة استعادة موثقة (النسخ يعتمد على السحابة المُدارة) [غير مختبر].
9. **(منخفض) الأداء**: تحميل 10 عائلات خطوط Google في كل صفحة؛ 186 مسارًا مع مكونات ERP ثقيلة [غير مقاس — لا Lighthouse].
10. **(منخفض) إمكانية الوصول/الجوال**: 5 فحوص جوال سابقة ناجحة؛ لا تدقيق a11y آلي (axe) [غير مختبر].

ما ثبت إيجابيًا: RLS own-only على الجداول المحاسبية والمحادثات، ترحيل قيود ذري بتحقق ملكية وتوازن، `correct_index` محمي خادمًا، ملكية المحادثة مختبرة عبر المتصفح، cron محمي بسر، ثنائية اللغة RTL/LTR في المسارات الأساسية [اختبار دخان].

## 3. توصيات MVP جاهزة للانتشار

1. **تقليص الواجهة**: رحلة واحدة ظاهرة (تقييم ← خطة ← محاكي ERP عام + P2P ← يوم عمل ← تقرير جاهزية/شهادة)، وإخفاء ~60 مسارًا ثانويًا عبر page-visibility (دون حذف).
2. **حارس أدمن موحد** في layout إداري + تدقيق كل دالة `admin*` لفرض `am_i_admin`.
3. **إصلاح الدفع**: استبدال `node:crypto` بـWeb Crypto، اختبار webhook حي، أو مؤقتًا إطلاق مجاني + "تواصل للمؤسسات".
4. **تشغيل `bunx vitest run` في CI** + اختبار e2e لرحلة التسجيل→التقييم.
5. **تفعيل البريد** (ترحيب، تذكير بعد 3 أيام، إشعار الشهادة).
6. **تتبع تكلفة AI** فعليًا وسقف شهري.
7. **SEO**: مسارات `/en/...` أو hreflang، 2 مقالة/أسبوع، صفحات أدوات مستقلة لكل حاسبة.
8. **أداء**: تقليص الخطوط إلى 2–3، قياس Lighthouse للجوال.

## 4. خطة 30/60/90 يومًا

- **0–30 (استقرار)**: البنود 1–4 و6 أعلاه؛ فحص أمني جديد؛ Lighthouse ≥ 85 جوال؛ إرسال sitemap لـSearch Console/Bing.
- **31–60 (اكتساب)**: البريد، 8 مقالات جديدة، بطاقات مشاركة تقرير الجاهزية والشهادة على LinkedIn، تفعيل الإحالات مع مكافأة غير نقطية، شراكتان جامعيتان.
- **61–90 (تحقيق دخل)**: دفع حي (Stripe ثم Paymob)، باقة جامعات/شركات، تقرير مجموعات للمؤسسات، تحدٍ شهري بجوائز.

## 5. مقاييس النجاح

| المقياس | 30 يومًا | 90 يومًا |
|---|---|---|
| زيارات عضوية/شهر | 500 | 3,000 |
| تحويل زيارة ← تسجيل | 5% | 8% |
| إكمال التقييم بعد التسجيل | 50% | 65% |
| وصول لأول قيد مرحّل | 30% | 45% |
| تقارير جاهزية/شهادات مُشاركة | 50 | 400 |
| احتفاظ أسبوعي (W4) | 15% | 25% |
| أخطاء JS لكل 1000 جلسة | <5 | <2 |
| تكلفة AI لكل مستخدم نشط | مقاسة | ضمن سقف محدد |

## 6. ما لم يُتحقق منه في هذا التدقيق
تشغيل حي لـ: AI، الدفع، البريد، JSearch، الميكروفون، الكتابة المتزامنة، أداء Lighthouse، a11y آلي، استعادة النسخ الاحتياطي، وكل دالة إدارية فرديًا. لم يُعدَّل أي كود ولم يُنشأ commit أو نشر.
