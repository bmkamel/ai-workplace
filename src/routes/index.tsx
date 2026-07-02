import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, useScroll, useTransform, useInView, useMotionValue, animate } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Play,
  Sparkles,
  Building2,
  Users,
  Brain,
  Briefcase,
  LineChart,
  ShieldCheck,
  Scale,
  Cpu,
  Wallet,
  Boxes,
  Megaphone,
  Truck,
  Gavel,
  ClipboardCheck,
  Award,
  UserCheck,
  MessageSquare,
  FileCheck2,
  GraduationCap,
  ClipboardList,
  CalendarClock,
  FolderKanban,
  BarChart3,
  TrendingUp,
  BadgeCheck,
} from "lucide-react";

import heroMarketing from "@/assets/hero-marketing.mp4.asset.json";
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

/* ────────────────────── COPY (AR / EN) ────────────────────── */

const COPY = {
  ar: {
    badge: "محاكاة مهنية للمؤسسات بالذكاء الاصطناعي",
    heroTitle1: "عِش مسيرتك المهنية",
    heroTitle2: "قبل أول وظيفة",
    heroDesc:
      "انضم إلى شركات افتراضية تعمل بالذكاء الاصطناعي — تعمل على مشاريع حقيقية، تستخدم أنظمة المؤسسات، تحلّ تحديات الأعمال، وتحصل على إرشاد مهني قبل دخول سوق العمل.",
    ctaStart: "ابدأ مسيرتك المهنية",
    ctaDemo: "شاهد عرضاً في 60 ثانية",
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
    execEyebrow: "تعرّف على شركتك",
    execTitle: "مديرون تنفيذيون بالذكاء الاصطناعي",
    execs: [
      { role: "الرئيس التنفيذي", desc: "يحدد الرؤية الاستراتيجية ويقود الاجتماعات التنفيذية." },
      { role: "مدير الموارد البشرية", desc: "يوظفك، يقيّم أداءك، ويصمم مسارك الوظيفي." },
      { role: "المدير المالي", desc: "يراجع القيود، الميزانيات، والقوائم المالية." },
      { role: "مدير العمليات", desc: "يوزّع المهام اليومية ويتابع مؤشرات الإنتاج." },
      { role: "مدير المبيعات", desc: "يقود فريق العملاء ومفاوضات العقود." },
      { role: "المدقق الداخلي", desc: "يراجع الالتزام والضوابط ويرفع التقارير." },
      { role: "المستشار القانوني", desc: "يراجع العقود ويضمن الامتثال التنظيمي." },
      { role: "مدير تقنية المعلومات", desc: "يدير أنظمة ERP وأمن البيانات." },
    ],
    execBullets: [
      "يرسل لك رسائل يومية بمهام حقيقية",
      "يقيّم أداءك أسبوعياً بمعايير مهنية",
      "يوجّهك بجلسات إرشاد شخصية",
    ],
    workplaceEyebrow: "بيئة العمل الافتراضية",
    workplaceTitle: "ادخل الأقسام واعمل كموظف حقيقي",
    depts: [
      "المالية",
      "الموارد البشرية",
      "المبيعات",
      "المشتريات",
      "سلسلة التوريد",
      "التسويق",
      "الشؤون القانونية",
      "التدقيق الداخلي",
      "تقنية المعلومات",
    ],
    deptSub: "مهام يومية · بيانات حقيقية · تقييم مباشر",
    softwareEyebrow: "أنظمة المؤسسات",
    softwareTitle: "تدرّب على البرامج التي تعمل بها الشركات فعلياً",
    diffEyebrow: "ما الفرق",
    diffTitle: "ليست دورة تعليمية. إنها وظيفة كاملة.",
    diffLeft: "التعلم التقليدي",
    diffRight: "BMK Simulation",
    diffRows: [
      ["مشاهدة فيديوهات", "أداء مهام حقيقية"],
      ["قراءة نظريات", "اتخاذ قرارات أعمال"],
      ["حفظ المفاهيم", "إرشاد ذكاء اصطناعي"],
      ["تعلّم سلبي", "أنظمة ERP فعلية"],
      ["بدون خبرة عملية", "تقييمات أداء وشهادة موثقة"],
    ],
    statsEyebrow: "الأثر",
    statsTitle: "منصة بحجم مؤسسة",
    stats: [
      { n: 500, s: "+", l: "محاكاة أعمال" },
      { n: 1000, s: "+", l: "مهمة مهنية" },
      { n: 100, s: "+", l: "مرشد بالذكاء الاصطناعي" },
      { n: 50, s: "+", l: "شركة افتراضية" },
    ],
    testEyebrow: "قصص التحوّل",
    testTitle: "ماذا يقول من مرّوا بالتجربة",
    testis: [
      { q: "شعرت أنني أعمل داخل شركة حقيقية.", n: "سارة أ.", r: "محاسبة حديثة التخرج" },
      { q: "اكتسبت الثقة قبل أول مقابلة عمل.", n: "خالد م.", r: "محلل مالي" },
      { q: "أخيراً فهمت أنظمة ERP بشكل عملي.", n: "نور ح.", r: "مدققة داخلية" },
    ],
    ctaTitle1: "مسيرتك المهنية لا تبدأ",
    ctaTitle2: "بعد التخرج.",
    ctaTitle3: "تبدأ هنا.",
    ctaFree: "ابدأ مجاناً اليوم",
    ctaStory: "تعرّف على القصة →",
  },
  en: {
    badge: "AI-Powered Enterprise Career Simulation",
    heroTitle1: "Live your career",
    heroTitle2: "before your first job",
    heroDesc:
      "Join AI-powered virtual companies — work on real projects, use enterprise systems, solve business challenges, and receive career mentorship before entering the job market.",
    ctaStart: "Start your career",
    ctaDemo: "Watch a 60-second demo",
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
    execEyebrow: "Meet your company",
    execTitle: "AI-powered executive team",
    execs: [
      { role: "Chief Executive Officer", desc: "Sets strategic vision and leads executive meetings." },
      { role: "HR Director", desc: "Hires you, evaluates performance, and designs your career path." },
      { role: "Chief Financial Officer", desc: "Reviews journal entries, budgets, and financial statements." },
      { role: "Operations Manager", desc: "Assigns daily tasks and tracks production KPIs." },
      { role: "Sales Director", desc: "Leads client relationships and contract negotiations." },
      { role: "Internal Auditor", desc: "Reviews compliance and controls, and issues reports." },
      { role: "Legal Counsel", desc: "Reviews contracts and ensures regulatory compliance." },
      { role: "IT Director", desc: "Manages ERP systems and data security." },
    ],
    execBullets: [
      "Sends you daily messages with real tasks",
      "Evaluates your performance weekly on professional criteria",
      "Guides you in one-on-one mentorship sessions",
    ],
    workplaceEyebrow: "Virtual workplace",
    workplaceTitle: "Step into every department as a real employee",
    depts: [
      "Finance",
      "Human Resources",
      "Sales",
      "Procurement",
      "Supply Chain",
      "Marketing",
      "Legal Affairs",
      "Internal Audit",
      "Information Technology",
    ],
    deptSub: "Daily tasks · Real data · Live evaluation",
    softwareEyebrow: "Enterprise systems",
    softwareTitle: "Train on the software real companies actually use",
    diffEyebrow: "What's different",
    diffTitle: "Not a course. A full job.",
    diffLeft: "Traditional learning",
    diffRight: "BMK Simulation",
    diffRows: [
      ["Watching videos", "Performing real tasks"],
      ["Reading theory", "Making business decisions"],
      ["Memorizing concepts", "AI mentorship"],
      ["Passive learning", "Real ERP systems"],
      ["No practical experience", "Verified performance reviews & certificate"],
    ],
    statsEyebrow: "Impact",
    statsTitle: "An enterprise-scale platform",
    stats: [
      { n: 500, s: "+", l: "Business simulations" },
      { n: 1000, s: "+", l: "Career tasks" },
      { n: 100, s: "+", l: "AI mentors" },
      { n: 50, s: "+", l: "Virtual companies" },
    ],
    testEyebrow: "Transformation stories",
    testTitle: "What learners who went through it say",
    testis: [
      { q: "It felt like I was working inside a real company.", n: "Sara A.", r: "Fresh graduate accountant" },
      { q: "I gained confidence before my first job interview.", n: "Khalid M.", r: "Financial analyst" },
      { q: "I finally understood ERP systems hands-on.", n: "Nour H.", r: "Internal auditor" },
    ],
    ctaTitle1: "Your career doesn't start",
    ctaTitle2: "after graduation.",
    ctaTitle3: "It starts here.",
    ctaFree: "Start free today",
    ctaStory: "Read our story →",
  },
} as const;

const SOFTWARE = ["SAP S/4HANA", "Oracle Fusion", "Microsoft Dynamics 365", "Power BI", "Excel", "QuickBooks", "Odoo", "ERPNext", "NetSuite"];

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

const EXEC_ICONS = [<Building2 />, <Users />, <Wallet />, <Boxes />, <Megaphone />, <ShieldCheck />, <Scale />, <Cpu />];
const DEPT_ICONS = [<Wallet />, <Users />, <Megaphone />, <ClipboardList />, <Truck />, <BarChart3 />, <Gavel />, <ShieldCheck />, <Cpu />];
const KPI_ICONS = [<LineChart className="h-4 w-4" />, <Briefcase className="h-4 w-4" />, <Users className="h-4 w-4" />, <BadgeCheck className="h-4 w-4" />];

/* ────────────────────── PAGE ────────────────────── */

function HomePage() {
  const { lang, dir } = useLang();
  const t = COPY[lang];
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;
  return (
    <div dir={dir} className="relative min-h-screen overflow-x-hidden bg-navy-deep text-cream selection:bg-gold/30">
      <AmbientBackground />
      <Hero t={t} Arrow={Arrow} />
      <JourneyRoadmap t={t} />
      <MeetAICompany t={t} />
      <VirtualWorkplace t={t} />
      <EnterpriseSoftware t={t} />
      <WhyDifferent t={t} />
      <ImpactStats t={t} />
      <Testimonials t={t} />
      <FinalCta t={t} Arrow={Arrow} dir={dir} />
    </div>
  );
}

type T = typeof COPY["ar"];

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

function Hero({ t, Arrow }: { t: T; Arrow: typeof ArrowLeft }) {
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
            <span className="bg-gradient-to-l from-gold via-gold-soft to-gold bg-clip-text text-transparent">
              {t.heroTitle2}
            </span>
          </h1>

          <p className="mx-auto mt-8 max-w-2xl text-pretty text-lg leading-8 text-cream/70 md:text-xl">
            {t.heroDesc}
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
            <Link
              to="/auth"
              className="group inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-gold px-8 py-4 text-lg font-bold text-navy-deep shadow-[0_20px_60px_-15px_color-mix(in_oklab,var(--gold)_60%,transparent)] transition hover:-translate-y-0.5 hover:bg-gold-soft sm:w-auto"
            >
              {t.ctaStart}
              <Arrow className="h-5 w-5 transition group-hover:translate-x-0" />
            </Link>
            <Link
              to="/simulation"
              className="inline-flex w-full items-center justify-center gap-3 rounded-2xl border border-gold/40 bg-navy/40 px-8 py-4 text-lg font-semibold text-cream backdrop-blur-md transition hover:border-gold hover:bg-navy-light/30 sm:w-auto"
            >
              <Play className="h-4 w-4 text-gold" />
              {t.ctaDemo}
            </Link>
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
              className="rounded-2xl border border-gold/20 bg-navy/50 p-4 backdrop-blur-xl"
            >
              <div className="flex items-center justify-between text-cream/60">
                <span className="text-xs">{c.l}</span>
                <span className="rounded-lg bg-gold/10 p-1.5 text-gold">{KPI_ICONS[i]}</span>
              </div>
              <div className="mt-2 text-2xl font-bold text-cream">{c.v}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ────────────────────── JOURNEY ────────────────────── */

function JourneyRoadmap({ t }: { t: T }) {
  return (
    <Section eyebrow={t.journeyEyebrow} title={t.journeyTitle}>
      <div className="relative mx-auto mt-14 max-w-6xl">
        <div className="absolute inset-x-0 top-[54px] hidden h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent md:block" />
        <div className="grid gap-3 md:grid-cols-11">
          {t.journey.map((step, i) => (
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: i * 0.05 }}
              className="group relative flex flex-col items-center text-center"
            >
              <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl border border-gold/40 bg-navy/70 text-gold shadow-[0_0_30px_-8px_color-mix(in_oklab,var(--gold)_40%,transparent)] transition group-hover:scale-110 group-hover:border-gold">
                {JOURNEY_ICONS[i]}
              </div>
              <div className="mt-3 text-xs font-semibold text-cream/80 md:text-sm">{step}</div>
              <div className="mt-1 text-[10px] text-gold/60">{String(i + 1).padStart(2, "0")}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ────────────────────── AI COMPANY ────────────────────── */

function MeetAICompany({ t }: { t: T }) {
  const [active, setActive] = useState(0);
  return (
    <Section eyebrow={t.execEyebrow} title={t.execTitle} muted>
      <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-2">
          {t.execs.map((e, i) => (
            <button
              key={e.role}
              onClick={() => setActive(i)}
              className={`group flex flex-col items-start rounded-2xl border p-4 transition ${
                active === i
                  ? "border-gold bg-navy shadow-[0_0_40px_-10px_color-mix(in_oklab,var(--gold)_60%,transparent)]"
                  : "border-border/40 bg-card/40 hover:border-gold/50"
              }`}
            >
              <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${active === i ? "bg-gold text-navy-deep" : "bg-gold/10 text-gold"}`}>
                {EXEC_ICONS[i]}
              </div>
              <div className="mt-3 text-sm font-bold text-cream">{e.role}</div>
            </button>
          ))}
        </div>

        <motion.div
          key={active}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="rounded-3xl border border-gold/30 bg-gradient-to-br from-navy to-navy-deep p-8 backdrop-blur"
        >
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gold text-navy-deep">
            {EXEC_ICONS[active]}
          </div>
          <h3 className="mt-5 text-3xl font-extrabold text-cream">{t.execs[active].role}</h3>
          <p className="mt-3 text-lg leading-8 text-cream/70">{t.execs[active].desc}</p>
          <ul className="mt-6 space-y-3 text-cream/80">
            {t.execBullets.map((li) => (
              <li key={li} className="flex items-start gap-3">
                <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gold" />
                {li}
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </Section>
  );
}

/* ────────────────────── WORKPLACE ────────────────────── */

function VirtualWorkplace({ t }: { t: T }) {
  return (
    <Section eyebrow={t.workplaceEyebrow} title={t.workplaceTitle}>
      <div className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-3">
        {t.depts.map((d, i) => (
          <motion.div
            key={d}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: i * 0.04 }}
            className="group relative overflow-hidden rounded-3xl border border-border/50 bg-card/50 p-6 backdrop-blur transition hover:-translate-y-1 hover:border-gold/60"
          >
            <div
              className="absolute inset-0 -z-10 opacity-0 transition group-hover:opacity-100"
              style={{
                background:
                  "radial-gradient(400px 200px at 50% 0%, color-mix(in oklab, var(--gold) 18%, transparent), transparent 70%)",
              }}
            />
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/15 text-gold transition group-hover:bg-gold group-hover:text-navy-deep">
              {DEPT_ICONS[i]}
            </div>
            <div className="mt-4 text-xl font-bold text-cream">{d}</div>
            <div className="mt-1 text-sm text-cream/60">{t.deptSub}</div>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}

/* ────────────────────── ENTERPRISE SOFTWARE ────────────────────── */

function EnterpriseSoftware({ t }: { t: T }) {
  return (
    <Section eyebrow={t.softwareEyebrow} title={t.softwareTitle} muted>
      <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-3">
        {SOFTWARE.map((s, i) => (
          <motion.div
            key={s}
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.4, delay: i * 0.04 }}
            className="flex items-center justify-between rounded-2xl border border-gold/25 bg-navy/50 px-5 py-5 backdrop-blur transition hover:border-gold"
          >
            <span className="text-base font-bold text-cream md:text-lg">{s}</span>
            <span className="h-2 w-2 rounded-full bg-gold shadow-[0_0_12px_var(--gold)]" />
          </motion.div>
        ))}
      </div>
    </Section>
  );
}

/* ────────────────────── COMPARISON ────────────────────── */

function WhyDifferent({ t }: { t: T }) {
  return (
    <Section eyebrow={t.diffEyebrow} title={t.diffTitle}>
      <div className="mt-12 overflow-hidden rounded-3xl border border-border/50">
        <div className="grid grid-cols-2 bg-navy/70 text-sm font-bold uppercase tracking-wider">
          <div className="p-5 text-cream/50">{t.diffLeft}</div>
          <div className="p-5 text-gold">{t.diffRight}</div>
        </div>
        {t.diffRows.map((row, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.06 }}
            className="grid grid-cols-2 border-t border-border/40"
          >
            <div className="p-5 text-cream/45 line-through decoration-cream/25 md:p-6">{row[0]}</div>
            <div className="bg-card/60 p-5 font-semibold text-cream md:p-6">
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-gold shadow-[0_0_10px_var(--gold)]" />
                {row[1]}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}

/* ────────────────────── STATS ────────────────────── */

function ImpactStats({ t }: { t: T }) {
  return (
    <Section eyebrow={t.statsEyebrow} title={t.statsTitle} muted>
      <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
        {t.stats.map((s) => (
          <StatCard key={s.l} {...s} />
        ))}
      </div>
    </Section>
  );
}

function StatCard({ n, s, l }: { n: number; s: string; l: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const mv = useMotionValue(0);
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const controls = animate(mv, n, { duration: 1.6, ease: [0.22, 1, 0.36, 1] });
    const unsub = mv.on("change", (v) => setDisplay(Math.floor(v)));
    return () => {
      controls.stop();
      unsub();
    };
  }, [inView, n, mv]);
  return (
    <div ref={ref} className="rounded-3xl border border-gold/25 bg-navy/50 p-6 text-center backdrop-blur">
      <div className="text-5xl font-extrabold text-gold md:text-6xl">
        {display}
        {s}
      </div>
      <div className="mt-3 text-sm text-cream/70 md:text-base">{l}</div>
    </div>
  );
}

/* ────────────────────── TESTIMONIALS ────────────────────── */

function Testimonials({ t }: { t: T }) {
  return (
    <Section eyebrow={t.testEyebrow} title={t.testTitle}>
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {t.testis.map((ti, i) => (
          <motion.figure
            key={ti.n}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="rounded-3xl border border-border/50 bg-card/60 p-7 backdrop-blur"
          >
            <div className="text-4xl leading-none text-gold">"</div>
            <blockquote className="mt-2 text-lg leading-8 text-cream/90">{ti.q}</blockquote>
            <figcaption className="mt-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gold/15 font-bold text-gold">
                {ti.n.charAt(0)}
              </div>
              <div>
                <div className="font-bold text-cream">{ti.n}</div>
                <div className="text-xs text-cream/60">{ti.r}</div>
              </div>
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </Section>
  );
}

/* ────────────────────── FINAL CTA ────────────────────── */

function FinalCta({ t, Arrow }: { t: T; Arrow: typeof ArrowLeft; dir: "rtl" | "ltr" }) {
  return (
    <section className="relative isolate overflow-hidden px-5 py-28 text-center sm:px-6 md:py-40 lg:px-8">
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
        className="mx-auto max-w-4xl text-balance text-5xl font-extrabold leading-[1.1] text-cream md:text-7xl lg:text-8xl"
      >
        {t.ctaTitle1}
        <br />
        {t.ctaTitle2}
        <span className="block bg-gradient-to-l from-gold via-gold-soft to-gold bg-clip-text text-transparent">
          {t.ctaTitle3}
        </span>
      </motion.h2>
      <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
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
    <section className={`relative px-5 py-20 sm:px-6 md:py-28 lg:px-8 ${muted ? "bg-navy/40" : ""}`}>
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl"
        >
          <div className="text-sm font-bold uppercase tracking-[0.2em] text-gold">{eyebrow}</div>
          <h2 className="mt-4 text-balance text-4xl font-extrabold leading-[1.1] text-cream md:text-6xl">
            {title}
          </h2>
        </motion.div>
        {children}
      </div>
    </section>
  );
}
