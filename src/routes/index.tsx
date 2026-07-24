import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, useInView, useScroll, useTransform, animate } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import {
  ArrowLeft,
  ArrowRight,
  Play,
  X,
  Sparkles,
  Brain,
  Briefcase,
  LineChart,
  Users,
  Award,
  UserCheck,
  MessageSquare,
  FileCheck2,
  GraduationCap,
  ClipboardCheck,
  CalendarClock,
  FolderKanban,
  TrendingUp,
  BadgeCheck,
  Coffee,
  Mail,
  Video,
  ListChecks,
  BookOpen,
  BarChart3,
  MessageCircle,
  CheckCircle2,
} from "lucide-react";


import heroMarketing from "@/assets/hero-marketing.mp4.asset.json";
import demoVideo from "@/assets/bmk-demo.mp4.asset.json";
import { useLang } from "@/i18n/LanguageProvider";

export const Route = createFileRoute("/")({
  component: HomePage,
  head: () => ({
    meta: [
      { title: "BMK — Live your career before your first job" },
      {
        name: "description",
        content:
          "AI-powered enterprise career simulation: join virtual companies, work on real projects, and gain hands-on experience before entering the job market.",
      },
      { property: "og:title", content: "BMK — Live your career before your first job" },
      { property: "og:description", content: "AI-driven virtual companies for real professional training." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

/* ────────────────────── COPY ────────────────────── */

const COPY = {
  ar: {
    badge: "محاكاة مهنية للمؤسسات بالذكاء الاصطناعي",
    heroTitle1: "عِش مسيرتك المهنية",
    heroTitle2: "قبل أول وظيفة",
    heroDesc:
      "انضم إلى شركات افتراضية تعمل بالذكاء الاصطناعي — مهام حقيقية، أنظمة ERP فعلية، وإرشاد مهني قبل دخول سوق العمل.",
    ctaStart: "ابدأ مسيرتك المهنية",
    ctaDemo: "شاهد الفيديو",
    kpis: [
      { l: "التدفق النقدي", v: "+18.4%" },
      { l: "المهام النشطة", v: "24" },
      { l: "الفريق", v: "12 موظف" },
      { l: "التقييم", v: "A+" },
    ],
    journeyEyebrow: "رحلة مهنية تفاعلية",
    journeyTitle: "من السيرة الذاتية إلى الشهادة الرقمية",
    journey: [
      "السيرة الذاتية",
      "تقييم المهارات",
      "المقابلة",
      "عرض العمل",
      "الاستقبال",
      "التدريب",
      "العمل اليومي",
      "المشاريع",
      "تقييم الأداء",
      "الترقية",
      "شهادة رقمية",
    ],
    softwareEyebrow: "أنظمة المؤسسات",
    softwareTitle: "تدرّب على البرامج التي تعمل بها الشركات فعلياً",
    dayEyebrow: "يوم افتراضي داخل الشركة",
    dayTitle: "عِش يوم عمل كامل قبل التسجيل",
    dayHint: "اضغط على أي مرحلة لاكتشاف ما ستفعله",
    dayCtaLabel: "جرّب اليوم كاملاً",
    day: [
      { time: "08:30", title: "بداية اليوم", desc: "سجّل الحضور، راجع أهداف اليوم وأولويات مديرك المباشر داخل لوحة الموظف.", tag: "Check-in" },
      { time: "09:00", title: "البريد والاجتماعات", desc: "افتح صندوق الوارد، ردّ على العملاء، وشارك في اجتماع الفريق الصباحي بالذكاء الاصطناعي.", tag: "Inbox" },
      { time: "10:30", title: "مهام على ERP فعلي", desc: "نفّذ قيود يومية، أوامر شراء، وفواتير على SAP أو Oracle أو Odoo بشكل تفاعلي.", tag: "ERP" },
      { time: "12:00", title: "ورشة تدريب قصيرة", desc: "حضور ورشة IFRS أو ضريبة القيمة المضافة مع اختبار عملي فوري.", tag: "Workshop" },
      { time: "14:00", title: "مشروع جماعي", desc: "تعاون مع زملاء افتراضيين على إغلاق شهري أو تحليل مالي لعميل حقيقي.", tag: "Project" },
      { time: "16:00", title: "تقييم الأداء", desc: "يقيّم مديرك الافتراضي أداءك اليومي ويمنحك ملاحظات ونقاط خبرة (XP).", tag: "Review" },
      { time: "17:00", title: "شهادة وتقدّم", desc: "بعد استيفاء المعايير احصل على شهادة رقمية موثّقة قابلة للتحقق.", tag: "Certificate" },
    ],
    ctaTitle1: "مسيرتك المهنية لا تبدأ",
    ctaTitle2: "بعد التخرج.",
    ctaTitle3: "تبدأ هنا.",
    ctaFree: "ابدأ مجاناً اليوم",
    ctaStory: "تعرّف على القصة →",
    videoTitle: "عرض تعريفي عن BMK",
    close: "إغلاق",
  },
  en: {
    badge: "AI-Powered Enterprise Career Simulation",
    heroTitle1: "Live your career",
    heroTitle2: "before your first job",
    heroDesc:
      "Join AI-powered virtual companies — real tasks, real ERP systems, and career mentorship before entering the job market.",
    ctaStart: "Start your career",
    ctaDemo: "Watch the video",
    kpis: [
      { l: "Cash Flow", v: "+18.4%" },
      { l: "Active Tasks", v: "24" },
      { l: "Team", v: "12 members" },
      { l: "Rating", v: "A+" },
    ],
    journeyEyebrow: "Interactive career journey",
    journeyTitle: "From résumé to digital certificate",
    journey: [
      "Résumé",
      "Skills Assessment",
      "Interview",
      "Job Offer",
      "Onboarding",
      "Training",
      "Daily Work",
      "Projects",
      "Performance Review",
      "Promotion",
      "Digital Certificate",
    ],
    softwareEyebrow: "Enterprise systems",
    softwareTitle: "Train on the software real companies actually use",
    dayEyebrow: "A virtual day inside the company",
    dayTitle: "Experience a full workday before you sign up",
    dayHint: "Click any stage to see what you'll do",
    dayCtaLabel: "Try the full day",
    day: [
      { time: "08:30", title: "Start of day", desc: "Clock in, review daily goals and your manager's priorities on the employee dashboard.", tag: "Check-in" },
      { time: "09:00", title: "Email & standup", desc: "Open your inbox, reply to clients, and join the AI-moderated morning team meeting.", tag: "Inbox" },
      { time: "10:30", title: "Real ERP tasks", desc: "Post journal entries, purchase orders, and invoices on SAP, Oracle or Odoo — hands-on.", tag: "ERP" },
      { time: "12:00", title: "Micro workshop", desc: "Attend an IFRS or VAT workshop with an instant practical quiz.", tag: "Workshop" },
      { time: "14:00", title: "Team project", desc: "Collaborate with virtual colleagues on a month-end close or a client financial analysis.", tag: "Project" },
      { time: "16:00", title: "Performance review", desc: "Your virtual manager evaluates your day and awards feedback and XP points.", tag: "Review" },
      { time: "17:00", title: "Certificate & progress", desc: "Meet the criteria and earn a verifiable digital certificate.", tag: "Certificate" },
    ],
    ctaTitle1: "Your career doesn't start",
    ctaTitle2: "after graduation.",
    ctaTitle3: "It starts here.",
    ctaFree: "Start free today",
    ctaStory: "Read our story →",
    videoTitle: "BMK platform demo",
    close: "Close",
  },
};


const SOFTWARE = ["SAP S/4HANA", "Oracle Fusion", "Microsoft Dynamics 365", "Power BI", "QuickBooks", "Odoo", "ERPNext", "NetSuite"];

const JOURNEY_ICONS = [
  <FileCheck2 className="h-5 w-5" />,
  <Brain className="h-5 w-5" />,
  <MessageSquare className="h-5 w-5" />,
  <Briefcase className="h-5 w-5" />,
  <UserCheck className="h-5 w-5" />,
  <GraduationCap className="h-5 w-5" />,
  <CalendarClock className="h-5 w-5" />,
  <FolderKanban className="h-5 w-5" />,
  <ClipboardCheck className="h-5 w-5" />,
  <TrendingUp className="h-5 w-5" />,
  <Award className="h-5 w-5" />,
];

const KPI_ICONS = [
  <LineChart className="h-4 w-4" />,
  <Briefcase className="h-4 w-4" />,
  <Users className="h-4 w-4" />,
  <BadgeCheck className="h-4 w-4" />,
];

const DAY_ICONS = [
  <Coffee className="h-5 w-5" />,
  <Mail className="h-5 w-5" />,
  <Briefcase className="h-5 w-5" />,
  <BookOpen className="h-5 w-5" />,
  <Users className="h-5 w-5" />,
  <BarChart3 className="h-5 w-5" />,
  <Award className="h-5 w-5" />,
];


type T = typeof COPY["ar"];

/* ────────────────────── PAGE ────────────────────── */

function HomePage() {
  const { lang, dir } = useLang();
  const t = COPY[lang];
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;
  const [videoOpen, setVideoOpen] = useState(false);

  return (
    <div dir={dir} className="relative min-h-screen overflow-x-hidden bg-navy-deep text-cream selection:bg-gold/30">
      <AmbientBackground />
      <Hero t={t} Arrow={Arrow} onPlayVideo={() => setVideoOpen(true)} />
      <JourneyRoadmap t={t} />
      <VirtualDay t={t} Arrow={Arrow} />
      <EnterpriseSoftware t={t} />

      <FinalCta t={t} Arrow={Arrow} />
      {videoOpen && <VideoModal src={demoVideo.url} title={t.videoTitle} closeLabel={t.close} onClose={() => setVideoOpen(false)} />}
    </div>
  );
}

/* ────────────────────── AMBIENT BACKGROUND ────────────────────── */

function AmbientBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          background:
            "radial-gradient(1200px 700px at 20% -10%, color-mix(in oklab, var(--navy-light) 60%, transparent), transparent 60%), radial-gradient(900px 600px at 90% 20%, color-mix(in oklab, var(--gold) 12%, transparent), transparent 55%), radial-gradient(700px 500px at 50% 110%, color-mix(in oklab, var(--navy-light) 55%, transparent), transparent 60%)",
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(color-mix(in oklab, var(--gold) 65%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in oklab, var(--gold) 65%, transparent) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(ellipse at 50% 30%, black 40%, transparent 75%)",
        }}
      />
      <FloatingOrbs />
    </div>
  );
}

function FloatingOrbs() {
  return (
    <>
      {[
        { x: "8%", y: "20%", size: 320, delay: 0 },
        { x: "78%", y: "60%", size: 420, delay: 2 },
        { x: "40%", y: "85%", size: 260, delay: 4 },
      ].map((o, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full blur-3xl"
          style={{
            left: o.x,
            top: o.y,
            width: o.size,
            height: o.size,
            background:
              "radial-gradient(closest-side, color-mix(in oklab, var(--gold) 22%, transparent), transparent 70%)",
          }}
          animate={{ y: [0, -30, 0], x: [0, 20, 0] }}
          transition={{ duration: 14 + i * 2, delay: o.delay, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </>
  );
}

/* ────────────────────── HERO ────────────────────── */

function Hero({ t, Arrow, onPlayVideo }: { t: T; Arrow: typeof ArrowLeft; onPlayVideo: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section ref={ref} className="relative isolate flex min-h-[92vh] items-center overflow-hidden">
      <motion.div style={{ y, opacity }} className="absolute inset-0 -z-10">
        <video
          className="h-full w-full object-cover opacity-[0.28]"
          src={heroMarketing.url}
          autoPlay
          muted
          loop
          playsInline
        />
        <div className="absolute inset-0 bg-gradient-to-b from-navy-deep/70 via-navy-deep/60 to-navy-deep" />
      </motion.div>

      <div className="mx-auto w-full max-w-7xl px-5 py-24 sm:px-6 md:py-32 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-4xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-navy/40 px-4 py-1.5 text-xs font-medium text-gold backdrop-blur-md md:text-sm">
            <Sparkles className="h-3.5 w-3.5" />
            {t.badge}
          </span>

          <h1 className="mt-8 text-balance text-5xl font-extrabold leading-[1.05] tracking-tight text-cream sm:text-6xl md:text-7xl lg:text-[5.5rem]">
            {t.heroTitle1}
            <br />
            <span className="text-shimmer-gold">
              {t.heroTitle2}
            </span>
          </h1>


          <p className="mx-auto mt-8 max-w-2xl text-pretty text-lg leading-8 text-cream/70 md:text-xl">
            {t.heroDesc}
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
            <Link
              to="/auth"
              className="btn-sheen group inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-gold px-8 py-4 text-lg font-bold text-navy-deep shadow-[0_20px_60px_-15px_color-mix(in_oklab,var(--gold)_60%,transparent)] transition hover:-translate-y-0.5 hover:bg-gold-soft sm:w-auto"
            >
              <span className="btn-sheen-layer" aria-hidden />
              <span className="relative z-10 inline-flex items-center gap-3">
                {t.ctaStart}
                <Arrow className="h-5 w-5" />
              </span>
            </Link>

            <button
              type="button"
              onClick={onPlayVideo}
              className="inline-flex w-full items-center justify-center gap-3 rounded-2xl border border-gold/40 bg-navy/40 px-8 py-4 text-lg font-semibold text-cream backdrop-blur-md transition hover:border-gold hover:bg-navy-light/30 sm:w-auto"
            >
              <Play className="h-4 w-4 text-gold" />
              {t.ctaDemo}
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.4 }}
          className="relative mx-auto mt-16 grid max-w-5xl grid-cols-2 gap-3 md:grid-cols-4"
        >
          {t.kpis.map((c, i) => (
            <motion.div
              key={c.l}
              initial={{ y: 0 }}
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 4 + i * 0.5, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 }}
              className="group relative overflow-hidden rounded-2xl border border-gold/20 bg-navy/50 p-4 backdrop-blur-xl transition hover:border-gold/60"
            >
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-0 transition group-hover:opacity-100"
                style={{
                  background:
                    "radial-gradient(200px 120px at 50% 0%, color-mix(in oklab, var(--gold) 22%, transparent), transparent 70%)",
                }}
              />
              <div className="relative flex items-center justify-between text-cream/60">
                <span className="text-xs">{c.l}</span>
                <span className="rounded-lg bg-gold/10 p-1.5 text-gold">{KPI_ICONS[i]}</span>
              </div>
              <div className="relative mt-2 text-2xl font-bold text-cream">
                <AnimatedKpi value={c.v} />
              </div>
              <div className="relative mt-2 flex items-center gap-1.5 text-[10px] text-gold/80">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold shadow-[0_0_8px_var(--gold)]" />
                LIVE
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ────────────────────── ANIMATED KPI ────────────────────── */

function AnimatedKpi({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const match = value.match(/^([^\d-]*)(-?[\d.]+)(.*)$/);
  const [display, setDisplay] = useState(match ? `${match[1]}0${match[3]}` : value);

  useEffect(() => {
    if (!inView || !match) return;
    const prefix = match[1];
    const target = parseFloat(match[2]);
    const suffix = match[3];
    const decimals = (match[2].split(".")[1] || "").length;
    const controls = animate(0, target, {
      duration: 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplay(`${prefix}${v.toFixed(decimals)}${suffix}`),
    });
    return () => controls.stop();
  }, [inView, match]);

  return <span ref={ref}>{match ? display : value}</span>;
}

/* ────────────────────── JOURNEY ────────────────────── */

function JourneyRoadmap({ t }: { t: T }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  return (
    <Section eyebrow={t.journeyEyebrow} title={t.journeyTitle}>
      <div ref={ref} className="relative mx-auto mt-12 max-w-6xl">
        {/* Animated connecting path (desktop) */}
        <svg
          aria-hidden
          viewBox="0 0 1000 120"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 top-[38px] hidden h-[60px] w-full md:block"
        >
          <defs>
            <linearGradient id="bmk-journey-grad" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor="var(--gold)" stopOpacity="0" />
              <stop offset="15%" stopColor="var(--gold)" stopOpacity="0.9" />
              <stop offset="85%" stopColor="var(--gold)" stopOpacity="0.9" />
              <stop offset="100%" stopColor="var(--gold)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M 20 30 Q 250 -20 500 30 T 980 30"
            fill="none"
            stroke="url(#bmk-journey-grad)"
            strokeWidth="2"
            strokeDasharray="1600"
            strokeDashoffset={inView ? 0 : 1600}
            style={{ transition: "stroke-dashoffset 2.4s cubic-bezier(0.22, 1, 0.36, 1)" }}
          />
        </svg>

        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-11">
          {t.journey.map((step, i) => (
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              className="group relative flex flex-col items-center text-center"
            >
              <div className="relative">
                <span
                  aria-hidden
                  className="absolute inset-0 rounded-2xl bg-gold/25 blur-xl opacity-0 transition group-hover:opacity-100"
                />
                <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/40 bg-navy/70 text-gold shadow-[0_0_30px_-8px_color-mix(in_oklab,var(--gold)_40%,transparent)] transition group-hover:scale-110 group-hover:border-gold group-hover:text-navy-deep group-hover:bg-gold">
                  {JOURNEY_ICONS[i]}
                </div>
              </div>
              <div className="mt-2 text-[11px] font-semibold text-cream/80 md:text-xs">{step}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ────────────────────── ENTERPRISE SOFTWARE ────────────────────── */

function EnterpriseSoftware({ t }: { t: T }) {
  const row = [...SOFTWARE, ...SOFTWARE]; // doubled for seamless loop
  return (
    <Section eyebrow={t.softwareEyebrow} title={t.softwareTitle} muted>
      <div
        className="relative mt-10 overflow-hidden"
        style={{
          maskImage:
            "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)",
          WebkitMaskImage:
            "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)",
        }}
      >
        <div className="marquee-track flex w-max gap-4">
          {row.map((s, i) => (
            <div
              key={`${s}-${i}`}
              className="flex min-w-[220px] items-center justify-between gap-6 rounded-2xl border border-gold/25 bg-navy/50 px-5 py-4 backdrop-blur transition hover:-translate-y-0.5 hover:border-gold"
            >
              <span className="text-sm font-bold text-cream md:text-base">{s}</span>
              <span className="h-2 w-2 rounded-full bg-gold shadow-[0_0_12px_var(--gold)]" />
            </div>
          ))}
        </div>
      </div>
      <div
        className="relative mt-4 overflow-hidden"
        style={{
          maskImage:
            "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)",
          WebkitMaskImage:
            "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)",
        }}
      >
        <div className="marquee-track-rtl flex w-max gap-4">
          {row.map((s, i) => (
            <div
              key={`${s}-r-${i}`}
              className="flex min-w-[220px] items-center justify-between gap-6 rounded-2xl border border-gold/15 bg-navy/40 px-5 py-4 backdrop-blur"
            >
              <span className="text-sm font-semibold text-cream/85">{s}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-gold/70" />
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}


/* ────────────────────── VIRTUAL DAY ────────────────────── */

function VirtualDay({ t, Arrow }: { t: T; Arrow: typeof ArrowLeft }) {
  const [active, setActive] = useState(0);
  const step = t.day[active];

  return (
    <Section eyebrow={t.dayEyebrow} title={t.dayTitle}>
      <p className="mt-2 text-sm text-cream/60">{t.dayHint}</p>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.1fr_1fr]">
        {/* Timeline */}
        <ol className="relative">
          <span
            aria-hidden
            className="absolute inset-y-2 start-6 w-px bg-gradient-to-b from-gold/60 via-gold/25 to-transparent"
          />
          {t.day.map((s, i) => {
            const isActive = i === active;
            return (
              <li key={s.time} className="relative">
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  aria-pressed={isActive}
                  className={`group flex w-full items-start gap-4 rounded-2xl px-3 py-3 text-start transition ${
                    isActive
                      ? "bg-gold/10 ring-1 ring-gold/40"
                      : "hover:bg-navy-light/30"
                  }`}
                >
                  <span
                    className={`relative z-10 grid h-12 w-12 flex-none place-items-center rounded-2xl border transition ${
                      isActive
                        ? "border-gold bg-gold text-navy-deep shadow-[0_0_30px_-6px_var(--gold)]"
                        : "border-gold/40 bg-navy/70 text-gold group-hover:border-gold"
                    }`}
                  >
                    {DAY_ICONS[i]}
                  </span>
                  <span className="flex-1">
                    <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gold/90">
                      <CalendarClock className="h-3.5 w-3.5" />
                      {s.time}
                      <span className="ms-2 rounded-full border border-gold/30 bg-navy/60 px-2 py-0.5 text-[10px] font-semibold text-cream/80">
                        {s.tag}
                      </span>
                    </span>
                    <span className="mt-1 block text-base font-bold text-cream md:text-lg">
                      {s.title}
                    </span>
                  </span>
                  {isActive && (
                    <CheckCircle2 className="mt-1 h-5 w-5 flex-none text-gold" />
                  )}
                </button>
              </li>
            );
          })}
        </ol>

        {/* Detail card */}
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-3xl border border-gold/25 bg-navy/60 p-6 backdrop-blur-xl md:p-8"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(400px 220px at 80% -10%, color-mix(in oklab, var(--gold) 22%, transparent), transparent 70%)",
            }}
          />
          <div className="relative">
            <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-gold">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold/15 text-gold">
                {DAY_ICONS[active]}
              </span>
              <span>{step.time} — {step.tag}</span>
            </div>
            <h3 className="mt-4 text-3xl font-extrabold leading-tight text-cream md:text-4xl">
              {step.title}
            </h3>
            <p className="mt-4 text-base leading-7 text-cream/75 md:text-lg">
              {step.desc}
            </p>

            {/* progress dots */}
            <div className="mt-8 flex items-center gap-1.5">
              {t.day.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Step ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    i === active ? "w-8 bg-gold" : "w-3 bg-cream/25 hover:bg-cream/50"
                  }`}
                />
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/auth"
                className="btn-sheen group inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-2.5 text-sm font-bold text-navy-deep transition hover:-translate-y-0.5 hover:bg-gold-soft"
              >
                <span className="btn-sheen-layer" aria-hidden />
                <span className="relative z-10 inline-flex items-center gap-2">
                  {t.dayCtaLabel}
                  <Arrow className="h-4 w-4" />
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setActive((active + 1) % t.day.length)}
                className="inline-flex items-center gap-2 rounded-xl border border-gold/40 bg-navy/40 px-5 py-2.5 text-sm font-semibold text-cream hover:border-gold hover:bg-navy-light/30"
              >
                <ListChecks className="h-4 w-4 text-gold" />
                {active + 1} / {t.day.length}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </Section>
  );
}

/* ────────────────────── FINAL CTA ────────────────────── */


function FinalCta({ t, Arrow }: { t: T; Arrow: typeof ArrowLeft }) {
  return (
    <section className="relative isolate overflow-hidden px-5 py-24 text-center sm:px-6 md:py-32 lg:px-8">
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(600px 300px at 50% 50%, color-mix(in oklab, var(--gold) 22%, transparent), transparent 70%)",
        }}
      />
      <motion.h2
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="mx-auto max-w-4xl text-balance text-4xl font-extrabold leading-[1.1] text-cream md:text-6xl lg:text-7xl"
      >
        {t.ctaTitle1}
        <br />
        {t.ctaTitle2}
        <span className="block bg-gradient-to-l from-gold via-gold-soft to-gold bg-clip-text text-transparent">
          {t.ctaTitle3}
        </span>
      </motion.h2>
      <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
        <Link
          to="/auth"
          className="group inline-flex items-center gap-3 rounded-2xl bg-gold px-10 py-5 text-lg font-bold text-navy-deep shadow-[0_20px_60px_-15px_color-mix(in_oklab,var(--gold)_60%,transparent)] hover:bg-gold-soft"
        >
          {t.ctaFree}
          <Arrow className="h-5 w-5" />
        </Link>
        <Link
          to="/about"
          className="text-lg font-semibold text-cream/70 underline-offset-4 hover:text-gold hover:underline"
        >
          {t.ctaStory}
        </Link>
      </div>
    </section>
  );
}

/* ────────────────────── VIDEO MODAL ────────────────────── */

function VideoModal({ src, title, closeLabel, onClose }: { src: string; title: string; closeLabel: string; onClose: () => void }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-deep/85 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-gold/40 bg-navy shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="absolute end-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full border border-gold/40 bg-navy-deep/70 text-gold hover:bg-gold hover:text-navy-deep"
        >
          <X className="h-5 w-5" />
        </button>
        <video
          src={src}
          className="aspect-video w-full bg-black"
          controls
          autoPlay
          playsInline
        />
      </div>
    </div>
  );
}

/* ────────────────────── SECTION SHELL ────────────────────── */

function Section({
  eyebrow,
  title,
  children,
  muted,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
  muted?: boolean;
}) {
  return (
    <section className={`relative px-5 py-16 sm:px-6 md:py-20 lg:px-8 ${muted ? "bg-navy/40" : ""}`}>
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl"
        >
          <div className="text-sm font-bold uppercase tracking-[0.2em] text-gold">{eyebrow}</div>
          <h2 className="mt-3 text-balance text-3xl font-extrabold leading-[1.1] text-cream md:text-5xl">
            {title}
          </h2>
        </motion.div>
        {children}
      </div>
    </section>
  );
}
