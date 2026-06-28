import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Briefcase, Calendar, Clock, DollarSign, ShieldCheck, GraduationCap, CheckCircle2, Building2, FileSignature } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { signContractAndStartWork } from "@/lib/employment-contracts.functions";
import { VideoHero } from "@/components/VideoHero";
import companyTour from "@/assets/company-tour.mp4.asset.json";

export const Route = createFileRoute("/_authenticated/contract/$id")({
  head: () => ({ meta: [{ title: "عقد العمل — BMK" }] }),
  component: ContractPage,
});

type TrainingItem = { type: "academy" | "module"; key: string; title_ar: string; title_en: string; required: boolean };

type Contract = {
  id: string;
  job_title: string;
  salary: number | null;
  currency: string | null;
  start_date: string | null;
  end_date: string | null;
  working_hours_per_week: number | null;
  working_days: string | null;
  daily_start_time: string | null;
  daily_end_time: string | null;
  probation_months: number | null;
  notice_period_days: number | null;
  benefits: string[] | null;
  special_terms: string[] | null;
  training_path: TrainingItem[] | null;
  status: string;
  signature_name: string | null;
  signed_at: string | null;
  virtual_companies: { name_en: string; name_ar: string } | null;
};

function moduleRoute(key: string): string {
  const map: Record<string, string> = {
    erp: "/erp",
    "financial-reports": "/financial-reports",
    "office-skills": "/office-skills",
    "fraud-detection": "/fraud-detection",
    tax: "/tax",
    payroll: "/payroll",
    treasury: "/treasury",
    procurement: "/procurement",
    inventory: "/inventory",
    budgets: "/budgets",
    analytics: "/analytics",
    risk: "/risk",
  };
  return map[key] ?? "/dashboard";
}

function ContractPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const sign = useServerFn(signContractAndStartWork);
  const [contract, setContract] = useState<Contract | null>(null);
  const [loading, setLoading] = useState(true);
  const [accepted, setAccepted] = useState(false);
  const [signatureName, setSignatureName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const t = ar
    ? {
        title: "عقد العمل الافتراضي",
        intro: "هذا العقد يحدد التزاماتك وحقوقك خلال فترة المحاكاة المهنية في BMK. اقرأ البنود بعناية قبل التوقيع.",
        position: "المنصب", company: "الشركة", salary: "الراتب الشهري", start: "تاريخ البدء", end: "نهاية العقد",
        hours: "ساعات العمل", days: "أيام العمل", time: "التوقيت اليومي", probation: "فترة الاختبار", notice: "فترة الإشعار",
        benefits: "المزايا", terms: "شروط خاصة", training: "المسار التدريبي المطلوب اتمامه", trainingHint: "يجب إكمال جميع وحدات المسار التدريبي قبل انتهاء فترة الاختبار.",
        required: "إلزامي", open: "افتح",
        acknowledge: "أقرّ بأنني قرأت جميع البنود ووافقت عليها", signaturePlaceholder: "اكتب اسمك الكامل كتوقيع رقمي",
        sign: "توقيع وبدء العمل", signed: "تم التوقيع — انتقل إلى مكتبك",
        months: "شهور", days_unit: "يوم", hoursWeek: "ساعة/أسبوع",
      }
    : {
        title: "Virtual Employment Contract",
        intro: "This contract sets out your duties and rights during your BMK career simulation. Read the terms carefully before signing.",
        position: "Position", company: "Company", salary: "Monthly salary", start: "Start date", end: "Contract end",
        hours: "Working hours", days: "Working days", time: "Daily schedule", probation: "Probation period", notice: "Notice period",
        benefits: "Benefits", terms: "Special terms", training: "Required training path", trainingHint: "All required training modules must be completed before the end of probation.",
        required: "Required", open: "Open",
        acknowledge: "I confirm I have read and agree to all terms", signaturePlaceholder: "Type your full name as digital signature",
        sign: "Sign & Start Working", signed: "Signed — go to your office",
        months: "months", days_unit: "days", hoursWeek: "hrs/week",
      };

  async function load() {
    const { data } = await supabase
      .from("employment_contracts")
      .select("*, virtual_companies(name_en,name_ar)")
      .eq("id", id)
      .maybeSingle();
    setContract(data as unknown as Contract);
    setLoading(false);
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id]);

  async function handleSign() {
    if (!signatureName.trim() || !accepted) {
      toast.error(ar ? "أكمل البنود والتوقيع" : "Complete acknowledgement and signature");
      return;
    }
    setSubmitting(true);
    try {
      const res = await sign({ data: { contractId: id, signatureName: signatureName.trim() } });
      toast.success(t.signed);
      if (res.sessionId) navigate({ to: "/workspace/$id", params: { id: res.sessionId } });
      else navigate({ to: "/workspace" });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div className="mx-auto max-w-3xl px-4 py-16 text-cream/60">…</div>;
  if (!contract) return <div className="mx-auto max-w-3xl px-4 py-16 text-cream/60">—</div>;

  const isSigned = contract.status === "signed" || contract.status === "active";
  const companyName = contract.virtual_companies ? (ar ? contract.virtual_companies.name_ar : contract.virtual_companies.name_en) : "—";

  return (
    <div className="mx-auto max-w-4xl px-4 lg:px-8 py-10">
      <div className="rounded-2xl border border-gold/40 bg-gradient-to-br from-navy-deep via-card/40 to-card/20 p-8 shadow-xl">
        <div className="flex items-center gap-3 mb-2">
          <FileSignature className="h-6 w-6 text-gold" />
          <h1 className="font-display text-3xl text-cream">{t.title}</h1>
          {isSigned && <span className="ml-auto text-xs rounded-full px-3 py-1 border border-emerald-400/40 text-emerald-400 bg-emerald-400/10">✓ {ar ? "موقّع" : "Signed"}</span>}
        </div>
        <p className="text-cream/70 text-sm mb-6 leading-relaxed">{t.intro}</p>

        {isSigned && (
          <div className="mb-6">
            <div className="mb-2 flex items-center gap-2 text-sm text-gold">
              <Building2 className="h-4 w-4" />
              <span className="font-semibold">
                {ar ? `جولة ترحيبية في ${companyName}` : `Welcome tour of ${companyName}`}
              </span>
            </div>
            <VideoHero
              src={companyTour.url}
              autoPlay
              loop
              overlay={
                <div className="absolute bottom-4 start-4 max-w-md">
                  <div className="text-xs uppercase tracking-wider text-gold/90 font-display mb-1">
                    {ar ? "أهلاً بك في فريقك الجديد" : "Welcome to your new team"}
                  </div>
                  <div className="text-cream text-sm leading-snug">
                    {ar
                      ? "تعرّف على مكتبك، زملائك الافتراضيين، والإدارات التي ستتعامل معها يومياً."
                      : "Meet your office, your virtual colleagues, and the departments you'll work with daily."}
                  </div>
                </div>
              }
            />
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          <Field icon={<Briefcase className="h-4 w-4" />} label={t.position} value={contract.job_title} />
          <Field icon={<Building2 className="h-4 w-4" />} label={t.company} value={companyName} />
          <Field icon={<DollarSign className="h-4 w-4" />} label={t.salary} value={`${contract.salary ?? "—"} ${contract.currency ?? ""}`} />
          <Field icon={<Calendar className="h-4 w-4" />} label={t.start} value={contract.start_date ?? "—"} />
          <Field icon={<Calendar className="h-4 w-4" />} label={t.end} value={contract.end_date ?? "—"} />
          <Field icon={<Clock className="h-4 w-4" />} label={t.hours} value={`${contract.working_hours_per_week} ${t.hoursWeek}`} />
          <Field icon={<Calendar className="h-4 w-4" />} label={t.days} value={contract.working_days ?? "—"} />
          <Field icon={<Clock className="h-4 w-4" />} label={t.time} value={`${contract.daily_start_time} – ${contract.daily_end_time}`} />
          <Field icon={<ShieldCheck className="h-4 w-4" />} label={t.probation} value={`${contract.probation_months} ${t.months}`} />
          <Field icon={<ShieldCheck className="h-4 w-4" />} label={t.notice} value={`${contract.notice_period_days} ${t.days_unit}`} />
        </div>

        <Section title={t.benefits}>
          <ul className="grid sm:grid-cols-2 gap-2 text-sm text-cream/80">
            {(contract.benefits ?? []).map((b, i) => (
              <li key={i} className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-gold mt-0.5 shrink-0" /> {b}</li>
            ))}
          </ul>
        </Section>

        <Section title={t.terms}>
          <ul className="space-y-2 text-sm text-cream/80">
            {(contract.special_terms ?? []).map((s, i) => (
              <li key={i} className="flex items-start gap-2"><span className="text-gold">•</span>{s}</li>
            ))}
          </ul>
        </Section>

        <Section title={t.training} icon={<GraduationCap className="h-4 w-4 text-gold" />}>
          <p className="text-xs text-cream/60 mb-3">{t.trainingHint}</p>
          <div className="space-y-2">
            {(contract.training_path ?? []).map((item, i) => (
              <div key={i} className="flex items-center justify-between gap-3 rounded-lg border border-border/40 bg-card/40 p-3">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-cream truncate">{i + 1}. {ar ? item.title_ar : item.title_en}</div>
                  <div className="text-[11px] text-cream/50">{item.type === "academy" ? (ar ? "أكاديمية" : "Academy") : (ar ? "محاكي" : "Simulator")} · {item.required ? t.required : "Optional"}</div>
                </div>
                <a
                  href={item.type === "academy" ? `/academy/${item.key}` : moduleRoute(item.key)}
                  className="text-xs rounded-md border border-gold/40 px-3 py-1.5 text-gold hover:bg-gold hover:text-navy-deep transition"
                >{t.open}</a>
              </div>
            ))}
          </div>
        </Section>

        {!isSigned ? (
          <div className="mt-6 rounded-xl border border-gold/30 bg-navy-deep/60 p-5 space-y-4">
            <label className="flex items-start gap-3 text-sm text-cream/85 cursor-pointer">
              <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} className="mt-1 accent-gold h-4 w-4" />
              <span>{t.acknowledge}</span>
            </label>
            <input
              type="text"
              value={signatureName}
              onChange={(e) => setSignatureName(e.target.value)}
              placeholder={t.signaturePlaceholder}
              className="w-full rounded-md border border-border/60 bg-card/40 px-3 py-2 text-sm text-cream placeholder:text-cream/40 focus:border-gold focus:outline-none font-display italic"
            />
            <button
              onClick={handleSign}
              disabled={submitting || !accepted || !signatureName.trim()}
              className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-gold px-4 py-3 text-sm font-semibold text-navy-deep hover:bg-gold-soft disabled:opacity-50"
            >
              <FileSignature className="h-4 w-4" /> {t.sign}
            </button>
          </div>
        ) : (
          <div className="mt-6 rounded-xl border border-emerald-400/30 bg-emerald-400/5 p-5 text-sm text-cream/80">
            <div className="flex items-center gap-2 text-emerald-400 mb-1"><CheckCircle2 className="h-4 w-4" /> {contract.signature_name}</div>
            <div className="text-xs text-cream/50">{contract.signed_at ? new Date(contract.signed_at).toLocaleString() : ""}</div>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border/40 bg-card/40 p-3">
      <div className="flex items-center gap-2 text-[11px] uppercase tracking-wide text-cream/50">{icon}{label}</div>
      <div className="text-sm text-cream mt-1 font-medium">{value}</div>
    </div>
  );
}

function Section({ title, icon, children }: { title: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="mt-6 border-t border-border/30 pt-5">
      <h3 className="font-display text-gold text-sm uppercase tracking-wide flex items-center gap-2 mb-3">{icon}{title}</h3>
      {children}
    </div>
  );
}
