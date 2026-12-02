DROP FUNCTION IF EXISTS public.erp_convert_amount(numeric, text, text, date, uuid);
ALTER TABLE public.erp_journal_entries DROP COLUMN IF EXISTS currency;
DROP TABLE IF EXISTS public.erp_exchange_rates;
