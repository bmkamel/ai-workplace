import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "@/hooks/use-auth";
import { getJourneyProgress } from "@/lib/journey-progress.functions";

export function useJourneyProgress() {
  const { user } = useAuth();
  const fetchProgress = useServerFn(getJourneyProgress);
  return useQuery({
    queryKey: ["journey-progress", user?.id],
    queryFn: () => fetchProgress(),
    enabled: Boolean(user?.id),
    staleTime: 30_000,
  });
}
