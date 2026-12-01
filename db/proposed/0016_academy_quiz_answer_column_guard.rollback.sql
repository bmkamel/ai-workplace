-- Restores the pre-0016 grants (full table privileges for anon/authenticated; RLS policy unchanged).
GRANT ALL PRIVILEGES ON TABLE public.academy_quizzes TO anon, authenticated;
