import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, useScroll, useTransform, useInView, useMotionValue, animate } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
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

export const Route = createFileRoute("/")({
  component: HomePage,
  head: () => ({
    meta: [
      { title: "BMK — عِش مسيرتك المهنية قبل أول وظيفة" },
      {
        name: "description",
        content:
          "منصة محاكاة مهنية مدعومة بالذكاء الاصطناعي: انضم إلى شركات افتراضية، اعمل على مشاريع حقيقية، واحصل على خبرة عملية قبل دخول سوق العمل.",
      },
      { property: "og:title", content: "BMK — عِش مسيرتك المهنية قبل أول وظيفة" },
      { property: "og:description", content: "شركات افتراضية تعمل بالذكاء الاصطناعي — للتدريب المهني الحقيقي." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

/* ────────────────────── PAGE ────────────────────── */

function HomePage() {
  return (
    <div dir="rtl" className="relative min-h-screen overflow-x-hidden bg-navy-deep text-cream selection:bg-gold/30">
      <AmbientBackground />
      <Hero />
      <JourneyRoadmap />
      <MeetAICompany />
      <VirtualWorkplace />
      <EnterpriseSoftware />
      <WhyDifferent />
      <ImpactStats />
      <Testimonials />
      <FinalCta />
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

function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section ref={ref} className="relative isolate flex min-h-[92vh] items-center overflow-hidden">
      {/* Cinematic backdrop video */}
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
            AI-Powered Enterprise Career Simulation
          </span>

          <h1 className="mt-8 text-balance text-5xl font-extrabold leading-[1.05] tracking-tight text-cream sm:text-6xl md:text-7xl lg:text-[5.5rem]">
            عِش مسيرتك المهنية
            <br />
            <span className="bg-gradient-to-l from-gold via-gold-soft to-gold bg-clip-text text-transparent">
              قبل أول وظيفة
            </span>
          </h1>

          <p className="mx-auto mt-8 max-w-2xl text-pretty text-lg leading-8 text-cream/70 md:text-xl">
            انضم إلى شركات افتراضية تعمل بالذكاء الاصطناعي — تعمل على مشاريع حقيقية، تستخدم أنظمة المؤسسات، تحلّ تحديات الأعمال، وتحصل على إرشاد مهني قبل دخول سوق العمل.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
            <Link
              to="/auth"
              className="group inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-gold px-8 py-4 text-lg font-bold text-navy-deep shadow-[0_20px_60px_-15px_color-mix(in_oklab,var(--gold)_60%,transparent)] transition hover:-translate-y-0.5 hover:bg-gold-soft sm:w-auto"
            >
              ابدأ مسيرتك المهنية
              <ArrowLeft className="h-5 w-5 transition group-hover:-translate-x-1" />
            </Link>
            <Link
              to="/simulation"
              className="inline-flex w-full items-center justify-center gap-3 rounded-2xl border border-gold/40 bg-navy/40 px-8 py-4 text-lg font-semibold text-cream backdrop-blur-md transition hover:border-gold hover:bg-navy-light/30 sm:w-auto"
            >
              <Play className="h-4 w-4 text-gold" />
              شاهد عرضاً في 60 ثانية
            </Link>
          </div>
        </motion.div>

        {/* Floating dashboards preview */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.4 }}
          className="relative mx-auto mt-16 grid max-w-5xl grid-cols-2 gap-3 md:grid-cols-4"
        >
          {[
            { icon: <LineChart className="h-4 w-4" />, l: "التدفق النقدي", v: "+18.4%" },
            { icon: <Briefcase className="h-4 w-4" />, l: "المهام النشطة", v: "24" },
            { icon: <Users className="h-4 w-4" />, l: "الفريق", v: "12 موظف" },
            { icon: <BadgeCheck className="h-4 w-4" />, l: "التقييم", v: "A+" },
          ].map((c, i) => (
            <motion.div
              key={c.l}
              initial={{ y: 0 }}
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 4 + i * 0.5, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 }}
              className="rounded-2xl border border-gold/20 bg-navy/50 p-4 text-right backdrop-blur-xl"
            >
              <div className="flex items-center justify-between text-cream/60">
                <span className="text-xs">{c.l}</span>
                <span className="rounded-lg bg-gold/10 p-1.5 text-gold">{c.icon}</span>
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

const JOURNEY = [
  { icon: <FileCheck2 className="h-5 w-5" />, t: "السيرة الذاتية" },
  { icon: <Brain className="h-5 w-5" />, t: "تقييم المهارات" },
  { icon: <MessageSquare className="h-5 w-5" />, t: "المقابلة" },
  { icon: <Briefcase className="h-5 w-5" />, t: "عرض العمل" },
  { icon: <UserCheck className="h-5 w-5" />, t: "الاستقبال" },
  { icon: <GraduationCap className="h-5 w-5" />, t: "التدريب" },
  { icon: <CalendarClock className="h-5 w-5" />, t: "العمل اليومي" },
  { icon: <FolderKanban className="h-5 w-5" />, t: "المشاريع" },
  { icon: <ClipboardCheck className="h-5 w-5" />, t: "تقييم الأداء" },
  { icon: <TrendingUp className="h-5 w-5" />, t: "الترقية" },
  { icon: <Award className="h-5 w-5" />, t: "شهادة رقمية" },
];

function JourneyRoadmap() {
  return (
    <Section eyebrow="رحلة مهنية تفاعلية" title="من السيرة الذاتية إلى الشهادة الرقمية">
      <div className="relative mx-auto mt-14 max-w-6xl">
        <div className="absolute inset-x-0 top-[54px] hidden h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent md:block" />
        <div className="grid gap-3 md:grid-cols-11">
          {JOURNEY.map((step, i) => (
            <motion.div
              key={step.t}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: i * 0.05 }}
              className="group relative flex flex-col items-center text-center"
            >
              <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl border border-gold/40 bg-navy/70 text-gold shadow-[0_0_30px_-8px_color-mix(in_oklab,var(--gold)_40%,transparent)] transition group-hover:scale-110 group-hover:border-gold">
                {step.icon}
              </div>
              <div className="mt-3 text-xs font-semibold text-cream/80 md:text-sm">{step.t}</div>
              <div className="mt-1 text-[10px] text-gold/60">{String(i + 1).padStart(2, "0")}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ────────────────────── AI COMPANY ────────────────────── */

const EXECS = [
  { icon: <Building2 />, role: "الرئيس التنفيذي", desc: "يحدد الرؤية الاستراتيجية ويقود الاجتماعات التنفيذية." },
  { icon: <Users />, role: "مدير الموارد البشرية", desc: "يوظفك، يقيّم أداءك، ويصمم مسارك الوظيفي." },
  { icon: <Wallet />, role: "المدير المالي", desc: "يراجع القيود، الميزانيات، والقوائم المالية." },
  { icon: <Boxes />, role: "مدير العمليات", desc: "يوزّع المهام اليومية ويتابع مؤشرات الإنتاج." },
  { icon: <Megaphone />, role: "مدير المبيعات", desc: "يقود فريق العملاء ومفاوضات العقود." },
  { icon: <ShieldCheck />, role: "المدقق الداخلي", desc: "يراجع الالتزام والضوابط ويرفع التقارير." },
  { icon: <Scale />, role: "المستشار القانوني", desc: "يراجع العقود ويضمن الامتثال التنظيمي." },
  { icon: <Cpu />, role: "مدير تقنية المعلومات", desc: "يدير أنظمة ERP وأمن البيانات." },
];

function MeetAICompany() {
  const [active, setActive] = useState(0);
  return (
    <Section eyebrow="تعرّف على شركتك" title="مديرون تنفيذيون بالذكاء الاصطناعي" muted>
      <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-2">
          {EXECS.map((e, i) => (
            <button
              key={e.role}
              onClick={() => setActive(i)}
              className={`group flex flex-col items-start rounded-2xl border p-4 text-right transition ${
                active === i
                  ? "border-gold bg-navy shadow-[0_0_40px_-10px_color-mix(in_oklab,var(--gold)_60%,transparent)]"
                  : "border-border/40 bg-card/40 hover:border-gold/50"
              }`}
            >
              <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${active === i ? "bg-gold text-navy-deep" : "bg-gold/10 text-gold"}`}>
                {e.icon}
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
            {EXECS[active].icon}
          </div>
          <h3 className="mt-5 text-3xl font-extrabold text-cream">{EXECS[active].role}</h3>
          <p className="mt-3 text-lg leading-8 text-cream/70">{EXECS[active].desc}</p>
          <ul className="mt-6 space-y-3 text-cream/80">
            {["يرسل لك رسائل يومية بمهام حقيقية", "يقيّم أداءك أسبوعياً بمعايير مهنية", "يوجّهك بجلسات إرشاد شخصية"].map((li) => (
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

const DEPTS = [
  { icon: <Wallet />, t: "المالية" },
  { icon: <Users />, t: "الموارد البشرية" },
  { icon: <Megaphone />, t: "المبيعات" },
  { icon: <ClipboardList />, t: "المشتريات" },
  { icon: <Truck />, t: "سلسلة التوريد" },
  { icon: <BarChart3 />, t: "التسويق" },
  { icon: <Gavel />, t: "الشؤون القانونية" },
  { icon: <ShieldCheck />, t: "التدقيق الداخلي" },
  { icon: <Cpu />, t: "تقنية المعلومات" },
];

function VirtualWorkplace() {
  return (
    <Section eyebrow="بيئة العمل الافتراضية" title="ادخل الأقسام واعمل كموظف حقيقي">
      <div className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-3">
        {DEPTS.map((d, i) => (
          <motion.div
            key={d.t}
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
              {d.icon}
            </div>
            <div className="mt-4 text-xl font-bold text-cream">{d.t}</div>
            <div className="mt-1 text-sm text-cream/60">مهام يومية · بيانات حقيقية · تقييم مباشر</div>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}

/* ────────────────────── ENTERPRISE SOFTWARE ────────────────────── */

const SOFTWARE = ["SAP S/4HANA", "Oracle Fusion", "Microsoft Dynamics 365", "Power BI", "Excel", "QuickBooks", "Odoo", "ERPNext", "NetSuite"];

function EnterpriseSoftware() {
  return (
    <Section eyebrow="أنظمة المؤسسات" title="تدرّب على البرامج التي تعمل بها الشركات فعلياً" muted>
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

function WhyDifferent() {
  const rows = [
    { l: "مشاهدة فيديوهات", r: "أداء مهام حقيقية" },
    { l: "قراءة نظريات", r: "اتخاذ قرارات أعمال" },
    { l: "حفظ المفاهيم", r: "إرشاد ذكاء اصطناعي" },
    { l: "تعلّم سلبي", r: "أنظمة ERP فعلية" },
    { l: "بدون خبرة عملية", r: "تقييمات أداء وشهادة موثقة" },
  ];
  return (
    <Section eyebrow="ما الفرق" title="ليست دورة تعليمية. إنها وظيفة كاملة.">
      <div className="mt-12 overflow-hidden rounded-3xl border border-border/50">
        <div className="grid grid-cols-2 bg-navy/70 text-sm font-bold uppercase tracking-wider">
          <div className="p-5 text-cream/50">التعلم التقليدي</div>
          <div className="p-5 text-gold">BMK Simulation</div>
        </div>
        {rows.map((row, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.06 }}
            className="grid grid-cols-2 border-t border-border/40"
          >
            <div className="p-5 text-cream/45 line-through decoration-cream/25 md:p-6">{row.l}</div>
            <div className="bg-card/60 p-5 font-semibold text-cream md:p-6">
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-gold shadow-[0_0_10px_var(--gold)]" />
                {row.r}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}

/* ────────────────────── STATS ────────────────────── */

const STATS = [
  { n: 500, s: "+", l: "محاكاة أعمال" },
  { n: 1000, s: "+", l: "مهمة مهنية" },
  { n: 100, s: "+", l: "مرشد بالذكاء الاصطناعي" },
  { n: 50, s: "+", l: "شركة افتراضية" },
];

function ImpactStats() {
  return (
    <Section eyebrow="الأثر" title="منصة بحجم مؤسسة" muted>
      <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
        {STATS.map((s) => (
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

const TESTIS = [
  { q: "شعرت أنني أعمل داخل شركة حقيقية.", n: "سارة أ.", r: "محاسبة حديثة التخرج" },
  { q: "اكتسبت الثقة قبل أول مقابلة عمل.", n: "خالد م.", r: "محلل مالي" },
  { q: "أخيراً فهمت أنظمة ERP بشكل عملي.", n: "نور ح.", r: "مدققة داخلية" },
];

function Testimonials() {
  return (
    <Section eyebrow="قصص التحوّل" title="ماذا يقول من مرّوا بالتجربة">
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {TESTIS.map((t, i) => (
          <motion.figure
            key={t.n}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="rounded-3xl border border-border/50 bg-card/60 p-7 backdrop-blur"
          >
            <div className="text-4xl leading-none text-gold">"</div>
            <blockquote className="mt-2 text-lg leading-8 text-cream/90">{t.q}</blockquote>
            <figcaption className="mt-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gold/15 font-bold text-gold">
                {t.n.charAt(0)}
              </div>
              <div>
                <div className="font-bold text-cream">{t.n}</div>
                <div className="text-xs text-cream/60">{t.r}</div>
              </div>
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </Section>
  );
}

/* ────────────────────── FINAL CTA ────────────────────── */

function FinalCta() {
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
        مسيرتك المهنية لا تبدأ
        <br />
        بعد التخرج.
        <span className="block bg-gradient-to-l from-gold via-gold-soft to-gold bg-clip-text text-transparent">
          تبدأ هنا.
        </span>
      </motion.h2>
      <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
        <Link
          to="/auth"
          className="group inline-flex items-center gap-3 rounded-2xl bg-gold px-10 py-5 text-lg font-bold text-navy-deep shadow-[0_20px_60px_-15px_color-mix(in_oklab,var(--gold)_60%,transparent)] hover:bg-gold-soft"
        >
          ابدأ مجاناً اليوم
          <ArrowLeft className="h-5 w-5 transition group-hover:-translate-x-1" />
        </Link>
        <Link
          to="/about"
          className="text-lg font-semibold text-cream/70 underline-offset-4 hover:text-gold hover:underline"
        >
          تعرّف على القصة →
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
