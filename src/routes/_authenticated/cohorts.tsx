import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { Calendar, Users } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/cohorts")({
  head: () => ({ meta: [{ title: "Live Cohorts — BMK" }] }),
  component: CohortsPage,
});

type Cohort = { id: string; title: string; description: string | null; starts_at: string; ends_at: string; capacity: number | null; curriculum_slug: string | null };

function CohortsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [cohorts, setCohorts] = useState<Cohort[]>([]);

  useEffect(() => {
    void (async () => {
      const { data } = await supabase.from("live_cohorts").select("*").order("starts_at");
      setCohorts((data ?? []) as Cohort[]);
    })();
  }, []);

  async function enroll(id: string) {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { error } = await supabase.from("cohort_enrollments").insert({ cohort_id: id, user_id: u.user.id });
    if (error) toast.error(error.message);
    else toast.success(ar ? "تم الانضمام إلى الفوج" : "Joined cohort");
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl text-cream flex items-center gap-2 mb-2">
        <Users className="h-6 w-6 text-gold" /> {ar ? "الأفواج التدريبية المباشرة" : "Live Cohorts"}
      </h1>
      <p className="text-cream/60 text-sm mb-6">{ar ? "دورات جماعية بمواعيد محددة + لوحة متصدرين أسبوعية." : "Scheduled group bootcamps with weekly leaderboards."}</p>

      {cohorts.length === 0 ? (
        <div className="text-cream/50 text-sm border border-cream/10 rounded-lg p-8 text-center">
          {ar ? "لا توجد أفواج مجدولة حالياً." : "No cohorts scheduled yet."}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {cohorts.map((c) => (
            <article key={c.id} className="border border-cream/10 rounded-lg p-4 bg-navy/30">
              <h3 className="text-cream font-semibold">{c.title}</h3>
              <p className="text-cream/60 text-xs mt-1">{c.description}</p>
              <div className="text-[11px] text-cream/50 mt-2 flex items-center gap-1">
                <Calendar className="h-3 w-3" /> {new Date(c.starts_at).toLocaleDateString()} → {new Date(c.ends_at).toLocaleDateString()}
              </div>
              <button onClick={() => enroll(c.id)} className="w-full mt-3 text-xs py-2 bg-gold text-navy rounded font-semibold">
                {ar ? "انضم" : "Enroll"}
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
