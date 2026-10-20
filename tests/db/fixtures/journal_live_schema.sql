-- Snapshot of the LIVE journal schema (read-only catalog queries, 2026-10-20):
-- columns, defaults, constraints, FKs, RLS policies, table grants (anon+authenticated
-- have full table grants; RLS is the boundary) and erp_post_journal_entry verbatim.
-- Referenced tables outside the journal (auth.users, virtual_companies, profit_centers,
-- workspace_sessions) are reduced to their primary keys. For disposable local Postgres only.
CREATE ROLE authenticated NOLOGIN; CREATE ROLE anon NOLOGIN; CREATE ROLE service_role NOLOGIN BYPASSRLS;
CREATE SCHEMA auth; CREATE SCHEMA bmk_internal;
CREATE TABLE auth.users (id uuid PRIMARY KEY);
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS
  $$ SELECT nullif(current_setting('request.jwt.sub', true), '')::uuid $$;
GRANT USAGE ON SCHEMA auth, bmk_internal, public TO authenticated, anon, service_role;
CREATE TYPE public.app_role AS ENUM ('admin','student','accountant','organization');
CREATE TYPE public.journal_status AS ENUM ('draft','posted');
CREATE TYPE public.account_type AS ENUM ('asset','liability','equity','revenue','expense');
CREATE TABLE public.user_roles (user_id uuid NOT NULL, role public.app_role NOT NULL);
CREATE FUNCTION bmk_internal.has_role(_u uuid, _r public.app_role) RETURNS boolean
  LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS
  $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=_u AND role=_r) $$;
CREATE TABLE public.virtual_companies (id uuid PRIMARY KEY);
CREATE TABLE public.profit_centers (id uuid PRIMARY KEY);
CREATE TABLE public.workspace_sessions (id uuid PRIMARY KEY);

CREATE TABLE public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), actor_id uuid, action text NOT NULL,
  entity text NOT NULL, entity_id text, metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.erp_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  code text NOT NULL, name_en text NOT NULL, name_ar text NOT NULL,
  type public.account_type NOT NULL, is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(), ifrs_reference text, ipsas_reference text,
  session_id uuid REFERENCES public.workspace_sessions(id) ON DELETE CASCADE,
  UNIQUE (user_id, code));
CREATE TABLE public.erp_journal_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  entry_no serial NOT NULL, entry_date date NOT NULL DEFAULT CURRENT_DATE,
  description text NOT NULL, status public.journal_status NOT NULL DEFAULT 'draft',
  total_amount numeric NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now(),
  posted_at timestamptz,
  company_id uuid REFERENCES public.virtual_companies(id) ON DELETE SET NULL,
  profit_center_id uuid REFERENCES public.profit_centers(id) ON DELETE SET NULL,
  currency_code text DEFAULT 'SAR', exchange_rate numeric DEFAULT 1,
  session_id uuid REFERENCES public.workspace_sessions(id) ON DELETE CASCADE);
CREATE TABLE public.erp_journal_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_id uuid NOT NULL REFERENCES public.erp_journal_entries(id) ON DELETE CASCADE,
  account_id uuid NOT NULL REFERENCES public.erp_accounts(id) ON DELETE RESTRICT,
  debit numeric NOT NULL DEFAULT 0, credit numeric NOT NULL DEFAULT 0,
  line_description text, position integer NOT NULL DEFAULT 0);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.audit_logs, public.erp_accounts,
  public.erp_journal_entries, public.erp_journal_lines TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT USAGE ON SEQUENCE public.erp_journal_entries_entry_no_seq TO anon, authenticated, service_role;
GRANT SELECT ON public.user_roles TO authenticated;

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.erp_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.erp_journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.erp_journal_lines ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins read audit" ON public.audit_logs FOR SELECT USING (bmk_internal.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "own accounts" ON public.erp_accounts FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own entries" ON public.erp_journal_entries FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own lines" ON public.erp_journal_lines FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.erp_journal_entries e WHERE e.id = erp_journal_lines.entry_id AND e.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.erp_journal_entries e WHERE e.id = erp_journal_lines.entry_id AND e.user_id = auth.uid()));

CREATE OR REPLACE FUNCTION public.erp_post_journal_entry(p_entry_date date, p_description text, p_lines jsonb)
 RETURNS TABLE(id uuid, entry_no integer)
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
DECLARE
  v_entry_id uuid;
  v_entry_no integer;
  v_line_count integer;
  v_owned_count integer;
  v_debit_cents bigint;
  v_credit_cents bigint;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF p_description IS NULL OR char_length(btrim(p_description)) < 2 OR char_length(p_description) > 2000 THEN
    RAISE EXCEPTION 'Invalid description';
  END IF;

  IF jsonb_typeof(p_lines) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'Lines must be an array';
  END IF;
  v_line_count := jsonb_array_length(p_lines);
  IF v_line_count < 2 OR v_line_count > 100 THEN
    RAISE EXCEPTION 'A journal entry needs between 2 and 100 lines';
  END IF;

  -- Every line: valid account uuid, exactly one positive side, at most 2 decimals, capped amounts
  IF EXISTS (
    SELECT 1 FROM jsonb_array_elements(p_lines) AS l
    WHERE (l->>'account_id') !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
       OR (l->>'debit')::numeric < 0 OR (l->>'credit')::numeric < 0
       OR (l->>'debit')::numeric > 1000000000000 OR (l->>'credit')::numeric > 1000000000000
       OR round((l->>'debit')::numeric * 100) <> (l->>'debit')::numeric * 100
       OR round((l->>'credit')::numeric * 100) <> (l->>'credit')::numeric * 100
       OR NOT (((l->>'debit')::numeric > 0 AND (l->>'credit')::numeric = 0)
            OR ((l->>'credit')::numeric > 0 AND (l->>'debit')::numeric = 0))
  ) THEN
    RAISE EXCEPTION 'Invalid journal line';
  END IF;

  -- All referenced accounts must belong to the caller
  SELECT count(*) INTO v_owned_count
  FROM public.erp_accounts a
  WHERE a.user_id = auth.uid()
    AND a.id IN (SELECT (l->>'account_id')::uuid FROM jsonb_array_elements(p_lines) AS l);
  IF v_owned_count <> (SELECT count(DISTINCT (l->>'account_id')::uuid) FROM jsonb_array_elements(p_lines) AS l) THEN
    RAISE EXCEPTION 'Account not found or not owned by you';
  END IF;

  -- Balanced in cents
  SELECT COALESCE(sum(round((l->>'debit')::numeric * 100)), 0),
         COALESCE(sum(round((l->>'credit')::numeric * 100)), 0)
    INTO v_debit_cents, v_credit_cents
  FROM jsonb_array_elements(p_lines) AS l;
  IF v_debit_cents <> v_credit_cents THEN
    RAISE EXCEPTION 'Unbalanced journal entry';
  END IF;

  INSERT INTO public.erp_journal_entries (user_id, entry_date, description, status, total_amount, posted_at)
  VALUES (auth.uid(), p_entry_date, btrim(p_description), 'posted', v_debit_cents / 100.0, now())
  RETURNING erp_journal_entries.id, erp_journal_entries.entry_no INTO v_entry_id, v_entry_no;

  INSERT INTO public.erp_journal_lines (entry_id, account_id, debit, credit, line_description, position)
  SELECT v_entry_id,
         (l->>'account_id')::uuid,
         (l->>'debit')::numeric,
         (l->>'credit')::numeric,
         left(l->>'line_description', 1000),
         ord - 1
  FROM jsonb_array_elements(p_lines) WITH ORDINALITY AS t(l, ord);

  RETURN QUERY SELECT v_entry_id, v_entry_no;
END;
$function$;
