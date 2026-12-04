import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { useLang } from "@/i18n/LanguageProvider";
import { getJourneyProgress } from "@/lib/journey-progress.functions";

export function JourneyInterviewAction() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const fetchProgress = useServerFn(getJourneyProgress);
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["journey-progress"],
    queryFn: () => fetchProgress(),
    staleTime: 30_000,
  });

  if (isPending) {
    return <p role="status">{ar ? "جارٍ التحقق من المقابلة…" : "Checking for an interview…"}</p>;
  }
  if (isError) {
    return (
      <div role="alert" className="flex flex-wrap items-center gap-2">
        <span>{ar ? "تعذر التحقق من المقابلة." : "Could not check your interview."}</span>
        <Button size="sm" variant="outline" onClick={() => void refetch()}>
          {ar ? "إعادة المحاولة" : "Retry"}
        </Button>
      </div>
    );
  }
  if (data?.activeInterviewId) {
    return (
      <Button asChild size="sm">
        <Link to="/interview/$id" params={{ id: data.activeInterviewId }}>
          {ar ? "استأنف المقابلة" : "Resume interview"}
        </Link>
      </Button>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-muted-foreground">
        {ar ? "تقدّم لوظيفة افتراضية لبدء مقابلة." : "Apply for a virtual job to start an interview."}
      </span>
      <Button asChild size="sm">
        <Link to="/virtual-jobs">{ar ? "اختر وظيفة افتراضية" : "Choose a virtual job"}</Link>
      </Button>
    </div>
  );
}
