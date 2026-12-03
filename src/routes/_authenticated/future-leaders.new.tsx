import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toastAiError } from "@/lib/ai-errors";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { flCreateCompany } from "@/lib/fl.functions";
import { useLang } from "@/i18n/LanguageProvider";
import { ArrowLeft, ArrowRight, Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/future-leaders/new")({
  head: () => ({ meta: [{ title: "Create your startup — BMK Future Leaders" }] }),
  component: NewCompanyPage,
});

const INDUSTRY_OPTIONS = [
  { en: "Coffee Shop", ar: "مقهى", emoji: "☕" },
  { en: "Online Store", ar: "متجر إلكتروني", emoji: "🛍️" },
  { en: "Fashion Brand", ar: "علامة أزياء", emoji: "👕" },
  { en: "Gaming Store", ar: "متجر ألعاب", emoji: "🎮" },
  { en: "Restaurant", ar: "مطعم", emoji: "🍔" },
  { en: "Tech Startup", ar: "شركة تقنية", emoji: "💻" },
  { en: "Marketing Agency", ar: "وكالة تسويق", emoji: "📣" },
  { en: "Photography Studio", ar: "استوديو تصوير", emoji: "📸" },
  { en: "Construction", ar: "مقاولات", emoji: "🏗️" },
  { en: "Digital Products", ar: "منتجات رقمية", emoji: "🧩" },
  { en: "EdTech", ar: "تعليم وتقنية", emoji: "🎓" },
  { en: "Fitness", ar: "لياقة بدنية", emoji: "🏋️" },
];

const COLORS = ["#D4AF37", "#3B82F6", "#22C55E", "#EF4444", "#A855F7", "#F97316", "#06B6D4", "#EC4899"];

function NewCompanyPage() {
  const { lang } = useLang(); const ar = lang === "ar";
  const navigate = useNavigate();
  const create = useServerFn(flCreateCompany);
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState(INDUSTRY_OPTIONS[0].en);
  const [color, setColor] = useState(COLORS[0]);
  const [mission, setMission] = useState("");
  const [busy, setBusy] = useState(false);

  const Arrow = ar ? ArrowLeft : ArrowRight;

  async function submit() {
    if (!name.trim() || name.trim().length < 2) {
      toast.error(ar ? "اختر اسماً مناسباً للشركة" : "Pick a real name");
      return;
    }
    setBusy(true);
    try {
      const r = await create({ data: { name: name.trim(), industry, brand_color: color, mission: mission.trim() || undefined } });
      toast.success(ar ? "تم إطلاق شركتك! 🎉" : "Your startup is live! 🎉");
      navigate({ to: "/future-leaders/$companyId", params: { companyId: r.id } });
    } catch (e) {
      toastAiError(e, lang, () => submit());
    } finally { setBusy(false); }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <Link to="/future-leaders" className="text-cream/60 hover:text-gold text-sm inline-flex items-center gap-1 mb-4"><Arrow className="h-3.5 w-3.5" /> {ar ? "العودة" : "Back"}</Link>

      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/10 border border-gold/30 text-gold text-xs font-mono mb-3">
        <Sparkles className="h-3.5 w-3.5" /> {ar ? "أنشئ شركتك" : "Found a startup"}
      </div>
      <h1 className="font-display text-3xl text-cream mb-2">{ar ? "ما اسم شركتك؟" : "What's your company called?"}</h1>
      <p className="text-cream/60 text-sm mb-8">{ar ? "كل شركة عظيمة بدأت باسم وقرار. سيبدأ رصيدك النقدي بـ $10,000." : "Every great company starts with a name and a decision. You'll start with $10,000 in cash."}</p>

      <div className="space-y-6">
        <div>
          <label className="text-cream text-sm mb-1.5 block">{ar ? "اسم الشركة" : "Company name"}</label>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className="w-full px-3 py-2.5 rounded-md bg-bmk-blue/40 border border-gold/30 text-cream" placeholder={ar ? "مثلاً: Brew Lab" : "e.g. Brew Lab"} />
        </div>

        <div>
          <label className="text-cream text-sm mb-1.5 block">{ar ? "نوع الشركة" : "Industry"}</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {INDUSTRY_OPTIONS.map((o) => (
              <button key={o.en} type="button" onClick={() => setIndustry(o.en)} className={`text-start px-3 py-2.5 rounded-md border text-sm transition ${industry === o.en ? "bg-gold/20 border-gold text-gold" : "bg-card/40 border-gold/20 text-cream/80 hover:border-gold/50"}`}>
                <span className="mr-2 text-base">{o.emoji}</span>{ar ? o.ar : o.en}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-cream text-sm mb-1.5 block">{ar ? "لون العلامة" : "Brand color"}</label>
          <div className="flex flex-wrap gap-2">
            {COLORS.map((c) => (
              <button key={c} type="button" onClick={() => setColor(c)} className={`h-10 w-10 rounded-md border-2 transition ${color === c ? "border-cream scale-110" : "border-transparent"}`} style={{ background: c }} aria-label={c} />
            ))}
          </div>
        </div>

        <div>
          <label className="text-cream text-sm mb-1.5 block">{ar ? "رسالة الشركة (اختياري)" : "Mission (optional)"}</label>
          <textarea value={mission} onChange={(e) => setMission(e.target.value)} maxLength={280} rows={3} className="w-full px-3 py-2 rounded-md bg-bmk-blue/40 border border-gold/30 text-cream text-sm" placeholder={ar ? "لماذا توجد شركتك؟" : "Why does your company exist?"} />
        </div>

        <div className="rounded-xl border border-gold/30 bg-card/40 p-5 flex items-center gap-4">
          <div className="h-14 w-14 rounded-lg flex items-center justify-center font-display text-2xl text-bmk-blue" style={{ background: color }}>{(name.trim()[0] ?? "?").toUpperCase()}</div>
          <div>
            <div className="font-display text-cream text-lg">{name.trim() || (ar ? "اسم شركتك" : "Your company")}</div>
            <div className="text-cream/60 text-xs">{INDUSTRY_OPTIONS.find((o) => o.en === industry)?.[ar ? "ar" : "en"]} • $10,000 • {ar ? "السمعة" : "Rep"} 50</div>
          </div>
        </div>

        <button onClick={submit} disabled={busy} className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-gold text-bmk-blue font-semibold py-3 hover:opacity-90 disabled:opacity-50">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} {ar ? "أطلق الشركة 🚀" : "Launch the company 🚀"}
        </button>
      </div>
    </div>
  );
}
