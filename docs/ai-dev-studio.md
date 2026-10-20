# BMK AI Development Studio — حالة MVP

المسار: `/admin/dev-studio` (أدمن فقط؛ تحقق خادم fail-closed عبر `am_i_admin`).

## المنفذ فعليًا
- طلب بالمحادثة → خطة + ملفات مقترحة + diff + اختبارات مقترحة + مخاطر عبر `ai-gateway.server` (حد يومي مشترك + 20 ثانية بين الطلبات لكل أدمن، حد 4000 حرف).
- مخرجات النموذج تُعامل كبيانات غير موثوقة: تحقق من البنية، حذف المسارات المحظورة (.env، supabase/، db/، migrations، integrations/supabase، الدفع/الأسعار، .github، الأسرار، path traversal) وإظهارها.
- رصد أنماط prompt injection وإظهار تحذير، وتعليمات للنموذج بالرفض.
- حالات: draft/proposed/testing/needs_approval/approved/deployed/failed بانتقالات مقيدة (لا اعتماد قبل الاختبار، لا نشر قبل الاعتماد).
- الجلسات وسجل التدقيق وسجل IFRS/IPSAS محفوظة **في متصفح الأدمن فقط** (لا جداول جديدة بموجب منع migrations). طلبات AI تُسجّل خادميًا في ai_gateway_logs.
- تبويب IFRS/IPSAS: روابط المصادر الرسمية + سجل يدوي (عنوان، رابط رسمي فقط، تاريخ النشر/النفاذ، حالة المراجعة). لا جلب تلقائي ولا نسخ نصوص.

## غير متصل (معطّل بوضوح في الواجهة)
| المكوّن | إعداد المالك المطلوب |
|---|---|
| قراءة المستودع | GitHub App/token بصلاحية قراءة لمستودع واحد، كسر خادمي |
| تطبيق التعديل | نفس التوكن بصلاحية فرع منفصل فقط، لا push إلى main |
| اختبارات معزولة | runner خارجي (مثل GitHub Actions على PR) يشغّل test:unit/tsgo/build/smoke ويعيد النتائج |
| النشر | خط نشر منفصل يتطلب موافقة أدمن صريحة بعد نجاح الاختبارات |
| التراجع | revert PR / إعادة نشر نسخة سابقة |
| تخزين دائم للجلسات/التدقيق | جداول جديدة بعد موافقة migration في بيئة معزولة |

## عقد المحوّلات المقترح
`readRepo(paths) → files`؛ `applyPatch(sessionId, files) → branch`؛ `runChecks(branch) → {checks[], passed}`؛ `requestDeploy(branch, approvedBy) → deployId`؛ `rollback(deployId)`. كل منها createServerFn بحارس أدمن، بلا shell مفتوح ولا وصول للإنتاج/القاعدة/الأسرار من النموذج.

ليست بديلًا كاملًا لـ Lovable حتى تُثبت دورة الكود والاختبار والنشر فعليًا.
