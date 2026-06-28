import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { acceptOffer } from "@/lib/recruitment.functions";
import { ClipboardList, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/applications")({
  head: () => ({ meta: [{ title: "طلباتي — BMK" }] }),
  component: ApplicationsPage,
});

type App = { id: string; status: string; ai_score: number | null; ai_analysis: { matched_skills?: string[]; missing_skills?: string[]; summary?: string; recommended_learning_path?: string[] } | null; created_at: string; job_vacancies: { title_en: string; title_ar: string; virtual_companies: { name_en: string; name_ar: string } | null } | null };
type Offer = { id: string; reference_no: string; salary: number; currency: string; start_date: string; status: string };

function ApplicationsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [apps, setApps] = useState<App[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const accept = useServerFn(acceptOffer);

  async function load() {
    const { data } = await supabase
      .from("job_applications")
      .select("id, status, ai_score, ai_analysis, created_at, job_vacancies(title_en, title_ar, virtual_companies(name_en, name_ar))")
      .order("created_at", { ascending: false });
    setApps((data ?? []) as unknown as App[]);
    const { data: o } = await supabase.from("offer_letters").select("*").order("created_at", { ascending: false });
    setOffers((o ?? []) as Offer[]);
  }
  useEffect(() => { load(); }, []);

  async function doAccept(offer_id: string) {
    try {
      await accept({ data: { offer_id } });
      toast.success(ar ? "تم قبول العرض" : "Offer accepted");
      load();
    } catch (e) { toast.error((e as Error).message); }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <ClipboardList className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "طلباتي والعروض" : "My Applications & Offers"}</h1>
        <Link to="/vacancies" className="ms-auto text-sm text-gold hover:underline">{ar ? "تصفح الشواغر" : "Browse Vacancies"} →</Link>
      </div>

      {offers.length > 0 && (
        <div className="mb-8">
          <h2 className="font-display text-lg text-gold mb-3">{ar ? "العروض" : "Offers"}</h2>
          <div className="space-y-2">
            {offers.map((o) => (
              <div key={o.id} className="rounded-xl border border-gold/40 bg-gold/5 p-4 flex justify-between items-center">
                <div>
                  <div className="font-mono text-gold">{o.reference_no}</div>
                  <div className="text-cream">{Number(o.salary).toLocaleString()} {o.currency} • {ar ? "تاريخ المباشرة" : "Start"}: {o.start_date}</div>
                </div>
                {o.status === "pending" ? (
                  <button onClick={() => doAccept(o.id)} className="inline-flex items-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep"><CheckCircle2 className="h-4 w-4" /> {ar ? "قبول" : "Accept"}</button>
                ) : (
                  <span className="rounded bg-emerald-500/20 text-emerald-300 px-3 py-1 text-xs">{o.status}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <h2 className="font-display text-lg text-gold mb-3">{ar ? "الطلبات" : "Applications"}</h2>
      <div className="space-y-2">
        {apps.map((a) => (
          <div key={a.id} className="rounded-xl border border-border/40 bg-card/40 p-4">
            <div className="flex justify-between items-start">
              <div>
                <div className="text-cream font-semibold">{ar ? a.job_vacancies?.title_ar : a.job_vacancies?.title_en}</div>
                <div className="text-xs text-cream/60">{ar ? a.job_vacancies?.virtual_companies?.name_ar : a.job_vacancies?.virtual_companies?.name_en}</div>
              </div>
              <div className="text-end">
                <span className="rounded bg-card/60 px-2 py-0.5 text-xs text-cream/80">{a.status}</span>
                {a.ai_score !== null && <div className="font-display text-gold mt-1">{a.ai_score}/100</div>}
              </div>
            </div>
            {a.ai_analysis?.summary && <p className="text-sm text-cream/70 mt-2">{a.ai_analysis.summary}</p>}
            {a.ai_analysis?.matched_skills && a.ai_analysis.matched_skills.length > 0 && (
              <div className="mt-2 flex gap-1 flex-wrap">
                {a.ai_analysis.matched_skills.map((s, i) => <span key={i} className="rounded bg-emerald-500/10 text-emerald-300 px-2 py-0.5 text-xs">✓ {s}</span>)}
              </div>
            )}
            {a.ai_analysis?.missing_skills && a.ai_analysis.missing_skills.length > 0 && (
              <div className="mt-1 flex gap-1 flex-wrap">
                {a.ai_analysis.missing_skills.map((s, i) => <span key={i} className="rounded bg-amber-500/10 text-amber-300 px-2 py-0.5 text-xs">⚠ {s}</span>)}
              </div>
            )}
          </div>
        ))}
        {apps.length === 0 && <p className="text-cream/50 text-sm">{ar ? "لا توجد طلبات بعد" : "No applications yet"}</p>}
      </div>
    </div>
  );
}
