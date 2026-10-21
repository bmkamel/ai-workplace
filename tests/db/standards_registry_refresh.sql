\set ON_ERROR_STOP on
-- Throwaway-Postgres test for db/proposed/0015_standards_registry_refresh.sql.
-- Replicates the live table shape (from the original migration) without RLS,
-- seeds the seven pre-existing rows, applies the refresh, then asserts.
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
-- Pre-existing live rows (from the original seed migration).
INSERT INTO public.standards_registry (standard_code, framework, name_ar, name_en, current_version, official_source_url) VALUES
  ('IFRS 15', 'IFRS', 'الإيراد من العقود مع العملاء', 'Revenue from Contracts with Customers', '1', 'https://www.ifrs.org/issued-standards/list-of-standards/'),
  ('IFRS 16', 'IFRS', 'عقود الإيجار', 'Leases', '1', 'https://www.ifrs.org/issued-standards/list-of-standards/'),
  ('IFRS 9', 'IFRS', 'الأدوات المالية', 'Financial Instruments', '1', 'https://www.ifrs.org/issued-standards/list-of-standards/'),
  ('IAS 2', 'IFRS', 'المخزون', 'Inventories', '1', 'https://www.ifrs.org/issued-standards/list-of-standards/'),
  ('IAS 16', 'IFRS', 'الممتلكات والآلات والمعدات', 'Property, Plant and Equipment', '1', 'https://www.ifrs.org/issued-standards/list-of-standards/'),
  ('IPSAS 1', 'IPSAS', 'عرض البيانات المالية', 'Presentation of Financial Statements', '1', 'https://www.ipsasb.org/publications'),
  ('IPSAS 17', 'IPSAS', 'الممتلكات والآلات والمعدات', 'Property, Plant and Equipment', '1', 'https://www.ipsasb.org/publications');

\ir ../../db/proposed/0015_standards_registry_refresh.sql
-- Re-run to prove idempotency.
\ir ../../db/proposed/0015_standards_registry_refresh.sql

CREATE FUNCTION public.assert_true(label text, ok boolean) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
 IF ok IS DISTINCT FROM true THEN RAISE EXCEPTION 'FAIL: %', label; END IF;
 RAISE NOTICE 'PASS: %', label;
END $$;

-- 1. New IFRS standards present with correct dates and status.
SELECT public.assert_true('IFRS 18 exists, not yet effective, effective 2027-01-01',
  EXISTS (SELECT 1 FROM public.standards_registry
          WHERE standard_code='IFRS 18' AND status='not_yet_effective'
            AND effective_date='2027-01-01' AND framework='IFRS'));
SELECT public.assert_true('IFRS 19 exists, not yet effective, effective 2027-01-01',
  EXISTS (SELECT 1 FROM public.standards_registry
          WHERE standard_code='IFRS 19' AND status='not_yet_effective'
            AND effective_date='2027-01-01'));
SELECT public.assert_true('IFRS 17 active since 2023',
  EXISTS (SELECT 1 FROM public.standards_registry
          WHERE standard_code='IFRS 17' AND status='active' AND effective_date='2023-01-01'));
SELECT public.assert_true('IFRS S1/S2 (ISSB) present',
  (SELECT count(*) FROM public.standards_registry WHERE framework='ISSB') = 2);
SELECT public.assert_true('IFRS for SMEs 3rd edition present, effective 2027',
  EXISTS (SELECT 1 FROM public.standards_registry
          WHERE standard_code='IFRS-SMEs' AND status='not_yet_effective'
            AND effective_date='2027-01-01'));

-- 2. New IPSAS standards present with correct effective dates.
SELECT public.assert_true('IPSAS 45 PPE effective 2025-01-01',
  EXISTS (SELECT 1 FROM public.standards_registry
          WHERE standard_code='IPSAS 45' AND effective_date='2025-01-01' AND status='active'));
SELECT public.assert_true('IPSAS 46 Measurement effective 2025-01-01',
  EXISTS (SELECT 1 FROM public.standards_registry
          WHERE standard_code='IPSAS 46' AND effective_date='2025-01-01'));
SELECT public.assert_true('IPSAS 47 Revenue effective 2026-01-01',
  EXISTS (SELECT 1 FROM public.standards_registry
          WHERE standard_code='IPSAS 47' AND effective_date='2026-01-01' AND status='active'));
SELECT public.assert_true('IPSAS 48 Transfer Expenses effective 2026-01-01',
  EXISTS (SELECT 1 FROM public.standards_registry
          WHERE standard_code='IPSAS 48' AND effective_date='2026-01-01'));
SELECT public.assert_true('IPSAS 49 Retirement Benefit Plans effective 2026-01-01',
  EXISTS (SELECT 1 FROM public.standards_registry
          WHERE standard_code='IPSAS 49' AND effective_date='2026-01-01'));
SELECT public.assert_true('IPSAS 43 Leases effective 2025-01-01',
  EXISTS (SELECT 1 FROM public.standards_registry
          WHERE standard_code='IPSAS 43' AND effective_date='2025-01-01'));

-- 3. Superseded standards marked correctly (existing IPSAS 17 row updated, not duplicated).
SELECT public.assert_true('IPSAS 17 marked superseded',
  EXISTS (SELECT 1 FROM public.standards_registry
          WHERE standard_code='IPSAS 17' AND status='superseded'));
SELECT public.assert_true('IPSAS 13 marked superseded (replaced by IPSAS 43 from 2025)',
  EXISTS (SELECT 1 FROM public.standards_registry
          WHERE standard_code='IPSAS 13' AND status='superseded'));
SELECT public.assert_true('IPSAS 18 Segment Reporting still active (not withdrawn)',
  EXISTS (SELECT 1 FROM public.standards_registry
          WHERE standard_code='IPSAS 18' AND status='active'));
SELECT public.assert_true('IPSAS 23 marked superseded (replaced by IPSAS 47)',
  EXISTS (SELECT 1 FROM public.standards_registry
          WHERE standard_code='IPSAS 23' AND status='superseded'));
SELECT public.assert_true('IPSAS 9 marked superseded (replaced by IPSAS 47)',
  EXISTS (SELECT 1 FROM public.standards_registry
          WHERE standard_code='IPSAS 9' AND status='superseded'));
SELECT public.assert_true('IFRS 4 marked superseded (replaced by IFRS 17)',
  EXISTS (SELECT 1 FROM public.standards_registry
          WHERE standard_code='IFRS 4' AND status='superseded'));
SELECT public.assert_true('IPSASB SRS 1 approved Dec 2025, effective 2028-01-01, not yet effective',
  EXISTS (SELECT 1 FROM public.standards_registry
          WHERE standard_code='IPSASB-SRS1' AND status='not_yet_effective'
            AND effective_date='2028-01-01' AND published_date='2025-12-01'));
SELECT public.assert_true('IPSAS 49 published 2023-11-07',
  EXISTS (SELECT 1 FROM public.standards_registry
          WHERE standard_code='IPSAS 49' AND published_date='2023-11-07'));

-- 4. Idempotency: no duplicate codes, pre-existing rows upgraded not duplicated.
SELECT public.assert_true('no duplicate standard_code values',
  (SELECT count(*) FROM (SELECT standard_code FROM public.standards_registry
    GROUP BY standard_code HAVING count(*) > 1) d) = 0);
SELECT public.assert_true('pre-existing IFRS 15 row upgraded to 2014 version',
  EXISTS (SELECT 1 FROM public.standards_registry
          WHERE standard_code='IFRS 15' AND current_version='2014'
            AND last_checked_at IS NOT NULL));

-- 5. Coverage counts: full IFRS 1-19 range, IAS set, IPSAS set.
SELECT public.assert_true('all IFRS 1-19 codes present',
  (SELECT count(*) FROM public.standards_registry
    WHERE standard_code ~ '^IFRS [0-9]+$') = 19);
SELECT public.assert_true('IAS standards present (24 expected)',
  (SELECT count(*) FROM public.standards_registry
    WHERE standard_code ~ '^IAS [0-9]+$') = 24);
SELECT public.assert_true('IPSAS numbered standards present (49 expected: 40 in force + 9 superseded)',
  (SELECT count(*) FROM public.standards_registry
    WHERE standard_code ~ '^IPSAS [0-9]+$') = 49);
SELECT public.assert_true('every row has an official source URL',
  NOT EXISTS (SELECT 1 FROM public.standards_registry WHERE official_source_url IS NULL));
SELECT public.assert_true('every row has Arabic and English names',
  NOT EXISTS (SELECT 1 FROM public.standards_registry WHERE name_ar='' OR name_en=''));
