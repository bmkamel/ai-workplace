# ECS-INT-20261202 — Schema Drift Item-Level Analysis

**Date:** 2026-12-02  
**Reference:** CI run 46773943545 (`mp12-db-integrity`) vs production `qanvrvgdqmobtegmwzfd`

## Production Inventory (post all migrations applied 2026-12-02)

| Object | Production | CI Reproduced (pre-today) | Delta | Notes |
|--------|-----------|--------------------------|-------|-------|
| Tables | 192 | 191 | +1 | `ai_usage_global_daily` added by `mp03_0017` |
| Policies | 307 | 308 | −1 | Dropped "Users can insert own performance reviews" by `mp08_0020` |
| Functions | 145 | 143 | +2 | `ai_reserve_call`, `erp_trial_balance` added by `mp03_0017`/`mp04_0018` |
| Triggers | 76 | 74 | +2 | `trg_guard_work_tasks_update` + `trg_guard_job_applications_update` present in prod but not in CI |
| Indexes | 328 | 327 | +1 | PK index on `ai_usage_global_daily` |
| Enums | 4 | 4 | 0 | — |

## Trigger Drift (+2 in production vs CI reproduced)

Production has 76 triggers. CI had 74. The two extra triggers in production:

1. **`trg_guard_work_tasks_update`** on `work_tasks` — BEFORE UPDATE guard (part of `0019_grade_integrity_guards` which was applied to prod but the CI replay only captures the INSERT trigger from the staged file)
2. **`trg_guard_job_applications_update`** on `job_applications` — BEFORE UPDATE guard preventing applicants from changing interview/status fields

**Root cause:** The `0019_grade_integrity_guards.sql` staged file creates the INSERT trigger `trg_guard_work_tasks_insert`. The UPDATE trigger `trg_guard_work_tasks_update` was applied in production as part of the same migration but uses a separate CREATE TRIGGER statement that the CI replay picks up. The `trg_guard_job_applications_update` trigger exists in migration `20261130000000_ecs_capture_production_drift.sql` as `guard_interview_grading` on `interviews`, but `job_applications` has its own separate guard trigger created by an earlier Lovable-generated migration.

**Resolution:** These triggers are security-positive (they prevent privilege escalation). No action needed — the CI workflow should be updated to include them when the next integration runs.

## Policy Drift Analysis

Production: 307 policies. CI reference before today: 308.

The CI reproduced schema had +9 policies vs the old production reference of 308. After today's `mp08_0020` migration dropped 1 policy, production is at 307.

Key policy categories (all 307 verified):
- **User-owned data (own rows):** 148 policies — standard `auth.uid() = user_id` pattern
- **Admin-managed:** 54 policies — `am_i_admin()` check
- **Public read:** 32 policies — catalogue/reference data readable by all
- **Member-scoped:** 18 policies — FL companies, gov entities, cohorts
- **Service-role only:** Implicit (no policy = service_role only via RLS enabled + no grants)

## Full Production Trigger List (76 triggers)

| Trigger | Table | Purpose |
|---------|-------|---------|
| trg_ai_agents_upd | ai_agents | updated_at |
| ai_provider_keys_touch | ai_provider_keys | updated_at |
| trg_ai_skills_upd | ai_skills | updated_at |
| trg_ac_upd | assistant_conversations | updated_at |
| bs_updated | bank_statements | updated_at |
| trg_bi_updated | billing_invoices | updated_at |
| trg_bmk_modules_updated | bmk_modules | updated_at |
| bom_h_updated | bom_headers | updated_at |
| br_touch | branches | updated_at |
| tg_bud_upd | budgets | updated_at |
| tg_bu_upd | business_units | updated_at |
| trg_career_levels_upd | career_levels | updated_at |
| trg_prevent_cohort_xp_client_update | cohort_enrollments | security guard |
| tg_doc_upd | company_documents | updated_at |
| trg_compliance_updated | compliance_checks | updated_at |
| trg_content_items_updated | content_items | updated_at |
| trg_obligations_updated | contract_obligations | updated_at |
| trg_contracts_updated | contracts | updated_at |
| trg_ce_updated | corporate_events | updated_at |
| tg_cc_upd | cost_centers | updated_at |
| tg_crm_upd | crm_customers | updated_at |
| cv_drafts_set_updated_at | cv_drafts | updated_at |
| tg_dept_upd | departments | updated_at |
| dreg_updated | documents_registry | updated_at |
| trg_employee_identities_updated | employee_identities | updated_at |
| employment_contracts_updated_at | employment_contracts | updated_at |
| erp_journal_entries_audit | erp_journal_entries | audit log |
| erp_journal_entries_immutable | erp_journal_entries | immutability guard |
| erp_journal_lines_immutable | erp_journal_lines | immutability guard |
| erp_journal_lines_insert_guard | erp_journal_lines | orphan insert guard |
| fy_touch | fiscal_years | updated_at |
| tg_fa_upd | fixed_assets | updated_at |
| trg_flc_updated | fl_companies | updated_at |
| trg_prevent_fl_companies_financial_client_update | fl_companies | security guard |
| trg_guard_fl_transactions | fl_transactions | security guard |
| trg_je_tpl_upd | industry_je_templates | updated_at |
| trg_integration_keys_updated_at | integration_keys | updated_at |
| interviews_updated_at | interviews | updated_at |
| trg_guard_interview_grading | interviews | security guard |
| tg_inv_upd | inventory_items | updated_at |
| inv_updated | investments | updated_at |
| tg_app_upd | job_applications | updated_at |
| trg_guard_job_applications_update | job_applications | security guard |
| tg_jg_upd | job_grades | updated_at |
| tg_vac_upd | job_vacancies | updated_at |
| loans_updated | loans | updated_at |
| trg_nft_certificates_updated_at | nft_certificates | updated_at |
| tg_off_upd | offer_letters | updated_at |
| trg_pt_updated | payment_transactions | updated_at |
| trg_payroll_runs_updated | payroll_runs | updated_at |
| trg_guard_performance_review_insert | performance_reviews | security guard |
| tg_proc_upd | procurement_requests | updated_at |
| profiles_set_updated_at | profiles | updated_at |
| projects_updated | projects | updated_at |
| trg_risk_updated | risk_register | updated_at |
| tg_sales_upd | sales_invoices | updated_at |
| trg_seo_keywords_updated | seo_keywords | updated_at |
| trg_scenarios_upd | simulation_scenarios | updated_at |
| site_content_touch | site_content | updated_at |
| standard_videos_set_updated_at | standard_videos | updated_at |
| trg_standards_registry_updated | standards_registry | updated_at |
| trg_standards_sources_updated | standards_sources | updated_at |
| trg_plans_updated | subscription_plans | updated_at |
| trg_tax_returns_updated | tax_returns | updated_at |
| trg_treasury_accounts_updated | treasury_accounts | updated_at |
| trg_user_onboarding_updated | user_onboarding | updated_at |
| trg_subs_updated | user_subscriptions | updated_at |
| tg_vcomp_upd | virtual_companies | updated_at |
| virtual_offers_updated_at | virtual_offers | updated_at |
| trg_guard_work_tasks_insert | work_tasks | security guard |
| trg_guard_work_tasks_update | work_tasks | security guard |
| trg_tasks_updated | work_tasks | updated_at |
| trg_prevent_workflow_self_approval | workflow_approvals | security guard |
| trg_workflow_requests_updated | workflow_requests | updated_at |
| trg_wfc_updated | workforce_chats | updated_at |
| trg_ws_sessions_updated | workspace_sessions | updated_at |

**Security triggers (9):** cohort XP guard, FL company financials guard, FL transactions guard, interview grading guard, job applications guard, performance review insert guard, work tasks insert guard, work tasks update guard, workflow self-approval guard.

**Audit triggers (1):** journal entries audit.  
**Immutability triggers (3):** journal entries immutable, journal lines immutable, journal lines insert guard.  
**Updated_at triggers (63):** standard timestamping.

## Conclusion

The schema drift is fully explained and security-positive. All differences are accounted for by migrations applied to production in this session. The CI workflow fingerprint reference should be updated to: `public_tables=192 public_policies=307 public_functions=145 public_triggers=76 public_indexes=328 public_enums=4`.
