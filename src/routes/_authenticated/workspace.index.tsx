import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Briefcase, Loader2, Play, ArrowLeft, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { startWorkspaceSession } from "@/lib/workspace.functions";
import { toast } from "sonner";
import { SimulationPulse } from "@/components/SimulationPulse";

export const Route = createFileRoute("/_authenticated/workspace/")({
  head: () => ({ meta: [{ title: "بيئة العمل الافتراضية — BMK" }] }),
  component: WorkspaceIndex,
});

type Session = {
  id: string;
  job_title: string;
  status: string;
  started_at: string;
  tasks_completed: number;
  performance_score: number | null;
  virtual_companies: { name_ar: string; name_en: string } | null;
};

function WorkspaceIndex() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const callStart = useServerFn(startWorkspaceSession);
  const Arrow = ar ? ArrowLeft : ArrowRight;

  const t = ar
    ? { title: "بيئة العمل الافتراضية", subtitle: "ادخل إلى مكتبك الافتراضي، تعامل مع البريد الداخلي، نفّذ المهام، وتواصل مع مديرك.", none: "لا يوجد لديك جلسة عمل بعد. اقبل عرض عمل افتراضي للبدء.", offers: "عروض العمل", enter: "ادخل المكتب", company: "الشركة", role: "المنصب", tasks: "المهام", perf: "الأداء", started: "بدأت", autoStart: "بدء تلقائي من العروض المقبولة" }
    : { title: "Virtual Workspace", subtitle: "Enter your virtual office, handle internal email, complete tasks, and chat with your manager.", none: "You have no workspace session yet. Accept a virtual offer to start.", offers: "Virtual offers", enter: "Enter office", company: "Company", role: "Role", tasks: "Tasks", perf: "Performance", started: "Started", autoStart: "Auto-start from accepted offers" };

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from("workspace_sessions")
      .select("id,job_title,status,started_at,tasks_completed,performance_score,virtual_companies(name_ar,name_en)")
      .order("started_at", { ascending: false });
    setSessions((data ?? []) as unknown as Session[]);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function autoStart() {
    setStarting(true);
    try {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      // find accepted offers without an active workspace session
      const { data: offers } = await supabase
        .from("virtual_offers")
        .select("id,job_title,virtual_company_id")
        .eq("status", "accepted");
      const { data: ob } = await supabase
        .from("user_onboarding")
        .select("job_level_id")
        .eq("user_id", u.user.id)
        .maybeSingle();
      if (!offers?.length || !ob?.job_level_id) {
        toast.error(ar ? "لا توجد عروض مقبولة أو لم تكمل الإعداد" : "No accepted offers or onboarding incomplete");
        return;
      }
      let created = 0;
      let firstNewId: string | null = null;
      for (const o of offers) {
        const already = sessions.find((s) => s.status === "active");
        if (already) break;
        const res = await callStart({ data: {
          virtualCompanyId: o.virtual_company_id as string,
          jobLevelId: ob.job_level_id,
          jobTitle: o.job_title,
          language: ar ? "ar" : "en",
        }});
        if (!res.resumed && !firstNewId) firstNewId = res.sessionId;
        created++;
      }
      if (created) toast.success(ar ? `تم إنشاء ${created} جلسة` : `${created} session(s) created`);
      if (firstNewId) {
        navigate({ to: "/welcome/$sessionId", params: { sessionId: firstNewId } });
        return;
      }
      load();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setStarting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 lg:px-8 py-10">
      <header className="mb-8">
        <h1 className="font-display text-3xl text-cream flex items-center gap-2"><Briefcase className="h-6 w-6 text-gold" /> {t.title}</h1>
        <p className="mt-2 text-cream/70 text-sm leading-relaxed">{t.subtitle}</p>
      </header>
      <SimulationPulse ar={ar} compact />

      {loading ? (
        <div className="text-cream/60 text-sm">…</div>
      ) : sessions.length === 0 ? (
        <div className="rounded-xl border border-border/40 bg-card/40 p-8 text-center">
          <p className="text-cream/70 mb-4">{t.none}</p>
          <div className="flex gap-2 justify-center">
            <Link to="/virtual-offers" className="rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft">{t.offers}</Link>
            <button onClick={autoStart} disabled={starting} className="rounded-md border border-gold/40 px-4 py-2 text-sm text-gold hover:bg-gold/10 disabled:opacity-50">
              {starting ? <Loader2 className="h-4 w-4 animate-spin inline" /> : t.autoStart}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {sessions.map((s) => (
            <button
              key={s.id}
              onClick={() => navigate({ to: "/workspace/$id", params: { id: s.id } })}
              className="text-start rounded-xl border border-border/40 bg-card/40 p-5 hover:border-gold transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-display text-cream text-lg">{s.virtual_companies ? (ar ? s.virtual_companies.name_ar : s.virtual_companies.name_en) : "—"}</h3>
                  <p className="text-gold text-sm mt-1">{s.job_title}</p>
                </div>
                <span className={`text-[10px] uppercase rounded-full px-2 py-0.5 border ${s.status === "active" ? "border-emerald-400/40 text-emerald-400 bg-emerald-400/10" : "border-border/40 text-cream/60"}`}>{s.status}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-md bg-background/40 p-2"><div className="text-gold font-bold">{s.tasks_completed ?? 0}</div><div className="text-cream/60 mt-0.5">{t.tasks}</div></div>
                <div className="rounded-md bg-background/40 p-2"><div className="text-gold font-bold">{s.performance_score ?? "—"}</div><div className="text-cream/60 mt-0.5">{t.perf}</div></div>
                <div className="rounded-md bg-background/40 p-2"><div className="text-cream text-[10px]">{new Date(s.started_at).toLocaleDateString(ar ? "ar" : "en")}</div><div className="text-cream/60 mt-0.5">{t.started}</div></div>
              </div>
              <div className="mt-3 inline-flex items-center gap-1.5 text-gold text-xs font-semibold">
                <Play className="h-3.5 w-3.5" /> {t.enter} <Arrow className="h-3.5 w-3.5" />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
