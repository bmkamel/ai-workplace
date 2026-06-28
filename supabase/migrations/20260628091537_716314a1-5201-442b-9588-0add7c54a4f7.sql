
-- ============ workspace_sessions ============
CREATE TABLE public.workspace_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  virtual_company_id uuid REFERENCES public.virtual_companies(id) ON DELETE SET NULL,
  job_title text NOT NULL,
  job_level_id uuid REFERENCES public.job_levels(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'active', -- active, paused, completed
  started_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz,
  total_hours numeric DEFAULT 0,
  tasks_completed int DEFAULT 0,
  performance_score numeric,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.workspace_sessions TO authenticated;
GRANT ALL ON public.workspace_sessions TO service_role;
ALTER TABLE public.workspace_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users own sessions" ON public.workspace_sessions FOR ALL
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "admins view all sessions" ON public.workspace_sessions FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER trg_ws_sessions_updated BEFORE UPDATE ON public.workspace_sessions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ internal_emails ============
CREATE TABLE public.internal_emails (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.workspace_sessions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  direction text NOT NULL, -- inbound (to user) | outbound (from user)
  from_name text NOT NULL,
  from_role text, -- Manager, HR, Colleague, System
  to_name text NOT NULL,
  subject text NOT NULL,
  body text NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  related_task_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.internal_emails TO authenticated;
GRANT ALL ON public.internal_emails TO service_role;
ALTER TABLE public.internal_emails ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users own emails" ON public.internal_emails FOR ALL
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "admins view all emails" ON public.internal_emails FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));
CREATE INDEX idx_emails_session ON public.internal_emails(session_id, created_at DESC);

-- ============ work_tasks ============
CREATE TABLE public.work_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.workspace_sessions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  category text, -- journal, reconciliation, report, analysis, communication
  difficulty text DEFAULT 'medium', -- easy, medium, hard
  status text NOT NULL DEFAULT 'pending', -- pending, in_progress, submitted, reviewed
  submission text,
  ai_feedback text,
  score numeric,
  points_awarded int DEFAULT 0,
  due_at timestamptz,
  submitted_at timestamptz,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.work_tasks TO authenticated;
GRANT ALL ON public.work_tasks TO service_role;
ALTER TABLE public.work_tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users own tasks" ON public.work_tasks FOR ALL
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "admins view all tasks" ON public.work_tasks FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER trg_tasks_updated BEFORE UPDATE ON public.work_tasks
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE INDEX idx_tasks_session ON public.work_tasks(session_id, created_at DESC);

-- ============ manager_messages ============
CREATE TABLE public.manager_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.workspace_sessions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL, -- user | manager | system
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.manager_messages TO authenticated;
GRANT ALL ON public.manager_messages TO service_role;
ALTER TABLE public.manager_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users own manager chat" ON public.manager_messages FOR ALL
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "admins view all manager chat" ON public.manager_messages FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));
CREATE INDEX idx_mgr_msgs_session ON public.manager_messages(session_id, created_at);
