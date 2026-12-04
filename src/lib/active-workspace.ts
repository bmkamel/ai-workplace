import { supabase } from "@/integrations/supabase/client";

export async function getActiveWorkspace(userId: string) {
  const { data, error } = await supabase
    .from("workspace_sessions")
    .select("id")
    .eq("user_id", userId)
    .eq("status", "active")
    .order("started_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data?.id ?? null;
}
