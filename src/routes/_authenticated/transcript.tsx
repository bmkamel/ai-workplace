import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getExperienceTranscript } from "@/lib/progression.functions";
import { useLang } from "@/i18n/LanguageProvider";
import { FileText, Award, Briefcase, TrendingUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { ExperienceCertificateCard } from "@/components/ExperienceCertificateCard";
import { buildExperienceCertificate } from "@/lib/experience-certificate";

export const Route = createFileRoute("/_authenticated/transcript")({
  head: () => ({ meta: [{ title: "السجل المهني — BMK" }] }),
  component: TranscriptPage,
});

type Transcript = Awaited<ReturnType<typeof getExperienceTranscript>>;

function TranscriptPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const fetchTranscript = useServerFn(getExperienceTranscript);
  const [data, setData] = useState<Transcript | null>(null);
  const [loading, setLoading] = useState(true);
  const [fullName, setFullName] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      const { data: p } = await supabase.from("profiles").select("full_name").eq("id", u.user.id).maybeSingle();
      setFullName(p?.full_name ?? null);
    })();
  }, []);

  useEffect(() => {
    fetchTranscript({} as never).then((d) => { setData(d as Transcript); setLoading(false); }).catch(() => setLoading(false));
  }, [fetchTranscript]);

  if (loading) return <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10" aria-busy="true"><span role="status" className="sr-only">{ar ? "جارٍ تحميل السجل" : "Loading transcript"}</span><Skeleton className="h-8 w-72 max-w-full" /><Skeleton className="mt-6 h-56 rounded-2xl" /><Skeleton className="mt-6 h-32 rounded-2xl" /></div>;
  if (!data) return <div className="p-10 text-cream/60">{ar ? "لا توجد بيانات" : "No data"}</div>;

  const experience = buildExperienceCertificate({
    fullName,
    competencies: data.competencies.map((c) => {
      const comp = c.competencies as unknown as { name_en?: string; name_ar?: string; category?: string } | null;
      return { name_en: comp?.name_en ?? null, name_ar: comp?.name_ar ?? null, category: comp?.category ?? null, level: c.current_level, evidence: c.evidence_count };
    }),
    evidence: {
      tasks: data.summary.completed_tasks, journalEntries: data.summary.journal_entries, invoices: data.summary.invoices,
      meetings: data.summary.meetings, hours: data.summary.work_hours, promotions: data.progression.length,
    },
    certificates: data.certificates as unknown as Array<{ reference_no: string; title_en: string | null; title_ar: string | null }>,
  });

  const stats = [
    { label: ar ? "المهام المنجزة" : "Tasks Completed", value: data.summary.completed_tasks },
    { label: ar ? "قيود اليومية" : "Journal Entries", value: data.summary.journal_entries },
    { label: ar ? "الفواتير" : "Invoices Issued", value: data.summary.invoices },
    { label: ar ? "البريد الداخلي" : "Internal Emails", value: data.summary.emails },
    { label: ar ? "الاجتماعات" : "Meetings", value: data.summary.meetings },
    { label: ar ? "التقييمات" : "Reviews", value: data.summary.reviews },
    { label: ar ? "الشهادات" : "Certificates", value: data.summary.certificates },
    { label: ar ? "ساعات العمل" : "Work Hours", value: data.summary.work_hours },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10 space-y-8">
      <div className="flex items-center gap-3">
        <FileText className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "السجل المهني الكامل" : "Professional Experience Transcript"}</h1>
      </div>

      <ExperienceCertificateCard cert={experience} ar={ar} />

      <section>
        <h2 className="font-display text-lg text-gold mb-3 flex items-center gap-2"><Briefcase className="h-4 w-4" />{ar ? "ملخص النشاط" : "Activity Summary"}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="rounded-lg border border-border/40 bg-card/40 p-4">
              <div className="text-xs text-cream/60">{s.label}</div>
              <div className="font-display text-2xl text-gold mt-1">{s.value}</div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-display text-lg text-gold mb-3 flex items-center gap-2"><TrendingUp className="h-4 w-4" />{ar ? "تاريخ الترقيات" : "Promotion History"}</h2>
        <div className="space-y-2">
          {data.progression.length === 0 && <p className="text-cream/50 text-sm">{ar ? "لا توجد ترقيات بعد" : "No promotions yet"}</p>}
          {data.progression.map((p, i) => (
            <div key={i} className="rounded-lg border border-border/40 bg-card/40 p-3 flex justify-between">
              <div>
                <div className="text-cream font-semibold">{p.level_code}</div>
                <div className="text-xs text-cream/50">{p.reason}</div>
              </div>
              <div className="text-xs text-cream/60 font-mono">{new Date(p.promoted_at).toLocaleDateString()}</div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-display text-lg text-gold mb-3 flex items-center gap-2"><Award className="h-4 w-4" />{ar ? "الشهادات" : "Certificates"}</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {(data.certificates as unknown as Array<{ id: string; title_en: string; reference_no: string }>).map((c) => (
            <div key={c.id} className="rounded-lg border border-gold/30 bg-gold/5 p-3">
              <div className="text-cream font-semibold">{c.title_en}</div>
              <div className="text-xs text-gold font-mono mt-1">{c.reference_no}</div>
            </div>
          ))}
          {data.certificates.length === 0 && <p className="text-cream/50 text-sm">{ar ? "لا توجد شهادات بعد" : "No certificates yet"}</p>}
        </div>
      </section>

      <section>
        <h2 className="font-display text-lg text-gold mb-3">{ar ? "الكفاءات المكتسبة" : "Acquired Competencies"}</h2>
        <div className="grid sm:grid-cols-3 gap-2">
          {data.competencies.map((c, i) => {
            const comp = c.competencies as unknown as { name_en?: string; category?: string } | null;
            return (
              <div key={i} className="rounded border border-border/40 bg-card/40 p-2 flex justify-between">
                <div>
                  <div className="text-sm text-cream">{comp?.name_en ?? "—"}</div>
                  <div className="text-xs text-cream/50">{comp?.category}</div>
                </div>
                <div className="text-gold font-display">{c.current_level}/5</div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
