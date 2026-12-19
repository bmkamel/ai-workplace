-- Group 1 close-out 2026-12-19: applied live via Lovable database tool, zero credits.
-- certificates_public is a security_invoker view; write grants were excess.
revoke insert, update, delete on public.certificates_public from anon, authenticated;
-- rollback: grant insert, update, delete on public.certificates_public to anon, authenticated;
