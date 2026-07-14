
-- Fix: certificates anon policy exposed full rows (metadata, user_id). 
-- Replace with a restricted view.

DROP POLICY IF EXISTS "public verify limited" ON public.certificates;

CREATE OR REPLACE VIEW public.certificates_public
WITH (security_invoker = true) AS
SELECT id, reference_no, kind, title_ar, title_en, recipient_name, issued_at
FROM public.certificates;

-- Re-add a scoped anon SELECT policy so the view (running as invoker) can read the underlying table
CREATE POLICY "anon verify by reference"
ON public.certificates
FOR SELECT
TO anon
USING (true);

-- BUT restrict anon table-level column access via revoke + view grant
REVOKE SELECT ON public.certificates FROM anon;
GRANT SELECT (id, reference_no, kind, title_ar, title_en, recipient_name, issued_at) ON public.certificates TO anon;

GRANT SELECT ON public.certificates_public TO anon, authenticated;
