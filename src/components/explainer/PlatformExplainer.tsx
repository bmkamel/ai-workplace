import { useEffect, useMemo, useRef, useState } from "react";
import {
  Play, Pause, Volume2, VolumeX, SkipBack, SkipForward,
  Sparkles, TrendingDown, Briefcase, Brain, GraduationCap,
  Boxes, Coffee, Wrench, Award, Rocket,
} from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { CHAPTERS } from "@/data/explainer-script";
import timings from "@/data/explainer-timings.json";
import arAudio from "@/assets/explainer-ar.mp3.asset.json";
import enAudio from "@/assets/explainer-en.mp3.asset.json";

const ICONS = [Sparkles, TrendingDown, Briefcase, Brain, GraduationCap, Boxes, Coffee, Wrench, Award, Rocket];

const ERP_LOGOS = ["SAP S/4HANA", "Oracle Fusion", "Dynamics 365", "Odoo", "NetSuite", "Workday", "Sage", "QuickBooks"];

function fmt(t: number) {
  if (!Number.isFinite(t)) return "0:00";
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function PlatformExplainer() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const audioSrc = ar ? arAudio.url : enAudio.url;
  const chapterTimings = (ar ? timings.ar.chapters : timings.en.chapters) as { id: string; startAt: number; duration: number }[];
  const total = ar ? timings.ar.total : timings.en.total;

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);

  const activeIdx = useMemo(() => {
    let idx = 0;
    for (let i = 0; i < chapterTimings.length; i++) {
      if (time >= chapterTimings[i].startAt) idx = i;
    }
    return idx;
  }, [time, chapterTimings]);

  // Reset when language changes
  useEffect(() => {
    setTime(0);
    setPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [lang]);

  function toggle() {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) { a.play().then(() => setPlaying(true)).catch(() => {}); }
    else { a.pause(); setPlaying(false); }
  }

  function jumpTo(idx: number) {
    const a = audioRef.current;
    if (!a) return;
    const start = chapterTimings[idx]?.startAt ?? 0;
    a.currentTime = start + 0.01;
    setTime(start);
    if (a.paused) a.play().then(() => setPlaying(true)).catch(() => {});
  }

  function seek(pct: number) {
    const a = audioRef.current;
    if (!a) return;
    const t = Math.max(0, Math.min(total, pct * total));
    a.currentTime = t;
    setTime(t);
  }

  const chapter = CHAPTERS[activeIdx];
  const chapterEl = chapterTimings[activeIdx];
  const localProgress = chapterEl
    ? Math.max(0, Math.min(1, (time - chapterEl.startAt) / Math.max(0.5, chapterEl.duration)))
    : 0;

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-gold/30 bg-gradient-to-br from-navy-deep via-navy to-navy-deep shadow-2xl">
      {/* Stage */}
      <div className="relative aspect-video w-full overflow-hidden">
        {/* Ambient glow */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 -start-24 h-72 w-72 rounded-full bg-gold/15 blur-3xl" />
          <div className="absolute -bottom-24 -end-24 h-72 w-72 rounded-full bg-blue-500/15 blur-3xl" />
        </div>

        {/* Scene */}
        <div key={chapter.id} className="absolute inset-0 flex flex-col items-center justify-center p-6 sm:p-10 text-center animate-fade-in">
          <ExplainerScene idx={activeIdx} progress={localProgress} ar={ar} />
        </div>

        {/* Chapter label overlay */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-deep/95 via-navy-deep/70 to-transparent p-4 sm:p-6">
          <div className="mx-auto max-w-4xl">
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-gold/80">
              {ar ? "الفصل" : "Chapter"} {activeIdx + 1} / {CHAPTERS.length}
            </div>
            <h3 className="mt-1 text-lg font-bold text-cream sm:text-2xl">{chapter.title[lang]}</h3>
            <p className="mt-1 text-xs text-cream/70 sm:text-sm">{chapter.subtitle[lang]}</p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="border-t border-gold/20 bg-navy-deep/80 p-3 sm:p-4">
        {/* Progress */}
        <button
          type="button"
          onClick={(e) => {
            const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
            const x = e.clientX - rect.left;
            const pct = ar ? 1 - x / rect.width : x / rect.width;
            seek(pct);
          }}
          className="group relative block h-2 w-full overflow-hidden rounded-full bg-cream/10"
          aria-label={ar ? "شريط التقدم" : "Progress"}
        >
          {/* chapter dividers */}
          {chapterTimings.map((c, i) => (
            <div
              key={i}
              className="absolute top-0 h-full w-px bg-gold/40"
              style={{ [ar ? "right" : "left"]: `${(c.startAt / total) * 100}%` } as React.CSSProperties}
            />
          ))}
          <div
            className="absolute top-0 h-full bg-gradient-to-r from-gold to-gold/70 transition-[width]"
            style={{
              width: `${(time / total) * 100}%`,
              [ar ? "right" : "left"]: 0,
            } as React.CSSProperties}
          />
        </button>

        <div className="mt-3 flex items-center gap-2">
          <button onClick={() => jumpTo(Math.max(0, activeIdx - 1))} className="grid h-9 w-9 place-items-center rounded-full border border-gold/30 text-gold hover:bg-gold hover:text-navy-deep" aria-label={ar ? "السابق" : "Previous"}>
            <SkipBack className="h-4 w-4 rtl:rotate-180" />
          </button>
          <button onClick={toggle} className="grid h-11 w-11 place-items-center rounded-full bg-gold text-navy-deep shadow-lg hover:brightness-110" aria-label={playing ? (ar ? "إيقاف" : "Pause") : (ar ? "تشغيل" : "Play")}>
            {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 rtl:-scale-x-100" />}
          </button>
          <button onClick={() => jumpTo(Math.min(CHAPTERS.length - 1, activeIdx + 1))} className="grid h-9 w-9 place-items-center rounded-full border border-gold/30 text-gold hover:bg-gold hover:text-navy-deep" aria-label={ar ? "التالي" : "Next"}>
            <SkipForward className="h-4 w-4 rtl:rotate-180" />
          </button>

          <div className="mx-2 text-xs tabular-nums text-cream/70">
            {fmt(time)} / {fmt(total)}
          </div>

          <div className="ms-auto flex items-center gap-2">
            <button
              onClick={() => { const a = audioRef.current; if (!a) return; a.muted = !a.muted; setMuted(a.muted); }}
              className="grid h-9 w-9 place-items-center rounded-full border border-gold/30 text-gold hover:bg-gold hover:text-navy-deep"
              aria-label={muted ? (ar ? "تشغيل الصوت" : "Unmute") : (ar ? "كتم الصوت" : "Mute")}
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Chapter chips */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {CHAPTERS.map((c, i) => {
            const Icon = ICONS[i];
            return (
              <button
                key={c.id}
                onClick={() => jumpTo(i)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] transition-colors ${
                  i === activeIdx
                    ? "border-gold bg-gold text-navy-deep font-bold"
                    : "border-gold/25 text-cream/70 hover:border-gold/60 hover:text-cream"
                }`}
                title={c.title[lang]}
              >
                <Icon className="h-3 w-3" />
                <span className="max-w-[8rem] truncate">{c.title[lang]}</span>
              </button>
            );
          })}
        </div>
      </div>

      <audio
        ref={audioRef}
        src={audioSrc}
        onTimeUpdate={(e) => setTime((e.currentTarget as HTMLAudioElement).currentTime)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        preload="auto"
      />
    </div>
  );
}

/* ─────────────────────────── SCENES ─────────────────────────── */

function ExplainerScene({ idx, progress, ar }: { idx: number; progress: number; ar: boolean }) {
  const c = CHAPTERS[idx];
  const Icon = ICONS[idx];
  const step = Math.floor(progress * 4); // 0..3

  const common = (
    <>
      <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-gold/40 bg-navy/60 text-gold shadow-lg animate-scale-in">
        <Icon className="h-8 w-8" />
      </div>
    </>
  );

  switch (c.id) {
    case "intro":
      return (
        <div className="max-w-3xl">
          {common}
          <div className="font-display text-4xl font-extrabold text-cream sm:text-5xl md:text-6xl">
            <span className="text-shimmer-gold">BMK</span>
          </div>
          <div className="mt-2 text-lg font-bold text-cream/90 sm:text-2xl">
            {ar ? "المحاكاة المهنية للمحاسبين" : "Career Simulation for Accountants"}
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-2 text-xs text-cream/60">
            {ERP_LOGOS.slice(0, 4).map((n) => (
              <span key={n} className="rounded border border-gold/25 bg-navy/40 px-2 py-1">{n}</span>
            ))}
          </div>
        </div>
      );

    case "problem":
      return (
        <div className="max-w-3xl">
          {common}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {[
              { k: "80%", v: ar ? "بدون خبرة عملية" : "without hands-on experience" },
              { k: "2y+", v: ar ? "خبرة مطلوبة" : "required experience" },
              { k: "6mo", v: ar ? "متوسط البحث" : "avg. job search" },
            ].map((s, i) => (
              <div key={i} className={`rounded-xl border border-gold/25 bg-navy/50 p-4 ${i <= step ? "opacity-100" : "opacity-30"} transition-opacity`}>
                <div className="text-3xl font-extrabold text-gold">{s.k}</div>
                <div className="mt-1 text-xs text-cream/70">{s.v}</div>
              </div>
            ))}
          </div>
        </div>
      );

    case "job-selection":
      return (
        <div className="max-w-3xl">
          {common}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {(ar
              ? ["محاسب عام", "مراجع داخلي", "محلل مالي", "مدير مالي", "محاسب تكاليف", "خبير ضرائب"]
              : ["Staff Accountant", "Internal Auditor", "Financial Analyst", "CFO", "Cost Accountant", "Tax Expert"]
            ).map((role, i) => (
              <div
                key={role}
                className={`rounded-lg border px-3 py-2 text-sm transition-all ${
                  i === step % 6
                    ? "border-gold bg-gold text-navy-deep font-bold scale-105"
                    : "border-gold/25 bg-navy/40 text-cream/80"
                }`}
              >
                {role}
              </div>
            ))}
          </div>
        </div>
      );

    case "ai-assessment":
      return (
        <div className="max-w-3xl">
          {common}
          <div className="rounded-2xl border border-gold/30 bg-navy/50 p-5 text-start">
            <div className="text-xs uppercase tracking-wider text-gold/80">{ar ? "سؤال 3 من 12" : "Question 3 of 12"}</div>
            <div className="mt-2 font-bold text-cream sm:text-lg">
              {ar ? "أي معيار يحكم الاعتراف بالإيراد من العقود؟" : "Which standard governs revenue recognition from contracts?"}
            </div>
            <div className="mt-3 grid gap-2">
              {["IFRS 15", "IFRS 16", "IAS 18", "IFRS 9"].map((opt, i) => (
                <div
                  key={opt}
                  className={`rounded border px-3 py-2 text-sm ${
                    i === 0 && step >= 2
                      ? "border-emerald-400/60 bg-emerald-500/10 text-emerald-200"
                      : i === step && step < 2
                      ? "border-gold/60 bg-gold/10 text-cream"
                      : "border-gold/20 text-cream/70"
                  }`}
                >
                  {opt}
                </div>
              ))}
            </div>
          </div>
        </div>
      );

    case "training-plan":
      return (
        <div className="max-w-3xl">
          {common}
          <div className="flex flex-col gap-2">
            {[
              { code: "IFRS 15", t: ar ? "الاعتراف بالإيراد" : "Revenue Recognition" },
              { code: "IAS 16", t: ar ? "الأصول الثابتة" : "Fixed Assets" },
              { code: "IPSAS 1", t: ar ? "عرض القوائم الحكومية" : "Public sector presentation" },
              { code: "VAT", t: ar ? "ضريبة القيمة المضافة" : "Value Added Tax" },
            ].map((m, i) => (
              <div key={m.code} className={`flex items-center gap-3 rounded-lg border border-gold/25 bg-navy/40 p-3 transition-all ${i <= step ? "opacity-100 translate-x-0" : "opacity-40"}`}>
                <div className="grid h-9 w-9 place-items-center rounded-full bg-gold/20 text-gold font-bold text-xs">{i + 1}</div>
                <div className="flex-1 text-start">
                  <div className="text-sm font-bold text-cream">{m.code}</div>
                  <div className="text-xs text-cream/70">{m.t}</div>
                </div>
                {i <= step && <div className="text-emerald-300 text-xs">✓</div>}
              </div>
            ))}
          </div>
        </div>
      );

    case "erp-simulators":
      return (
        <div className="max-w-3xl">
          {common}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {ERP_LOGOS.map((n, i) => (
              <div
                key={n}
                className={`rounded-lg border p-3 text-xs font-bold transition-all ${
                  i === step % ERP_LOGOS.length
                    ? "border-gold bg-gold text-navy-deep scale-105 shadow-lg"
                    : "border-gold/25 bg-navy/40 text-cream/80"
                }`}
              >
                {n}
              </div>
            ))}
          </div>
        </div>
      );

    case "virtual-day":
      return (
        <div className="max-w-3xl">
          {common}
          <div className="flex flex-wrap justify-center gap-2">
            {(ar
              ? ["09:00 حضور", "09:30 بريد", "10:00 اجتماع", "11:00 قيود", "14:00 تقرير", "17:00 إغلاق"]
              : ["9:00 Check-in", "9:30 Inbox", "10:00 Meeting", "11:00 Entries", "2:00 Report", "5:00 Close"]
            ).map((s, i) => (
              <div key={s} className={`rounded-full border px-3 py-1 text-xs transition-all ${i <= step ? "border-gold bg-gold/20 text-gold" : "border-gold/20 text-cream/50"}`}>
                {s}
              </div>
            ))}
          </div>
        </div>
      );

    case "workshops":
      return (
        <div className="max-w-3xl">
          {common}
          <div className="grid gap-2 sm:grid-cols-2">
            {(ar
              ? ["إعداد الميزانية", "تحليل التدفقات النقدية", "محاكاة المراجعة", "إغلاق نهاية العام"]
              : ["Budget preparation", "Cash flow analysis", "Audit simulation", "Year-end closing"]
            ).map((s, i) => (
              <div key={s} className={`rounded-xl border border-gold/25 bg-navy/40 p-4 text-start transition-all ${i <= step ? "opacity-100" : "opacity-40"}`}>
                <div className="text-sm font-bold text-cream">{s}</div>
                <div className="mt-1 text-xs text-cream/60">{ar ? "بمدرب ذكاء اصطناعي" : "Guided by AI coach"}</div>
              </div>
            ))}
          </div>
        </div>
      );

    case "certification":
      return (
        <div className="max-w-3xl">
          {common}
          <div className="mx-auto max-w-md rounded-2xl border-2 border-gold/60 bg-gradient-to-br from-navy to-navy-deep p-6 shadow-2xl">
            <div className="text-xs uppercase tracking-[0.3em] text-gold">{ar ? "شهادة إتمام" : "Certificate"}</div>
            <div className="mt-3 font-display text-2xl font-extrabold text-cream">
              {ar ? "محاسب معتمد — BMK" : "Certified Accountant — BMK"}
            </div>
            <div className="mt-3 text-xs text-cream/70">
              {ar ? "٤٨٠ ساعة عمل افتراضي · ١٢٠ قيد · ٨ أنظمة ERP" : "480 virtual hours · 120 entries · 8 ERP systems"}
            </div>
            <div className="mt-4 grid grid-cols-8 gap-0.5">
              {Array.from({ length: 32 }).map((_, i) => (
                <div key={i} className="aspect-square rounded-sm" style={{ background: (i * 7) % 3 === 0 ? "#f5c542" : "#f5e8b6" }} />
              ))}
            </div>
          </div>
        </div>
      );

    case "cta":
      return (
        <div className="max-w-3xl">
          {common}
          <div className="font-display text-3xl font-extrabold text-cream sm:text-5xl">
            {ar ? "ابدأ اليوم" : "Start today"}
          </div>
          <div className="mt-3 text-cream/70">
            {ar ? "أول أسبوع مجاناً — بدون بطاقة ائتمان" : "First week free — no credit card"}
          </div>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-navy-deep font-bold shadow-lg animate-scale-in">
            <Rocket className="h-5 w-5" />
            {ar ? "سجّل الآن مجاناً" : "Sign up for free"}
          </div>
        </div>
      );

    default:
      return <div>{common}</div>;
  }
}
