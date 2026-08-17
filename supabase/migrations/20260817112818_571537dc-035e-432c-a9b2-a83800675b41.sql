
CREATE TABLE public.content_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_type text NOT NULL,
  slug text NOT NULL,
  title_ar text NOT NULL DEFAULT '',
  title_en text NOT NULL DEFAULT '',
  summary_ar text,
  summary_en text,
  body_ar text,
  body_en text,
  status text NOT NULL DEFAULT 'draft',
  is_visible boolean NOT NULL DEFAULT true,
  is_featured boolean NOT NULL DEFAULT false,
  show_in_nav boolean NOT NULL DEFAULT false,
  show_on_homepage boolean NOT NULL DEFAULT false,
  search_index boolean NOT NULL DEFAULT true,
  ar_enabled boolean NOT NULL DEFAULT true,
  en_enabled boolean NOT NULL DEFAULT true,
  publish_at timestamptz,
  unpublish_at timestamptz,
  display_order integer NOT NULL DEFAULT 0,
  route_path text,
  seo_title_ar text,
  seo_title_en text,
  seo_description_ar text,
  seo_description_en text,
  og_image_url text,
  standard_code text,
  source_url text,
  last_reviewed_at timestamptz,
  freshness_score integer NOT NULL DEFAULT 100,
  version integer NOT NULL DEFAULT 1,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (content_type, slug)
);
CREATE INDEX idx_content_items_type_status ON public.content_items(content_type, status);
CREATE INDEX idx_content_items_created_by ON public.content_items(created_by);
GRANT SELECT ON public.content_items TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.content_items TO authenticated;
GRANT ALL ON public.content_items TO service_role;
ALTER TABLE public.content_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "content_items public read published" ON public.content_items FOR SELECT
  USING (status = 'published' AND is_visible = true);
CREATE POLICY "content_items admin all" ON public.content_items FOR ALL TO authenticated
  USING (public.am_i_admin()) WITH CHECK (public.am_i_admin());
CREATE TRIGGER trg_content_items_updated BEFORE UPDATE ON public.content_items
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.content_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id uuid NOT NULL REFERENCES public.content_items(id) ON DELETE CASCADE,
  version integer NOT NULL,
  snapshot jsonb NOT NULL,
  note text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_content_versions_content ON public.content_versions(content_id);
GRANT SELECT, INSERT ON public.content_versions TO authenticated;
GRANT ALL ON public.content_versions TO service_role;
ALTER TABLE public.content_versions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "content_versions admin" ON public.content_versions FOR ALL TO authenticated
  USING (public.am_i_admin()) WITH CHECK (public.am_i_admin());

CREATE TABLE public.content_activity_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id uuid REFERENCES public.content_items(id) ON DELETE SET NULL,
  actor_id uuid,
  action text NOT NULL,
  old_status text,
  new_status text,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_content_activity_content ON public.content_activity_log(content_id);
CREATE INDEX idx_content_activity_created ON public.content_activity_log(created_at DESC);
GRANT SELECT ON public.content_activity_log TO authenticated;
GRANT ALL ON public.content_activity_log TO service_role;
ALTER TABLE public.content_activity_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "content_activity admin read" ON public.content_activity_log FOR SELECT TO authenticated
  USING (public.am_i_admin());

CREATE TABLE public.seo_keywords (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  keyword text NOT NULL,
  language text NOT NULL DEFAULT 'ar',
  intent text NOT NULL DEFAULT 'informational',
  difficulty integer,
  priority text NOT NULL DEFAULT 'medium',
  target_page text,
  status text NOT NULL DEFAULT 'idea',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (keyword, language)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.seo_keywords TO authenticated;
GRANT ALL ON public.seo_keywords TO service_role;
ALTER TABLE public.seo_keywords ENABLE ROW LEVEL SECURITY;
CREATE POLICY "seo_keywords admin" ON public.seo_keywords FOR ALL TO authenticated
  USING (public.am_i_admin()) WITH CHECK (public.am_i_admin());
CREATE TRIGGER trg_seo_keywords_updated BEFORE UPDATE ON public.seo_keywords
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.seo_findings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_path text NOT NULL,
  issue_key text NOT NULL,
  severity text NOT NULL DEFAULT 'medium',
  message_ar text NOT NULL DEFAULT '',
  message_en text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'open',
  detected_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (page_path, issue_key)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.seo_findings TO authenticated;
GRANT ALL ON public.seo_findings TO service_role;
ALTER TABLE public.seo_findings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "seo_findings admin" ON public.seo_findings FOR ALL TO authenticated
  USING (public.am_i_admin()) WITH CHECK (public.am_i_admin());

CREATE TABLE public.standards_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization text NOT NULL,
  url text NOT NULL UNIQUE,
  source_type text NOT NULL DEFAULT 'official',
  country text,
  framework text,
  language text NOT NULL DEFAULT 'en',
  priority integer NOT NULL DEFAULT 1,
  is_active boolean NOT NULL DEFAULT true,
  last_checked_at timestamptz,
  last_success_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.standards_sources TO authenticated;
GRANT ALL ON public.standards_sources TO service_role;
ALTER TABLE public.standards_sources ENABLE ROW LEVEL SECURITY;
CREATE POLICY "standards_sources admin" ON public.standards_sources FOR ALL TO authenticated
  USING (public.am_i_admin()) WITH CHECK (public.am_i_admin());
CREATE TRIGGER trg_standards_sources_updated BEFORE UPDATE ON public.standards_sources
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.standards_registry (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  standard_code text NOT NULL UNIQUE,
  framework text NOT NULL,
  name_ar text NOT NULL DEFAULT '',
  name_en text NOT NULL DEFAULT '',
  current_version text NOT NULL DEFAULT '1',
  published_date date,
  effective_date date,
  status text NOT NULL DEFAULT 'active',
  official_source_url text,
  summary_ar text,
  summary_en text,
  last_checked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.standards_registry TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.standards_registry TO authenticated;
GRANT ALL ON public.standards_registry TO service_role;
ALTER TABLE public.standards_registry ENABLE ROW LEVEL SECURITY;
CREATE POLICY "standards_registry public read active" ON public.standards_registry FOR SELECT
  USING (status = 'active');
CREATE POLICY "standards_registry admin" ON public.standards_registry FOR ALL TO authenticated
  USING (public.am_i_admin()) WITH CHECK (public.am_i_admin());
CREATE TRIGGER trg_standards_registry_updated BEFORE UPDATE ON public.standards_registry
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.standards_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  standard_id uuid NOT NULL REFERENCES public.standards_registry(id) ON DELETE CASCADE,
  version text NOT NULL,
  effective_date date,
  change_summary_ar text,
  change_summary_en text,
  source_url text,
  is_current boolean NOT NULL DEFAULT false,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_standards_versions_standard ON public.standards_versions(standard_id);
GRANT SELECT ON public.standards_versions TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.standards_versions TO authenticated;
GRANT ALL ON public.standards_versions TO service_role;
ALTER TABLE public.standards_versions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "standards_versions public read" ON public.standards_versions FOR SELECT USING (true);
CREATE POLICY "standards_versions admin" ON public.standards_versions FOR ALL TO authenticated
  USING (public.am_i_admin()) WITH CHECK (public.am_i_admin());

CREATE TABLE public.update_queue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id uuid REFERENCES public.content_items(id) ON DELETE CASCADE,
  standard_code text,
  target_ref text,
  reason_ar text NOT NULL DEFAULT '',
  reason_en text NOT NULL DEFAULT '',
  priority text NOT NULL DEFAULT 'medium',
  risk_level text NOT NULL DEFAULT 'material',
  source_url text,
  ai_draft text,
  confidence numeric,
  status text NOT NULL DEFAULT 'pending',
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_update_queue_status ON public.update_queue(status);
CREATE INDEX idx_update_queue_content ON public.update_queue(content_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.update_queue TO authenticated;
GRANT ALL ON public.update_queue TO service_role;
ALTER TABLE public.update_queue ENABLE ROW LEVEL SECURITY;
CREATE POLICY "update_queue admin" ON public.update_queue FOR ALL TO authenticated
  USING (public.am_i_admin()) WITH CHECK (public.am_i_admin());

CREATE TABLE public.automation_settings (
  id integer PRIMARY KEY DEFAULT 1,
  weekly_content_review boolean NOT NULL DEFAULT true,
  standards_monitoring boolean NOT NULL DEFAULT true,
  low_risk_auto_updates boolean NOT NULL DEFAULT false,
  auto_publish_standards boolean NOT NULL DEFAULT false,
  auto_translation boolean NOT NULL DEFAULT false,
  seo_improvements boolean NOT NULL DEFAULT true,
  weekly_report boolean NOT NULL DEFAULT true,
  notifications boolean NOT NULL DEFAULT true,
  is_paused boolean NOT NULL DEFAULT false,
  pause_reason text,
  lease_until timestamptz,
  last_run_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT automation_settings_singleton CHECK (id = 1)
);
GRANT SELECT, UPDATE ON public.automation_settings TO authenticated;
GRANT ALL ON public.automation_settings TO service_role;
ALTER TABLE public.automation_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "automation_settings admin" ON public.automation_settings FOR ALL TO authenticated
  USING (public.am_i_admin()) WITH CHECK (public.am_i_admin());
INSERT INTO public.automation_settings (id) VALUES (1) ON CONFLICT DO NOTHING;

CREATE TABLE public.automation_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_key text NOT NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  status text NOT NULL DEFAULT 'running',
  items_processed integer NOT NULL DEFAULT 0,
  report jsonb NOT NULL DEFAULT '{}'::jsonb,
  error text
);
CREATE INDEX idx_automation_runs_job ON public.automation_runs(job_key, started_at DESC);
GRANT SELECT ON public.automation_runs TO authenticated;
GRANT ALL ON public.automation_runs TO service_role;
ALTER TABLE public.automation_runs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "automation_runs admin read" ON public.automation_runs FOR SELECT TO authenticated
  USING (public.am_i_admin());

INSERT INTO public.standards_sources (organization, url, source_type, framework, language, priority) VALUES
  ('IFRS Foundation / IASB', 'https://www.ifrs.org/issued-standards/list-of-standards/', 'official', 'IFRS', 'en', 1),
  ('IPSASB (IFAC)', 'https://www.ipsasb.org/publications', 'official', 'IPSAS', 'en', 1),
  ('IAASB (IFAC)', 'https://www.iaasb.org/publications', 'official', 'ISA', 'en', 2)
ON CONFLICT (url) DO NOTHING;

INSERT INTO public.standards_registry (standard_code, framework, name_ar, name_en, current_version, official_source_url) VALUES
  ('IFRS 15', 'IFRS', 'الإيراد من العقود مع العملاء', 'Revenue from Contracts with Customers', '1', 'https://www.ifrs.org/issued-standards/list-of-standards/'),
  ('IFRS 16', 'IFRS', 'عقود الإيجار', 'Leases', '1', 'https://www.ifrs.org/issued-standards/list-of-standards/'),
  ('IFRS 9', 'IFRS', 'الأدوات المالية', 'Financial Instruments', '1', 'https://www.ifrs.org/issued-standards/list-of-standards/'),
  ('IAS 2', 'IFRS', 'المخزون', 'Inventories', '1', 'https://www.ifrs.org/issued-standards/list-of-standards/'),
  ('IAS 16', 'IFRS', 'الممتلكات والآلات والمعدات', 'Property, Plant and Equipment', '1', 'https://www.ifrs.org/issued-standards/list-of-standards/'),
  ('IPSAS 1', 'IPSAS', 'عرض البيانات المالية', 'Presentation of Financial Statements', '1', 'https://www.ipsasb.org/publications'),
  ('IPSAS 17', 'IPSAS', 'الممتلكات والآلات والمعدات', 'Property, Plant and Equipment', '1', 'https://www.ipsasb.org/publications')
ON CONFLICT (standard_code) DO NOTHING;

INSERT INTO public.seo_keywords (keyword, language, intent, priority, target_page, status) VALUES
  ('محاكاة العمل المحاسبي', 'ar', 'commercial', 'high', '/simulation', 'targeted'),
  ('تدريب محاسبة عملي', 'ar', 'commercial', 'high', '/academies', 'targeted'),
  ('تدريب SAP للمحاسبين', 'ar', 'commercial', 'high', '/academies', 'idea'),
  ('خبرة عملية للمحاسبين', 'ar', 'informational', 'medium', '/', 'idea'),
  ('accounting job simulation', 'en', 'commercial', 'high', '/simulation', 'targeted'),
  ('practical accounting experience', 'en', 'informational', 'medium', '/', 'idea'),
  ('SAP training for accountants', 'en', 'commercial', 'high', '/academies', 'idea')
ON CONFLICT (keyword, language) DO NOTHING;
