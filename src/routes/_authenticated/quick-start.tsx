import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useLang } from "@/i18n/LanguageProvider";
import { CheckCircle2, Sparkles, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/_authenticated/quick-start")({
  head: () => ({ meta: [{ title: "Quick Start — BMK" }] }),
  component: QuickStart,
});

function QuickStart() {
  const { lang } = useLang(); const ar = lang === "ar";
  const navigate = useNavigate();
  const [step, setStep] = useState(0);

  const steps = [
    {
      en: "Welcome to BMK", ar: "أهلاً بك في BMK",
      desc_en: "In under 5 minutes you'll join a virtual company, take an AI interview, and start your first day of work.",
      desc_ar: "خلال أقل من 5 دقائق ستلتحق بشركة افتراضية، تجري مقابلة بالذكاء الاصطناعي، وتبدأ أول يوم عمل.",
      cta_en: "Start", cta_ar: "ابدأ", target: null,
    },
    {
      en: "1 — Pick a job", ar: "1 — اختر وظيفة",
      desc_en: "Choose a virtual position that matches your career goal.",
      desc_ar: "اختر وظيفة افتراضية تناسب هدفك المهني.",
      cta_en: "Browse Jobs", cta_ar: "تصفح الوظائف", target: "/virtual-jobs",
    },
    {
      en: "2 — AI Interview", ar: "2 — مقابلة بالذكاء الاصطناعي",
      desc_en: "Text, voice, or video — your choice. The AI scores you against the job requirements.",
      desc_ar: "نصاً أو صوتاً أو فيديو — اختيارك. الذكاء الاصطناعي يقيّمك مقابل متطلبات الوظيفة.",
      cta_en: "Go to my Applications", cta_ar: "طلباتي", target: "/applications",
    },
    {
      en: "3 — Sign your contract", ar: "3 — وقّع عقدك",
      desc_en: "Accept the offer and digitally sign your employment contract.",
      desc_ar: "اقبل العرض ووقّع عقد العمل رقمياً.",
      cta_en: "View Contracts", cta_ar: "العقود", target: "/contracts",
    },
    {
      en: "4 — Your virtual desk", ar: "4 — مكتبك الافتراضي",
      desc_en: "Daily tasks, emails from your manager, ERP screens — everything a real accountant uses.",
      desc_ar: "مهام يومية، إيميلات من مديرك، شاشات ERP — كل ما يستخدمه المحاسب الحقيقي.",
      cta_en: "Open Workspace", cta_ar: "افتح المكتب", target: "/workspace",
    },
    {
      en: "5 — Earn your transcript", ar: "5 — اكسب خبرتك المهنية",
      desc_en: "Every action is logged into a verifiable career transcript and certificate.",
      desc_ar: "كل فعل يُسجّل في كشف خبرة مهني قابل للتحقق + شهادة.",
      cta_en: "See Transcript", cta_ar: "كشف الخبرة", target: "/transcript",
    },
  ];

  const s = steps[step];
  const last = step === steps.length - 1;

  function next() {
    if (s.target) navigate({ to: s.target });
    else setStep((x) => Math.min(x + 1, steps.length - 1));
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10">
      <div className="max-w-2xl w-full rounded-2xl border border-gold/30 bg-card/40 p-8 text-center">
        <Sparkles className="h-10 w-10 text-gold mx-auto mb-3" />
        <div className="flex justify-center gap-1.5 mb-5">
          {steps.map((_, i) => (
            <div key={i} className={`h-1.5 w-8 rounded-full ${i <= step ? "bg-gold" : "bg-cream/15"}`} />
          ))}
        </div>
        <h1 className="font-display text-3xl text-cream mb-2">{ar ? s.ar : s.en}</h1>
        <p className="text-cream/70 max-w-md mx-auto mb-6">{ar ? s.desc_ar : s.desc_en}</p>

        <div className="flex items-center justify-center gap-3">
          {step > 0 && !last && (
            <button onClick={() => setStep((x) => x + 1)} className="text-cream/60 text-sm hover:text-cream">
              {ar ? "تخطّي" : "Skip"}
            </button>
          )}
          <button onClick={next} className="rounded-xl bg-gold px-6 py-3 text-navy-deep font-semibold inline-flex items-center gap-2">
            {ar ? s.cta_ar : s.cta_en} <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {last && (
          <Link to="/dashboard" className="block mt-6 text-cream/50 text-sm hover:text-gold inline-flex items-center gap-1">
            <CheckCircle2 className="h-4 w-4" />{ar ? "تم — اذهب للوحة" : "Done — go to Dashboard"}
          </Link>
        )}
      </div>
    </div>
  );
}
