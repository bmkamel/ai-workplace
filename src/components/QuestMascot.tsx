import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Sparkles,
  X,
  ChevronRight,
  Flame,
  Star,
  Trophy,
  Target,
  CheckCircle2,
  Circle,
  ListChecks,
  Lightbulb,
  Gift,
} from "lucide-react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { useLang } from "@/i18n/LanguageProvider";
import { awardQuestXP } from "@/lib/quests.functions";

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

type DailyTask = {
  key: string;
  ar: string;
  en: string;
  to: string;
  xp: number;
};

const DAILY_TASKS: DailyTask[] = [
  {
    key: "open_dashboard",
    ar: "تفقّد لوحة التحكم وتقدّم رحلتك",
    en: "Check the dashboard & journey progress",
    to: "/dashboard",
    xp: 20,
  },
  {
    key: "read_policy",
    ar: "اقرأ سياسة شركة واحدة (مثل: صرف فاتورة)",
    en: "Read one company policy (e.g. Invoice Payment)",
    to: "/policies",
    xp: 30,
  },
  {
    key: "mini_challenge",
    ar: "حل تحدٍّ مصغّر واحد (IFRS أو قيد محاسبي)",
    en: "Solve one mini challenge (IFRS or a journal entry)",
    to: "/challenges",
    xp: 50,
  },
  {
    key: "workspace_task",
    ar: "أنجز مهمة في سطح المكتب الافتراضي",
    en: "Knock out a virtual workspace task",
    to: "/dashboard",
    xp: 60,
  },
];

const DAILY_BONUS_XP = 100;
const REMINDER_MS = 5 * 60 * 1000; // 5 minutes

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function loadDoneSet(): Set<string> {
  try {
    const raw = window.localStorage.getItem(`bmk.daily.${todayKey()}`);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as string[]);
  } catch {
    return new Set();
  }
}

function saveDoneSet(s: Set<string>) {
  try {
    window.localStorage.setItem(`bmk.daily.${todayKey()}`, JSON.stringify([...s]));
  } catch {
    /* ignore */
  }
}

export function QuestMascot() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(true);
  const [streak, setStreak] = useState(1);
  const [tab, setTab] = useState<"tip" | "tasks">("tasks");
  const [done, setDone] = useState<Set<string>>(() =>
    typeof window === "undefined" ? new Set() : loadDoneSet(),
  );
  const [bonusClaimed, setBonusClaimed] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const award = useServerFn(awardQuestXP);

  // Hide on auth/onboarding/journey itself
  const hidden =
    path.startsWith("/auth") || path.startsWith("/onboarding") || path.startsWith("/journey");

  // Daily streak counter (purely local, motivational)
  useEffect(() => {
    try {
      const today = todayKey();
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
      setBonusClaimed(
        window.localStorage.getItem(`bmk.daily.bonus.${today}`) === "1",
      );
    } catch {
      /* ignore */
    }
  }, []);

  // Gentle reminder — if some tasks still pending, nudge once after inactivity.
  const remindedRef = useRef(false);
  useEffect(() => {
    if (hidden || remindedRef.current) return;
    const remaining = DAILY_TASKS.length - done.size;
    if (remaining <= 0) return;
    const t = window.setTimeout(() => {
      remindedRef.current = true;
      setOpen(true);
      setTab("tasks");
      toast(ar ? "تذكير لطيف ✨" : "Gentle reminder ✨", {
        description: ar
          ? `لديك ${remaining} مهمة يومية بانتظارك — أنهِها واكسب مكافأة +${DAILY_BONUS_XP} XP`
          : `You still have ${remaining} daily tasks — finish them for a +${DAILY_BONUS_XP} XP bonus`,
      });
    }, REMINDER_MS);
    return () => window.clearTimeout(t);
  }, [hidden, done, ar]);

  const claimBonus = useCallback(async () => {
    if (bonusClaimed) return;
    try {
      await award({
        data: {
          stageKey: "daily",
          amount: DAILY_BONUS_XP,
          reason: `daily:bonus:${todayKey()}`,
        },
      });
      window.localStorage.setItem(`bmk.daily.bonus.${todayKey()}`, "1");
      setBonusClaimed(true);
      toast.success(ar ? "أحسنت! 🏆" : "Amazing! 🏆", {
        description: ar
          ? `أكملت كل المهام اليومية — +${DAILY_BONUS_XP} XP إضافية`
          : `All daily tasks done — bonus +${DAILY_BONUS_XP} XP awarded`,
      });
    } catch {
      /* silent — will retry next time */
    }
  }, [award, ar, bonusClaimed]);

  const completeTask = useCallback(
    async (task: DailyTask) => {
      if (done.has(task.key) || pending) return;
      setPending(task.key);
      try {
        const res = await award({
          data: {
            stageKey: "daily",
            amount: task.xp,
            reason: `daily:${task.key}:${todayKey()}`,
          },
        });
        const next = new Set(done);
        next.add(task.key);
        setDone(next);
        saveDoneSet(next);
        if (res?.awarded) {
          toast.success(ar ? `+${task.xp} XP` : `+${task.xp} XP`, {
            description: ar ? task.ar : task.en,
          });
        }
        if (next.size === DAILY_TASKS.length) {
          await claimBonus();
        }
      } catch (e) {
        toast.error(ar ? "تعذّر حفظ الإنجاز" : "Could not save", {
          description: e instanceof Error ? e.message : undefined,
        });
      } finally {
        setPending(null);
      }
    },
    [award, ar, done, pending, claimBonus],
  );

  const quest = useMemo(() => QUESTS.find((q) => q.match(path)) ?? DEFAULT_QUEST, [path]);
  const remaining = DAILY_TASKS.length - done.size;
  const allDone = remaining === 0;

  if (hidden) return null;

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-5 end-5 z-40 w-14 h-14 rounded-full bg-gradient-to-br from-gold to-amber-500 shadow-xl flex items-center justify-center hover:scale-105 transition-transform"
        aria-label={ar ? "افتح المرشد" : "Open coach"}
      >
        <Sparkles className="w-6 h-6 text-navy" />
        {remaining > 0 && (
          <span className="absolute -top-1 -end-1 bg-rose-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
            {remaining}
          </span>
        )}
      </button>
    );
  }

  return (
    <div className="fixed bottom-5 end-5 z-40 w-[340px] max-w-[calc(100vw-2rem)] rounded-2xl border border-gold/40 bg-navy/95 backdrop-blur shadow-2xl overflow-hidden">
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
          <span
            className="inline-flex items-center gap-1 text-xs text-gold font-medium"
            title={ar ? "سلسلة الأيام" : "Daily streak"}
          >
            <Flame className="w-3.5 h-3.5" /> {streak}
          </span>
          <button
            onClick={() => setOpen(false)}
            className="text-cream/60 hover:text-cream"
            aria-label="close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex border-b border-gold/20 text-xs">
        <button
          onClick={() => setTab("tasks")}
          className={`flex-1 py-2 inline-flex items-center justify-center gap-1.5 transition-colors ${
            tab === "tasks" ? "text-gold bg-gold/10" : "text-cream/60 hover:text-cream"
          }`}
        >
          <ListChecks className="w-3.5 h-3.5" />
          {ar ? "مهام اليوم" : "Daily tasks"}
          {remaining > 0 && (
            <span className="ms-1 bg-rose-500/90 text-white rounded-full px-1.5 text-[10px]">
              {remaining}
            </span>
          )}
        </button>
        <button
          onClick={() => setTab("tip")}
          className={`flex-1 py-2 inline-flex items-center justify-center gap-1.5 transition-colors ${
            tab === "tip" ? "text-gold bg-gold/10" : "text-cream/60 hover:text-cream"
          }`}
        >
          <Lightbulb className="w-3.5 h-3.5" />
          {ar ? "نصيحة" : "Tip"}
        </button>
      </div>

      {tab === "tip" ? (
        <div className="p-4 space-y-3">
          <div className="flex items-start gap-2">
            <Target className="w-4 h-4 text-gold shrink-0 mt-0.5" />
            <p className="text-sm text-cream leading-relaxed">
              {ar ? quest.tipAr : quest.tipEn}
            </p>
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
      ) : (
        <div className="p-3 space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] text-cream/60">
              {ar
                ? `أنجزت ${done.size} من ${DAILY_TASKS.length}`
                : `${done.size} of ${DAILY_TASKS.length} done`}
            </span>
            <span className="text-[11px] text-gold inline-flex items-center gap-1">
              <Gift className="w-3 h-3" /> +{DAILY_BONUS_XP} XP
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-cream/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-gold to-amber-500 transition-all"
              style={{ width: `${(done.size / DAILY_TASKS.length) * 100}%` }}
            />
          </div>

          <ul className="space-y-1.5 pt-1">
            {DAILY_TASKS.map((t) => {
              const isDone = done.has(t.key);
              const isPending = pending === t.key;
              return (
                <li
                  key={t.key}
                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs ${
                    isDone
                      ? "border-emerald-500/30 bg-emerald-500/5"
                      : "border-cream/10 bg-cream/[0.03] hover:border-gold/30"
                  }`}
                >
                  <button
                    onClick={() => completeTask(t)}
                    disabled={isDone || isPending}
                    className="shrink-0 disabled:opacity-100"
                    aria-label={ar ? "إنجاز المهمة" : "Mark as done"}
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Circle
                        className={`w-4 h-4 ${isPending ? "animate-pulse text-gold" : "text-cream/50 hover:text-gold"}`}
                      />
                    )}
                  </button>
                  <Link
                    to={t.to as never}
                    className={`flex-1 truncate ${isDone ? "line-through text-cream/50" : "text-cream"}`}
                  >
                    {ar ? t.ar : t.en}
                  </Link>
                  <span className="text-[10px] text-gold/90 font-semibold">
                    +{t.xp}
                  </span>
                </li>
              );
            })}
          </ul>

          {allDone && !bonusClaimed && (
            <button
              onClick={claimBonus}
              className="w-full mt-1 px-3 py-2 rounded-lg bg-gold text-navy text-xs font-bold hover:bg-gold/90 inline-flex items-center justify-center gap-1.5"
            >
              <Gift className="w-3.5 h-3.5" />
              {ar ? `استلم مكافأة +${DAILY_BONUS_XP} XP` : `Claim +${DAILY_BONUS_XP} XP bonus`}
            </button>
          )}
          {allDone && bonusClaimed && (
            <p className="text-center text-[11px] text-emerald-400 pt-1">
              {ar ? "أنجزت كل مهام اليوم 🎉 عُد غدًا!" : "All done for today 🎉 see you tomorrow!"}
            </p>
          )}

          <Link
            to="/journey"
            className="block text-center text-[11px] text-cream/60 hover:text-gold underline underline-offset-4 pt-1"
          >
            {ar ? "عرض رحلتي الكاملة" : "View my full journey"}
          </Link>
        </div>
      )}
    </div>
  );
}
