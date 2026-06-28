# BMK E2E Tests

اختبارات Playwright (Python) للتحقق من تدفق المساعد الذكي وحفظ المحادثات.

## التشغيل محلياً

تأكد من أن خادم التطوير يعمل على `http://localhost:8080`، ثم:

```bash
export VITE_SUPABASE_URL=...
export VITE_SUPABASE_PUBLISHABLE_KEY=...
export SUPABASE_SERVICE_ROLE_KEY=...
export LOVABLE_API_KEY=...

pip install playwright
python -m playwright install chromium

python tests/e2e/test_assistant.py     # سيناريو "بدء مقابلة → إرسال → حفظ"
python tests/e2e/test_persistence.py   # 3 رسائل + فحص DB بعد كل رسالة
```

## التشغيل في CI

يعمل ضمن `.github/workflows/e2e.yml` على كل push/PR لفرع `main`.

### الأسرار المطلوبة (GitHub → Settings → Secrets and variables → Actions)

| الاسم | الوصف |
|------|------|
| `VITE_SUPABASE_URL` | رابط مشروع Supabase (نفس قيمة `.env` المحلي) |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | المفتاح العام `publishable` / `anon` |
| `SUPABASE_SERVICE_ROLE_KEY` | مفتاح `service_role` — سرّي |
| `LOVABLE_API_KEY` | مفتاح بوابة Lovable AI لاستدعاءات المحادثة |

### اختياري

| الاسم | الافتراضي |
|------|----------|
| `TEST_USER_EMAIL` | `playwright-test@bmk.local` |
| `TEST_USER_PASSWORD` | `PlaywrightTest!2026` |

يجب أن يكون مستخدم الاختبار موجوداً مسبقاً في Supabase Auth (تم إنشاؤه عبر Admin API). تُرفع لقطات الشاشة وسجلات الخادم كـ artifacts عند الانتهاء.
