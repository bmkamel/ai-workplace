import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getExperienceTranscript } from "@/lib/progression.functions";
import { useLang } from "@/i18n/LanguageProvider";
import { FileText, Award, Briefcase, TrendingUp, ShieldCheck } from "lucide-react";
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

  useEffect(() => {
    fetchTranscript({} as never).then((d) => { setData(d as Transcript); setLoading(false); }).catch(() => setLoading(false));
  }, [fetchTranscript]);

  if (loading) return <div className="p-10 text-cream/60">{ar ? "جاري التحميل..." : "Loading..."}</div>;
  if (!data) return <div className="p-10 text-cream/60">{ar ? "لا توجد بيانات" : "No data"}</div>;

  const experience = buildExperienceCertificate({
    summary: data.summary,
    competencies: data.competencies as never,
    certificates: data.certificates as never,
    progression: data.progression,
    practiceEvidence: (data as { practiceEvidence?: Parameters<typeof buildExperienceCertificate>[0]["practiceEvidence"] }).practiceEvidence ?? null,
  });

  const stats = [
    { label: ar ? "مهام عمل وتدريب موثقة" : "Documented work & practice tasks", value: data.summary.completed_tasks },
    { label: ar ? "قيود اليومية" : "Journal Entries", value: data.summary.journal_entries },
    { label: ar ? "الفواتير" : "Invoices Issued", value: data.summary.invoices },
    { label: ar ? "البريد الداخلي" : "Internal Emails", value: data.summary.emails },
    { label: ar ? "الاجتماعات" : "Meetings", value: data.summary.meetings },
    { label: ar ? "التقييمات" : "Reviews", value: data.summary.reviews },
    { label: ar ? "الشهادات" : "Certificates", value: data.summary.certificates },
    { label: ar ? "ساعات العمل" : "Work Hours", value: data.summary.work_hours },
    { label: ar ? "أدلة تدريب محفوظة" : "Saved Practice Evidence", value: experience.evidence.practiceAttempts },
    { label: ar ? "مهام تدريب ناجحة" : "Practice Items Passed", value: `${experience.evidence.practiceItemsPassed}/${experience.evidence.practiceItemsAttempted}` },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10 space-y-8">
      <div className="flex items-center gap-3">
        <FileText className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "السجل المهني الكامل" : "Professional Experience Transcript"}</h1>
      </div>

      <section className="rounded-2xl border border-gold/40 bg-gradient-to-br from-gold/10 to-navy-deep p-6">
        <h2 className="font-display text-xl text-cream mb-1 flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-gold" />{ar ? experience.headline.ar : experience.headline.en}</h2>
        <p className="text-sm text-cream/70 leading-relaxed mb-4">{ar ? experience.honesty.ar : experience.honesty.en}</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm mb-4">
          <div><div className="text-xs text-cream/55">{ar ? "المستوى الحالي" : "Current level"}</div><div className="text-gold font-semibold">{experience.evidence.currentLevel}</div></div>
          <div><div className="text-xs text-cream/55">{ar ? "ساعات عمل موثقة" : "Documented work hours"}</div><div className="text-gold font-semibold">{experience.evidence.workHours}</div></div>
          <div><div className="text-xs text-cream/55">{ar ? "كفاءات مختبرة" : "Tested competencies"}</div><div className="text-gold font-semibold">{experience.testedCompetencyCount}</div></div>
          <div><div className="text-xs text-cream/55">{ar ? "جاهز لمراجعة صاحب عمل" : "Ready for employer review"}</div><div className="text-gold font-semibold">{experience.readyForEmployerReview ? (ar ? "نعم" : "Yes") : (ar ? "قيد البناء" : "Building")}</div></div>
        </div>
        {experience.certificates.map((c) => (
          <a key={c.reference_no} href={c.verifyPath} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-md border border-gold/50 px-3 py-1.5 text-xs text-gold hover:bg-gold/10 me-2">
            <ShieldCheck className="h-3.5 w-3.5" /> {ar ? "تحقق" : "Verify"} {c.reference_no}
          </a>
        ))}
      </section>

      <section>
        <h2 className="font-display text-lg text-gold mb-3 flex items-center gap-2"><Briefcase className="h-4 w-4" />{ar ? "ملخص النشاط" : "Activity Summary"}</h2>
        <p className="text-xs text-cream/60 mb-3">{ar ? "لا تشمل خطوات قائمة الرحلة (الإعداد والمقابلة والعقد) الظاهرة في لوحة التحكم، لذلك قد يختلف الرقمان." : "Excludes journey-checklist steps (setup, interview, contract) shown on the dashboard, so the two numbers can differ."}</p>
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
        <h2 className="font-display text-lg text-gold mb-3 flex items-center gap-2"><Briefcase className="h-4 w-4" />{ar ? "أدلة التدريب العملي (بريد / Excel / ضغط وإقفال وتدقيق)" : "Practice Evidence (Email / Excel / Pressure, Close & Audit)"}</h2>
        {experience.practiceEvidence.items.length === 0 && (
          <p className="text-cream/50 text-sm">{ar ? "لا توجد أدلة محفوظة بعد — أكمل تدريب بريد أو مهمة Excel أو حدث ضغط وسيظهر هنا بدرجته وتاريخه." : "No saved evidence yet — complete an email drill, Excel task or pressure event and it will appear here with its score and date."}</p>
        )}
        <div className="grid sm:grid-cols-3 gap-3 mb-3">
          {experience.practiceCompetencies.map((c) => (
            <div key={c.kind} className="rounded-lg border border-border/40 bg-card/40 p-3">
              <div className="text-cream font-semibold text-sm">{ar ? c.name_ar : c.name_en}</div>
              <div className="text-xs text-cream/55 mt-1">{ar ? c.category_ar : c.category_en}{c.selfReported ? (ar ? " · إقرار ذاتي" : " · self-reported") : ""}</div>
              <div className="text-gold font-display text-xl mt-1">{c.bestScore ?? "—"}%</div>
              <div className="text-xs text-cream/60">
                {ar ? `ناجح ${c.itemsPassed}/${c.itemsAttempted} · محاولات ${c.attempts}` : `Passed ${c.itemsPassed}/${c.itemsAttempted} · ${c.attempts} attempts`}
                {c.lastAttemptAt ? ` · ${new Date(c.lastAttemptAt).toLocaleDateString()}` : ""}
              </div>
            </div>
          ))}
        </div>
        <div className="space-y-2">
          {experience.practiceEvidence.items.map((i) => (
            <div key={`${i.kind}:${i.itemId}`} className="rounded-lg border border-border/40 bg-card/40 p-3 flex flex-wrap justify-between gap-2">
              <div>
                <div className="text-cream font-semibold text-sm">{ar ? i.title.ar : i.title.en}</div>
                <div className="text-xs text-cream/50">
                  {i.kind}{i.detail ? ` · ${i.detail}` : ""}{i.selfReported ? (ar ? " · إقرار ذاتي بقائمة تحقق" : " · self-reported checklist") : ""}
                  {` · ${ar ? "محاولات" : "attempts"} ${i.attempts}`}
                </div>
              </div>
              <div className="text-end">
                <div className="text-gold font-semibold">{i.bestScore}%{i.passed ? (ar ? " · ناجح" : " · passed") : ""}</div>
                <div className="text-xs text-cream/60 font-mono">{new Date(i.lastAttemptAt).toLocaleDateString()}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-display text-lg text-gold mb-3">{ar ? "الكفاءات المكتسبة" : "Acquired Competencies"}</h2>
        <div className="grid sm:grid-cols-3 gap-2">
          {data.competencies.map((c, i) => {
            const comp = c.competencies as unknown as { name_en?: string; name_ar?: string; category?: string } | null;
            return (
              <div key={i} className="rounded border border-border/40 bg-card/40 p-2 flex justify-between">
                <div>
                  <div className="text-sm text-cream">{(ar ? comp?.name_ar : comp?.name_en) ?? comp?.name_en ?? "—"}</div>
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
