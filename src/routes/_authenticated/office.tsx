import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getActiveWorkspace } from "@/lib/active-workspace";
import { useLang } from "@/i18n/LanguageProvider";
import { Monitor, Calendar, Users, ClipboardCheck, ArrowRight, ArrowLeft, Loader2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/office")({
  head: () => ({ meta: [{ title: "المكتب الرقمي — BMK" }] }),
  component: OfficeLanding,
});

function OfficeLanding() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const Arrow = ar ? ArrowLeft : ArrowRight;

  useEffect(() => {
    let cancelled = false;
    setChecking(true);
    setLoadError(false);
    (async () => {
      const { data: u, error } = await supabase.auth.getUser();
      if (error || !u.user) throw new Error("Could not identify user");
      const sessionId = await getActiveWorkspace(u.user.id);
      if (cancelled) return;
      if (sessionId) {
        await navigate({ to: "/workspace/$id", params: { id: sessionId }, replace: true });
        return;
      }
      setChecking(false);
    })().catch(() => {
      if (cancelled) return;
      setLoadError(true);
      setChecking(false);
    });
    return () => { cancelled = true; };
  }, [attempt, navigate]);

  if (loadError) {
    return (
      <div role="alert" className="mx-auto max-w-4xl px-4 py-12">
        <p>{ar ? "تعذر التحقق من جلسة المكتب الرقمي." : "Could not check your Digital Office session."}</p>
        <button type="button" className="mt-2 text-gold underline" onClick={() => setAttempt((n) => n + 1)}>
          {ar ? "إعادة المحاولة" : "Retry"}
        </button>
      </div>
    );
  }

  if (checking) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-gold" />
      </div>
    );
  }

  const t = ar
    ? {
        title: "المكتب الرقمي",
        subtitle: "يوم عمل افتراضي متكامل: جدول يومي، اجتماعات أسبوعية، تقييمات أداء، ومهام حقيقية داخل شركة افتراضية.",
        cta: "عرض عروض العمل الافتراضية",
        featTitle: "ماذا يحدث داخل المكتب؟",
        f1: "جدول يومي مولّد بالذكاء الاصطناعي",
        f2: "اجتماعات أسبوعية مع ملخص وقرارات",
        f3: "تقييم أداء دوري بمخرجات موثّقة",
      }
    : {
        title: "Digital Office",
        subtitle: "A complete virtual workday: daily schedule, weekly meetings, performance reviews, and real tasks inside a virtual company.",
        cta: "View virtual offers",
        featTitle: "What happens inside the office?",
        f1: "AI-generated daily schedule",
        f2: "Weekly meetings with summary & actions",
        f3: "Periodic performance reviews with verifiable outcomes",
      };

  return (
    <div className="mx-auto max-w-4xl px-4 lg:px-8 py-12">
      <div className="flex items-center gap-3 mb-6">
        <Monitor className="h-7 w-7 text-gold" />
        <h1 className="font-display text-3xl font-bold text-cream">{t.title}</h1>
      </div>
      <p className="text-cream/70 text-base mb-8 max-w-2xl">{t.subtitle}</p>

      <div className="grid sm:grid-cols-3 gap-3 mb-8">
        {[
          { icon: Calendar, label: t.f1 },
          { icon: Users, label: t.f2 },
          { icon: ClipboardCheck, label: t.f3 },
        ].map(({ icon: Icon, label }, i) => (
          <div key={i} className="rounded-xl border border-cream/10 bg-navy/40 p-4">
            <Icon className="h-5 w-5 text-gold mb-2" />
            <p className="text-cream/85 text-sm">{label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-gold/40 bg-gradient-to-br from-gold/10 to-navy-deep p-6">
        <h2 className="font-display text-xl text-cream mb-2">{t.featTitle}</h2>
        <p className="text-cream/70 text-sm mb-4">
          {ar
            ? "لا توجد جلسة عمل نشطة حالياً. اقبل عرضاً افتراضياً لبدء أول يوم عمل."
            : "You don't have an active workspace session yet. Accept a virtual offer to start your first day."}
        </p>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/virtual-offers"
            className="inline-flex items-center gap-2 rounded-md bg-gold px-5 py-2.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft"
          >
            {t.cta} <Arrow className="h-4 w-4" />
          </Link>
          <Link
            to="/workspace"
            className="inline-flex items-center gap-2 rounded-md border border-border/60 px-5 py-2.5 text-sm text-cream hover:border-gold"
          >
            {ar ? "جلساتي السابقة" : "My sessions"}
          </Link>
        </div>
      </div>
    </div>
  );
}
