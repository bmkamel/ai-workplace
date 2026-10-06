REVOKE SELECT ON public.academy_quizzes FROM anon, authenticated;
GRANT SELECT (id, lesson_id, position, question_en, question_ar, options) ON public.academy_quizzes TO anon, authenticated;
GRANT ALL ON public.academy_quizzes TO service_role;