import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { certificateHolderName } from "@/lib/certificate-name";
import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useState } from "react";
import { Award, Download, ShieldCheck, Plus, Target } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { useServerFn } from "@tanstack/react-start";
import { issueCertificate, listUpcomingCertificates, autoIssueEligibleCertificates, type UpcomingCertificate } from "@/lib/certificates.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/certificates")({
  head: () => ({ meta: [{ title: "شهاداتي — BMK" }] }),
  component: CertsPage,
});

type Cert = { id: string; reference_no: string; kind: string; title_en: string; title_ar: string; recipient_name: string; issued_at: string };

function CertsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const navigate = useNavigate();
  const issue = useServerFn(issueCertificate);
  const fetchUpcoming = useServerFn(listUpcomingCertificates);
  const autoIssue = useServerFn(autoIssueEligibleCertificates);
  const [certs, setCerts] = useState<Cert[]>([]);
  const [eligibleAcademies, setEligibleAcademies] = useState<{ slug: string; title_en: string; title_ar: string }[]>([]);
  const [workspaceCompleted, setWorkspaceCompleted] = useState<number>(0);
  const [upcoming, setUpcoming] = useState<UpcomingCertificate[]>([]);
  const [loading, setLoading] = useState(true);

  const t = ar
    ? { back: "← العودة", title: "شهادات الخبرة", subtitle: "شهادات رقمية توثّق خبرة محاكاة، بأرقام تحقق فريدة يمكن التحقق منها على المنصة. ليست اعتمادًا مهنيًا خارجيًا.", none: "لا توجد شهادات بعد. أكمل أكاديمية أو وظيفة افتراضية لإصدار شهادتك.", ref: "رقم التحقق", issued: "تاريخ الإصدار", download: "تحميل PDF", verify: "صفحة التحقق", request: "اطلب شهادة", upcomingTitle: "شهادات قريبة", upcomingSub: "أكمل الخطوة المقترحة لتصبح مؤهلاً للإصدار.", progressLbl: (a: number, b: number) => `أنجزت ${a} من ${b}`, nextStep: "الخطوة التالية", workReq: (n: number) => `إتمام ${n} مهام في المكتب الافتراضي` }
    : { back: "← Back", title: "Experience Certificates", subtitle: "Digital certificates of simulated experience with unique reference numbers, verifiable on the platform. Not external professional accreditation.", none: "No certificates yet. Complete an academy or virtual workplace to earn one.", ref: "Reference #", issued: "Issued", download: "Download PDF", verify: "Verify page", request: "Request certificate", upcomingTitle: "Upcoming certificates", upcomingSub: "Complete the suggested next step to become eligible.", progressLbl: (a: number, b: number) => `Completed ${a} of ${b}`, nextStep: "Next step", workReq: (n: number) => `Complete ${n} workspace tasks` };

  async function refresh() {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const [{ data: c }, { data: lessons }, { data: progress }, { data: tasks }] = await Promise.all([
      supabase.from("certificates").select("*").eq("user_id", u.user.id).order("issued_at", { ascending: false }),
      supabase.from("academy_lessons").select("id, academy_slug"),
      supabase.from("academy_progress").select("lesson_id, score, total").eq("user_id", u.user.id),
      supabase.from("work_tasks").select("id, status, workspace_sessions!inner(user_id)").eq("workspace_sessions.user_id", u.user.id).eq("status", "approved" as never),
    ]);
    setCerts((c ?? []) as Cert[]);
    setWorkspaceCompleted((tasks ?? []).length);

    const byAcademy = new Map<string, { total: number; passed: number }>();
    (lessons ?? []).forEach((l: { id: string; academy_slug: string }) => {
      const cur = byAcademy.get(l.academy_slug) ?? { total: 0, passed: 0 };
      cur.total++;
      byAcademy.set(l.academy_slug, cur);
    });
    const progressByLesson = new Map<string, { score: number; total: number }>();
    (progress ?? []).forEach((p: { lesson_id: string; score: number; total: number }) => progressByLesson.set(p.lesson_id, p));
    (lessons ?? []).forEach((l: { id: string; academy_slug: string }) => {
      const p = progressByLesson.get(l.id);
      if (p && p.total > 0 && p.score / p.total >= 0.7) {
        const cur = byAcademy.get(l.academy_slug)!;
        cur.passed++;
      }
    });
    const eligible: { slug: string; title_en: string; title_ar: string }[] = [];
    byAcademy.forEach((v, k) => {
      if (v.total > 0 && v.passed === v.total) {
        eligible.push({ slug: k, title_en: k === "ifrs" ? "IFRS Academy Completion" : k === "ipsas" ? "IPSAS Academy Completion" : k, title_ar: k === "ifrs" ? "إتمام أكاديمية IFRS" : k === "ipsas" ? "إتمام أكاديمية IPSAS" : k });
      }
    });
    // filter ones already issued
    const issuedTitles = new Set((c ?? []).map((x: Cert) => x.title_en));
    setEligibleAcademies(eligible.filter((e) => !issuedTitles.has(e.title_en)));
    try {
      const up = await fetchUpcoming();
      setUpcoming(up ?? []);
    } catch {
      setUpcoming([]);
    }
    setLoading(false);
  }
  useEffect(() => {
    (async () => {
      try { await autoIssue(); } catch { /* ignore */ }
      await refresh();
    })();
  }, []);

  async function requestAcademy(slug: string) {
    try {
      await issue({ data: { kind: "academy", academy_slug: slug } });
      toast.success(ar ? "تم إصدار الشهادة" : "Certificate issued");
      refresh();
    } catch (e) { toast.error(String(e)); }
  }

  async function requestWorkspace() {
    try {
      await issue({ data: { kind: "workspace" } });
      toast.success(ar ? "تم إصدار الشهادة" : "Certificate issued");
      refresh();
    } catch (e) { toast.error(String(e)); }
  }

  if (loading) return <div className="mx-auto max-w-5xl px-4 lg:px-8 py-10" aria-busy="true"><span role="status" className="sr-only">{ar ? "جارٍ تحميل الشهادات" : "Loading certificates"}</span><Skeleton className="h-9 w-64" /><Skeleton className="mt-3 h-4 w-96 max-w-full" /><div className="mt-8 grid gap-4"><Skeleton className="h-40 rounded-2xl" /><Skeleton className="h-40 rounded-2xl" /></div></div>;

  return (
    <div className="mx-auto max-w-5xl px-4 lg:px-8 py-10">
      <button onClick={() => navigate({ to: "/dashboard" })} className="text-sm text-cream/60 hover:text-gold mb-3">{t.back}</button>
      <h1 className="font-display text-3xl font-bold text-cream mb-2">{t.title}</h1>
      <p className="text-cream/70 text-sm mb-8 max-w-2xl">{t.subtitle}</p>

      {(eligibleAcademies.length > 0 || workspaceCompleted >= 3) && (
        <div className="mb-8 rounded-2xl border border-gold/50 bg-gold/5 p-5">
          <h2 className="font-display text-lg text-cream mb-3 inline-flex items-center gap-2"><Plus className="h-4 w-4 text-gold" /> {t.request}</h2>
          <div className="grid gap-2">
            {eligibleAcademies.map((e) => (
              <button key={e.slug} onClick={() => requestAcademy(e.slug)} className="flex items-center justify-between gap-3 rounded-md border border-border/40 bg-card/40 px-4 py-2.5 text-start hover:border-gold">
                <span className="text-sm text-cream">{ar ? e.title_ar : e.title_en}</span>
                <span className="text-xs text-gold">{ar ? "إصدار" : "Issue"} →</span>
              </button>
            ))}
            {workspaceCompleted >= 3 && !certs.some((c) => c.kind === "workspace") && (
              <button onClick={requestWorkspace} className="flex items-center justify-between gap-3 rounded-md border border-border/40 bg-card/40 px-4 py-2.5 text-start hover:border-gold">
                <span className="text-sm text-cream">{t.workReq(workspaceCompleted)}</span>
                <span className="text-xs text-gold">{ar ? "إصدار" : "Issue"} →</span>
              </button>
            )}
          </div>
        </div>
      )}

      {upcoming.length > 0 && (
        <div className="mb-8">
          <h2 className="font-display text-lg text-cream mb-1 inline-flex items-center gap-2"><Target className="h-4 w-4 text-gold" /> {t.upcomingTitle}</h2>
          <p className="text-cream/60 text-xs mb-3">{t.upcomingSub}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {upcoming.map((u, i) => (
              <div key={`${u.kind}-${u.slug ?? i}`} className="rounded-xl border border-cream/10 bg-navy/40 p-4">
                <div className="flex items-center gap-2 text-cream mb-1">
                  <Award className="h-4 w-4 text-gold" />
                  <span className="text-sm font-medium">{ar ? u.title_ar : u.title_en}</span>
                </div>
                <div className="text-xs text-cream/60 mb-2">{t.progressLbl(u.completed, u.required)}</div>
                <div className="h-1.5 bg-cream/10 rounded-full overflow-hidden mb-3">
                  <div className="h-full bg-gradient-to-r from-gold to-amber-300 transition-all" style={{ width: `${u.percent}%` }} />
                </div>
                <Link
                  to={u.nextStep.href as never}
                  className="inline-flex items-center gap-1 text-xs text-gold hover:underline"
                >
                  {t.nextStep}: {ar ? u.nextStep.label_ar : u.nextStep.label_en} →
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}



      {certs.length === 0 ? (
        <p className="text-cream/60 text-sm">{t.none}</p>
      ) : (
        <div className="grid gap-4">
          {certs.map((c) => (
            <article key={c.id} className="rounded-2xl border border-gold/40 bg-gradient-to-br from-navy-deep via-card/40 to-background p-6 relative overflow-hidden">
              <div className="absolute top-3 end-3 opacity-10"><Award className="h-32 w-32 text-gold" /></div>
              <div className="flex items-center gap-2 text-gold mb-2"><ShieldCheck className="h-4 w-4" /><span className="text-xs uppercase tracking-wider">{c.kind}</span></div>
              <h3 className="font-display text-xl font-bold text-cream mb-1">{ar ? c.title_ar : c.title_en}</h3>
              <p className="text-cream/70 text-sm mb-3">{certificateHolderName(c.recipient_name)}</p>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-cream/60">
                <span>{t.ref}: <strong className="text-gold font-mono">{c.reference_no}</strong></span>
                <span>{t.issued}: {new Date(c.issued_at).toLocaleDateString(ar ? "ar" : "en")}</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <a href={`/verify/${c.reference_no}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-md border border-border/40 px-3 py-1.5 text-xs text-cream hover:border-gold hover:text-gold"><ShieldCheck className="h-3.5 w-3.5" /> {t.verify}</a>
                <a href={`/verify/${c.reference_no}?print=1`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-md bg-gold px-3 py-1.5 text-xs font-semibold text-navy-deep hover:bg-gold-soft"><Download className="h-3.5 w-3.5" /> {t.download}</a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
