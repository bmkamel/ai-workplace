import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Briefcase, CheckCircle2, Calendar, DollarSign, FileSignature, Handshake, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { useServerFn } from "@tanstack/react-start";
import { negotiateOffer } from "@/lib/negotiation.functions";
import { declineOffer } from "@/lib/employment-contracts.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/virtual-offers")({
  head: () => ({ meta: [{ title: "عروض العمل الافتراضية — BMK" }] }),
  component: VirtualOffersPage,
});

type NegotiationOutcome = {
  strategy: string; result: "accepted" | "counter" | "rejected";
  new_salary: number | null; perks: string | null;
  reply_ar: string; reply_en: string;
  explanation_ar: string; explanation_en: string;
  skill_score: number;
} | null;

type Offer = {
  id: string;
  job_title: string;
  virtual_salary: number | null;
  currency: string | null;
  start_date: string | null;
  status: string;
  contract_text: string | null;
  contract_id: string | null;
  created_at: string;
  negotiation_outcome: NegotiationOutcome;
  virtual_companies: { name_en: string; name_ar: string } | null;
};

function VirtualOffersPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const t = ar
    ? { title: "عروض العمل الافتراضية", none: "لا توجد عروض بعد. أكمل مقابلة افتراضية لتحصل على عرض.", accept: "قبول وعرض خطة التدريب", accepted: "مقبول", decline: "رفض", declined: "مرفوض", pending: "بانتظار قرارك", salary: "الراتب الافتراضي", start: "تاريخ البدء", contract: "ملخص العقد", company: "الشركة", viewContract: "عرض العقد", processing: "جاري التحضير…" }
    : { title: "Virtual Job Offers", none: "No offers yet. Complete a virtual interview to receive one.", accept: "Accept & Review Training Plan", accepted: "Accepted", decline: "Decline", declined: "Declined", pending: "Awaiting your decision", salary: "Virtual salary", start: "Start date", contract: "Contract summary", company: "Company", viewContract: "View Contract", processing: "Preparing…" };

  const [busy, setBusy] = useState<string | null>(null);

  const decline = useServerFn(declineOffer);

  async function load() {
    const { data } = await supabase
      .from("virtual_offers")
      .select("id,job_title,virtual_salary,currency,start_date,status,contract_text,contract_id,created_at,negotiation_outcome,virtual_companies(name_en,name_ar)")
      .order("created_at", { ascending: false });
    setOffers((data ?? []) as unknown as Offer[]);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  function handleAccept(id: string) {
    setBusy(id);
    navigate({ to: "/training-plan/$offerId", params: { offerId: id } });
  }
  async function handleDecline(id: string) {
    try {
      await decline({ data: { offerId: id } });
    } catch (e) {
      return toast.error(e instanceof Error ? e.message : String(e));
    }
    toast.success(ar ? "تم الرفض" : "Declined");
    load();
  }

  if (loading) return <div className="mx-auto max-w-3xl px-4 py-16 text-cream/60">…</div>;

  return (
    <div className="mx-auto max-w-4xl px-4 lg:px-8 py-12">
      <h1 className="font-display text-3xl text-cream mb-6">{t.title}</h1>
      {offers.length === 0 ? (
        <div className="rounded-xl border border-border/40 bg-card/40 p-8 text-center text-cream/70">
          {t.none}
          <div className="mt-4"><Link to="/virtual-jobs" className="text-gold hover:underline">→</Link></div>
        </div>
      ) : (
        <div className="space-y-4">
          {offers.map((o) => (
            <div key={o.id} className="rounded-xl border border-gold/30 bg-gradient-to-br from-navy-deep to-card/40 p-6">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <h3 className="font-display text-lg text-gold flex items-center gap-2"><Briefcase className="h-4 w-4" /> {o.job_title}</h3>
                  <p className="text-cream/70 text-sm mt-1">{t.company}: {o.virtual_companies ? (ar ? o.virtual_companies.name_ar : o.virtual_companies.name_en) : "—"}</p>
                </div>
                <span className={`text-xs rounded-full px-3 py-1 border ${o.status === "accepted" ? "border-emerald-400/40 text-emerald-400 bg-emerald-400/10" : o.status === "declined" ? "border-red-400/40 text-red-400 bg-red-400/10" : "border-gold/40 text-gold bg-gold/10"}`}>
                  {o.status === "accepted" ? t.accepted : o.status === "declined" ? t.declined : t.pending}
                </span>
              </div>
              <div className="grid sm:grid-cols-2 gap-3 text-sm text-cream/80 mb-3">
                <div className="flex items-center gap-2"><DollarSign className="h-4 w-4 text-gold" /> {t.salary}: {o.virtual_salary} {o.currency}</div>
                <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-gold" /> {t.start}: {o.start_date}</div>
              </div>
              {o.contract_text && <p className="text-xs text-cream/60 leading-relaxed border-t border-border/30 pt-3 mb-3">{o.contract_text}</p>}
              {o.status === "pending" && !o.negotiation_outcome && <NegotiatePanel offerId={o.id} ar={ar} onDone={load} />}
              {o.negotiation_outcome && (
                <div className="mb-3 rounded-md border border-emerald-400/30 bg-emerald-400/5 p-3 text-xs text-cream/85">
                  <div className="font-semibold text-emerald-300 mb-1 inline-flex items-center gap-1"><Handshake className="h-3.5 w-3.5" /> {ar ? "نتيجة التفاوض" : "Negotiation outcome"} — {o.negotiation_outcome.result}</div>
                  <p className="whitespace-pre-wrap">{ar ? o.negotiation_outcome.reply_ar : o.negotiation_outcome.reply_en}</p>
                  <p className="mt-1 opacity-80"><span className="text-emerald-300 font-semibold">{ar ? "شرح: " : "Why: "}</span>{ar ? o.negotiation_outcome.explanation_ar : o.negotiation_outcome.explanation_en}</p>
                  <p className="mt-1 text-gold">{ar ? "درجة مهارة التفاوض: " : "Negotiation skill score: "}{o.negotiation_outcome.skill_score}/100</p>
                </div>
              )}
              {o.status === "pending" && (
                <div className="flex gap-2">
                  <button onClick={() => handleAccept(o.id)} disabled={busy === o.id} className="inline-flex items-center gap-1 rounded-md bg-gold px-4 py-2 text-xs font-semibold text-navy-deep hover:bg-gold-soft disabled:opacity-50"><CheckCircle2 className="h-3.5 w-3.5" />{busy === o.id ? t.processing : t.accept}</button>
                  <button onClick={() => handleDecline(o.id)} className="rounded-md border border-border/60 px-4 py-2 text-xs text-cream hover:border-red-400 hover:text-red-400">{t.decline}</button>
                </div>
              )}
              {o.status === "accepted" && o.contract_id && (
                <div className="flex gap-2">
                  <Link to="/contract/$id" params={{ id: o.contract_id }} className="inline-flex items-center gap-1 rounded-md border border-gold/40 px-4 py-2 text-xs font-semibold text-gold hover:bg-gold hover:text-navy-deep transition"><FileSignature className="h-3.5 w-3.5" />{t.viewContract}</Link>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function NegotiatePanel({ offerId, ar, onDone }: { offerId: string; ar: boolean; onDone: () => void }) {
  const negotiate = useServerFn(negotiateOffer);
  const [busy, setBusy] = useState<string | null>(null);
  const options: { key: "higher_salary" | "flexible_hours" | "training_allowance"; ar: string; en: string }[] = [
    { key: "higher_salary", ar: "طلب راتب أعلى بنسبة 15%", en: "Ask for a 15% higher salary" },
    { key: "flexible_hours", ar: "طلب ساعات عمل مرنة", en: "Request flexible hours" },
    { key: "training_allowance", ar: "طلب بدل تدريب سنوي", en: "Request annual training allowance" },
  ];
  async function pick(k: typeof options[number]["key"]) {
    setBusy(k);
    try { await negotiate({ data: { offerId, strategy: k, language: ar ? "ar" : "en" } }); onDone(); }
    catch (e) { toast.error((e as Error).message); }
    finally { setBusy(null); }
  }
  return (
    <div className="mb-3 rounded-md border border-gold/30 bg-gold/5 p-3">
      <div className="text-xs text-gold font-semibold inline-flex items-center gap-1 mb-2"><Handshake className="h-3.5 w-3.5" /> {ar ? "تفاوض قبل القبول (اختر واحداً)" : "Negotiate before accepting (pick one)"}</div>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button key={o.key} onClick={() => pick(o.key)} disabled={busy !== null} className="rounded-md border border-border/60 px-3 py-1.5 text-xs text-cream hover:border-gold disabled:opacity-50 inline-flex items-center gap-1">
            {busy === o.key && <Loader2 className="h-3 w-3 animate-spin" />}
            {ar ? o.ar : o.en}
          </button>
        ))}
      </div>
    </div>
  );
}
