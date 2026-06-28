# BMK Phase 2 — Enterprise Career Simulation Foundation

نطاق ضخم (9 محركات + هندسة كاملة). سأنفذ على 4 دفعات تراكمية بدون تكسير ما هو قائم.

## ما هو موجود فعلاً (سأبني فوقه لا أعيد إنشائه)

- `virtual_companies` → سيتحول إلى Company Engine كامل
- `interviews` / `interview_messages` / `virtual_offers` → نواة Interview + Recruitment
- `workspace_sessions` / `work_tasks` / `manager_messages` / `internal_emails` → نواة Digital Office + AI Manager
- `points_ledger` / `certificates` → نواة Achievement + Competency
- `ai_agents` / `ai_skills` (110 مهارة) / `ai_skill_usage` → AI Gateway موجود
- `bmk_modules` / `audit_logs` → Admin Center + Audit Logging

## الدفعات

### الدفعة 1 — Company Engine + Career Engine (أساس كل شيء)

**جداول جديدة**:
- `companies` (توسعة virtual_companies): country, framework (IFRS/IPSAS/GAAP), fiscal_year_start, working_days, working_hours, currency, branding (logo, colors, slogan), policies (jsonb)
- `departments` (company_id, name, parent_id, manager_id)
- `cost_centers` (company_id, code, name, budget)
- `business_units` (company_id, name)
- `public_holidays` (company_id, date, name)
- `job_grades` (company_id, level, title, min_salary, max_salary)
- `competencies` (code, name, category: technical/erp/accounting/communication/behavior)
- `job_competency_requirements` (job_id, competency_id, required_level 1-5)
- `user_career_history` (user_id, company_id, job_id, grade_id, start_date, end_date, performance_score)
- `user_competency_scores` (user_id, competency_id, current_level, evidence_count, last_updated)

**صفحات إدارية**:
- `/admin/companies` — CRUD كامل + branding + policies
- `/admin/departments`, `/admin/cost-centers`, `/admin/job-grades`
- `/admin/competencies` + ربط بالوظائف
- `/career/progression` — مسار المستخدم + المستوى الحالي

### الدفعة 2 — Recruitment + Interview Engines

**جداول جديدة**:
- `job_vacancies` (company_id, job_id, status, requirements, posted_at, closes_at)
- `job_applications` (vacancy_id, user_id, resume_url, status, ai_score, ai_analysis jsonb)
- `interview_scorecards` (interview_id, behavioral, technical, accounting, erp, ifrs, ipsas, language, communication — كل قسم 0-100, strengths text[], weaknesses text[], recommended_path jsonb)
- `offer_letters` (application_id, salary, start_date, signed_at, contract_url)

**سيرفر** (`src/lib/recruitment.functions.ts`):
- `analyzeResume` — Lovable AI Gateway (gemini-3-flash) → استخراج المهارات + درجة الجاهزية
- `generateInterviewQuestions` — مزيج behavioral + technical حسب الوظيفة
- `scoreInterview` — توليد scorecard من messages + توصية مسار تعلم
- `issueOffer` — توليد عرض رسمي مع رقم تحقق

**صفحات**:
- `/jobs` (تعديل virtual-jobs لتقديم application)
- `/applications` — لوحة المتقدم
- `/admin/vacancies` — إدارة الشواغر
- `/interview/$id/scorecard` — نتيجة المقابلة

### الدفعة 3 — Digital Office + AI Manager (توسعة workspace)

**جداول جديدة**:
- `office_calendar_events` (user_id, company_id, title, start, end, type: meeting/deadline/holiday)
- `company_documents` (company_id, name, url, category, access_role)
- `daily_schedules` (user_id, date, items jsonb)
- `weekly_meetings` (user_id, manager_id, date, agenda, ai_summary, action_items)
- `performance_reviews` (user_id, period, score, manager_feedback, ai_assessment, promotion_recommended)

**سيرفر** (`src/lib/office.functions.ts` + توسعة `workspace.functions.ts`):
- `runWeeklyMeeting` — AI Manager يلخص الأسبوع + ملاحظات
- `evaluatePerformance` — يقرأ work_tasks + competency_scores + يوصي بترقية
- `assignDailyTasks` — AI يولّد جدول يومي حسب الدور

**صفحات**:
- `/office` — Desktop شامل: Inbox, Calendar, Tasks, Documents, Manager Chat, HR Chat
- `/office/calendar`, `/office/documents`, `/office/reviews`

### الدفعة 4 — Competency + Achievement + AI Gateway abstraction + RBAC/Audit

**جداول جديدة**:
- `user_actions_log` (user_id, action_type, entity, points, competency_codes, metadata) — أحداث ذرّية لكل فعل
- `achievements` (user_id, type, evidence_url, count, last_at) — Journal Entries, POs, Invoices, Reconciliations…
- `permissions` + `role_permissions` (RBAC granular فوق app_role القائم)
- `ai_gateway_logs` (request_id, agent_id, model, provider, latency, tokens, cost)

**سيرفر** (`src/lib/competency.functions.ts`):
- `recordAction` — يُستدعى من ERP/Sales/Procurement/Workspace → يحدّث competency_scores + achievements
- `computeCompetencyLevel` — خوارزمية: evidence_count + accuracy + speed → level 1-5

**AI Gateway Abstraction** (`src/lib/ai-gateway.server.ts`):
- يقرأ من `ai_agents` (provider, model, system_prompt)
- يدعم: OpenAI, Anthropic, Gemini, Groq, OpenRouter, DeepSeek, Ollama عبر openai-compatible URLs
- يسجّل كل استدعاء في `ai_gateway_logs`

**صفحات**:
- `/competency` — لوحة شخصية: 8 مهارات + رسم raدار
- `/achievements` — كل إنجاز موثّق
- `/admin/permissions` — مصفوفة الصلاحيات
- `/admin/ai-gateway-logs` — مراقبة الاستهلاك

## القواعد المعمارية المطبّقة

- **Clean Architecture**: UI (routes) → Services (`src/lib/*.functions.ts`) → Data (Supabase)
- **Repository Pattern**: كل engine له ملف functions موحّد
- **RLS كل جدول**: user يرى بياناته، admin يرى الكل
- **Audit Logging**: كل create/update/delete يُحقن في `audit_logs` عبر triggers
- **Event-driven**: triggers على erp_journal_entries/sales_invoices تستدعي recordAction
- **No hardcoded data**: كل قائمة (industries, countries, frameworks…) من جدول
- **AI Gateway only**: لا استدعاء مباشر — كله عبر `ai-gateway.server.ts`

## ما لن أفعله في هذه المرحلة

- Voice interviews (يحتاج Realtime API + WebRTC — اقتراح: مرحلة لاحقة)
- Offline-first كامل (يحتاج Service Worker + IndexedDB sync — اقتراح: مرحلة لاحقة)
- إعادة تصميم UI (محظور بنص الطلب)
- Contract PDF generation متقدم (سيكون HTML قابل للطباعة كما هو حال الشهادات)

## الترتيب التنفيذي

سأنفّذ الدفعة 1 فوراً بعد موافقتك، ثم 2، ثم 3، ثم 4 — كل دفعة برسالة واحدة (migration + ملفات + ربط في dashboard). كل دفعة قابلة للاستخدام مستقلة.

**هل أبدأ بالدفعة 1 الآن، أم تريد تعديلاً على الخطة؟**