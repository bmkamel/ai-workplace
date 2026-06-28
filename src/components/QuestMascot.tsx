import { useEffect, useMemo, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Sparkles, X, ChevronRight, Flame, Star, Trophy, Target } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";

type Quest = {
  match: (path: string) => boolean;
  tipAr: string;
  tipEn: string;
  cta: { to: string; ar: string; en: string };
  xp: number;
};

const QUESTS: Quest[] = [
  {
    match: (p) => p === "/" || p === "/dashboard",
    tipAr: "ابدأ يومك بمهمة سريعة في سطح المكتب الافتراضي واكسب +50 XP",
    tipEn: "Kick off the day with a quick virtual workspace task — earn +50 XP",
    cta: { to: "/dashboard", ar: "افتح لوحة التحكم", en: "Open dashboard" },
    xp: 50,
  },
  {
    match: (p) => p.startsWith("/virtual-jobs"),
    tipAr: "اختر وظيفة تناسب مستواك وابدأ مقابلة الذكاء الاصطناعي",
    tipEn: "Pick a role that matches your level and start an AI interview",
    cta: { to: "/virtual-jobs", ar: "ابدأ مقابلة", en: "Start interview" },
    xp: 150,
  },
  {
    match: (p) => p.startsWith("/interview"),
    tipAr: "جاوب بأمثلة من تجاربك. الأسئلة معايرة لمستوى الوظيفة فعلًا.",
    tipEn: "Answer with concrete examples — questions are calibrated to the role.",
    cta: { to: "/virtual-jobs", ar: "وظائف أخرى", en: "More jobs" },
    xp: 150,
  },
  {
    match: (p) => p.startsWith("/academies") || p.startsWith("/academy"),
    tipAr: "أكمل درس واحد فقط اليوم للحفاظ على سلسلة التعلم 🔥",
    tipEn: "Finish just one lesson today to keep your streak alive 🔥",
    cta: { to: "/academies", ar: "تصفّح الأكاديميات", en: "Browse academies" },
    xp: 80,
  },
  {
    match: (p) => p.startsWith("/workspace"),
    tipAr: "أنجز ٣ مهام يومية لفتح شارة 'موظف اليوم'",
    tipEn: "Complete 3 daily tasks to unlock the 'Employee of the Day' badge",
    cta: { to: "/dashboard", ar: "مهامي", en: "My tasks" },
    xp: 200,
  },
];

const DEFAULT_QUEST: Quest = {
  match: () => true,
  tipAr: "تابع رحلتك المهنية. كل مرحلة تكسبك خبرة موثّقة وشهادة قابلة للتحقق.",
  tipEn: "Continue your journey. Every stage earns verifiable experience.",
  cta: { to: "/journey", ar: "اعرض الرحلة", en: "View journey" },
  xp: 100,
};

export function QuestMascot() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(true);
  const [streak, setStreak] = useState(1);

  // Hide on auth/onboarding/journey itself
  const hidden =
    path.startsWith("/auth") || path.startsWith("/onboarding") || path.startsWith("/journey");

  // Daily streak counter (purely local, motivational)
  useEffect(() => {
    try {
      const today = new Date().toISOString().slice(0, 10);
      const last = window.localStorage.getItem("bmk.streak.date");
      const count = parseInt(window.localStorage.getItem("bmk.streak.count") || "0", 10) || 0;
      if (last === today) {
        setStreak(count || 1);
      } else {
        const y = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        const next = last === y ? count + 1 : 1;
        window.localStorage.setItem("bmk.streak.date", today);
        window.localStorage.setItem("bmk.streak.count", String(next));
        setStreak(next);
      }
    } catch {
      /* ignore */
    }
  }, []);

  const quest = useMemo(() => QUESTS.find((q) => q.match(path)) ?? DEFAULT_QUEST, [path]);

  if (hidden) return null;

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-5 end-5 z-40 w-14 h-14 rounded-full bg-gradient-to-br from-gold to-amber-500 shadow-xl flex items-center justify-center hover:scale-105 transition-transform"
        aria-label={ar ? "افتح المرشد" : "Open coach"}
      >
        <Sparkles className="w-6 h-6 text-navy" />
        <span className="absolute -top-1 -end-1 bg-rose-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
          1
        </span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-5 end-5 z-40 w-[320px] max-w-[calc(100vw-2rem)] rounded-2xl border border-gold/40 bg-navy/95 backdrop-blur shadow-2xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-gold/20 to-amber-500/10 border-b border-gold/30">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-gold flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-navy" />
          </div>
          <span className="text-sm font-semibold text-cream">
            {ar ? "مرشد BMK" : "BMK Coach"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs text-gold font-medium" title={ar ? "سلسلة الأيام" : "Daily streak"}>
            <Flame className="w-3.5 h-3.5" /> {streak}
          </span>
          <button onClick={() => setOpen(false)} className="text-cream/60 hover:text-cream" aria-label="close">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-start gap-2">
          <Target className="w-4 h-4 text-gold shrink-0 mt-0.5" />
          <p className="text-sm text-cream leading-relaxed">{ar ? quest.tipAr : quest.tipEn}</p>
        </div>

        <Link
          to={quest.cta.to as never}
          className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-gold text-navy text-sm font-semibold hover:bg-gold/90 transition-colors"
        >
          <span className="inline-flex items-center gap-1.5">
            <Trophy className="w-4 h-4" />
            {ar ? quest.cta.ar : quest.cta.en}
          </span>
          <span className="inline-flex items-center gap-1 text-xs">
            +{quest.xp} <Star className="w-3 h-3" />
            <ChevronRight className="w-4 h-4 rtl:rotate-180" />
          </span>
        </Link>

        <Link
          to="/journey"
          className="block text-center text-[11px] text-cream/60 hover:text-gold underline underline-offset-4"
        >
          {ar ? "عرض رحلتي الكاملة" : "View my full journey"}
        </Link>
      </div>
    </div>
  );
}
