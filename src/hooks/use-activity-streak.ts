import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { computeStreak, activeToday } from "@/lib/streak";

export const ACTIVITY_STREAK_KEY = ["activity-streak"] as const;

/**
 * Single source of truth for the learner's day streak: consecutive days with
 * any points earned. Shared (same query key) by the dashboard card and the
 * BMK Mentor so both always show the same number.
 */
export function useActivityStreak() {
  const q = useQuery({
    queryKey: ACTIVITY_STREAK_KEY,
    staleTime: 60_000,
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return { streak: 0, activeToday: false };
      const since = new Date(Date.now() - 120 * 864e5).toISOString();
      const { data } = await supabase
        .from("points_ledger")
        .select("created_at")
        .eq("user_id", u.user.id)
        .gte("created_at", since);
      const dates = (data ?? []).map((r: { created_at: string }) => r.created_at);
      return { streak: computeStreak(dates), activeToday: activeToday(dates) };
    },
  });
  return { streak: q.data?.streak ?? 0, activeToday: q.data?.activeToday ?? false, loading: q.isLoading };
}

export function useRefreshActivityStreak() {
  const qc = useQueryClient();
  return useCallback(() => qc.invalidateQueries({ queryKey: ACTIVITY_STREAK_KEY }), [qc]);
}
