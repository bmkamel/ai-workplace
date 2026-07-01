import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpLeft, Sparkles, Building2, Briefcase, GraduationCap, Bot, LineChart, ShieldCheck, Play, Star } from "lucide-react";
import { SiteThemeShell } from "@/components/SiteThemeShell";

export const Route = createFileRoute("/")({
  component: HomePage,
  head: () => ({
    meta: [
      { title: "BMK — تدرّب داخل شركة افتراضية قبل وظيفتك الأولى" },
      { name: "description", content: "منصة BMK للمحاكاة المهنية: اعمل داخل شركات افتراضية بذكاء اصطناعي، أتقن SAP و Oracle، وابنِ خبرة حقيقية قبل أول وظيفة." },
    ],
  }),
});

/* Theme tokens are provided by <SiteThemeShell> via CSS variables:
   --th-bg  --th-fg  --th-accent  --th-alt  --th-muted  --th-soft  --th-font */
const cream = "var(--th-bg)";
const ink = "var(--th-fg)";
const clay = "var(--th-accent)";
const forest = "var(--th-alt)";
const sand = "var(--th-muted)";

function HomePage() {
  return (
    <SiteThemeShell>
      <div dir="rtl" className="min-h-screen">
        <Hero />
        <MarqueeStrip />
        <ProofBento />
        <SimulatorsSection />
        <JourneySection />
        <TestimonialSection />
        <FinalCTA />
      </div>
    </SiteThemeShell>
  );
}


/* ---------------- HERO ---------------- */
function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* grain / noise-ish backdrop shapes */}
      <div aria-hidden className="absolute -top-40 -left-40 h-[520px] w-[520px] rounded-full opacity-60 blur-3xl" style={{ background: `radial-gradient(circle, color-mix(in srgb, ${clay} 13%, transparent), transparent 60%)` }} />
      <div aria-hidden className="absolute top-20 -right-20 h-[420px] w-[420px] rounded-full opacity-70 blur-3xl" style={{ background: `radial-gradient(circle, color-mix(in srgb, ${forest} 13%, transparent), transparent 60%)` }} />

      <div className="relative mx-auto max-w-7xl px-6 pt-20 pb-24 md:pt-28 md:pb-32">
        {/* eyebrow */}
        <div className="flex items-center gap-3 text-sm flex-wrap">
          <span className="inline-flex items-center gap-2 rounded-full border px-3 py-1" style={{ borderColor: `color-mix(in srgb, ${ink} 13%, transparent)` }}>
            <span className="h-2 w-2 rounded-full animate-pulse" style={{ background: clay }} />
            صُنعت للخليج والشرق الأوسط · SA · AE · KW · QA · OM · BH
          </span>
          <span className="hidden md:inline text-xs opacity-60">From Learning → Professional Experience</span>
        </div>

        {/* editorial headline */}
        <h1
          className="mt-8 text-[30px] leading-[1.5] md:text-[64px] md:leading-[1.25] tracking-tight"
          style={{ fontFamily: "'Tajawal','Cairo','DM Serif Display', sans-serif", fontWeight: 800, letterSpacing: '-0.02em' }}
        >
          خبرة <span style={{ color: clay }}>محاسب خليجي</span> جاهز للسوق
          <br />
          قبل أوّل مقابلة عمل في الرياض أو دبي.
        </h1>

        <p className="mt-8 max-w-2xl text-lg md:text-xl opacity-80 leading-relaxed">
          BMK يُدرّبك داخل شركات افتراضية بمعايير السوق الخليجي — فوترة إلكترونية ZATCA،
          ضريبة الشركات الإماراتية، ضريبة القيمة المضافة الخليجية، وأنظمة SAP و Oracle
          كما تعمل فعلاً في أرامكو، إعمار، والقابضة.
        </p>


        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Link
            to="/auth"
            className="group inline-flex items-center gap-3 rounded-full px-7 py-4 text-base font-semibold transition-transform hover:-translate-y-0.5"
            style={{ background: ink, color: cream }}
          >
            ابدأ رحلتك مجاناً
            <ArrowUpLeft className="h-5 w-5 transition-transform group-hover:rotate-12" />
          </Link>
          <Link
            to="/about"
            className="inline-flex items-center gap-2 rounded-full border px-6 py-4 text-base font-medium hover:bg-black/5"
            style={{ borderColor: `color-mix(in srgb, ${ink} 20%, transparent)` }}
          >
            <Play className="h-4 w-4" />
            كيف تعمل المنصة؟
          </Link>
        </div>

        {/* asymmetric stat card cluster */}
        <div className="mt-20 grid grid-cols-12 gap-4 md:gap-6">
          <StatBlock className="col-span-6 md:col-span-3" k="14+" v="محاكي أنظمة ERP" bg={forest} fg={cream} />
          <StatBlock className="col-span-6 md:col-span-3" k="110+" v="مهارة ذكاء اصطناعي" bg={sand} fg={ink} />
          <StatBlock className="col-span-6 md:col-span-4" k="34" v="معيار IFRS / IPSAS بشرح عميق" bg={clay} fg="#fff" />
          <StatBlock className="col-span-6 md:col-span-2" k="24" v="تطبيق داخل سطح المكتب الافتراضي" bg={ink} fg={cream} />
        </div>
      </div>
    </section>
  );
}

function StatBlock({ k, v, bg, fg, className = "" }: { k: string; v: string; bg: string; fg: string; className?: string }) {
  return (
    <div className={`rounded-3xl p-6 md:p-8 ${className}`} style={{ background: bg, color: fg }}>
      <div className="text-4xl md:text-5xl" style={{ fontFamily: "'Tajawal','Cairo','DM Serif Display', sans-serif", fontWeight: 800, letterSpacing: '-0.02em' }}>{k}</div>
      <div className="mt-2 text-sm md:text-base opacity-90 leading-snug">{v}</div>
    </div>
  );
}

/* ---------------- MARQUEE ---------------- */
function MarqueeStrip() {
  const items = ["ZATCA e-Invoicing", "UAE Corporate Tax 9%", "GCC VAT", "SAP S/4HANA", "Oracle Fusion", "QuickBooks", "Microsoft Dynamics 365", "Odoo", "IFRS 15", "IPSAS 33", "SOCPA", "ADGM · DIFC", "AI Interviews", "NFT Certificates"];
  return (
    <section className="border-y" style={{ borderColor: `color-mix(in srgb, ${ink} 9%, transparent)`, background: cream }}>
      <div className="overflow-hidden py-5">
        <div className="flex animate-[marquee_40s_linear_infinite] gap-10 whitespace-nowrap">
          {[...items, ...items, ...items].map((t, i) => (
            <span key={i} className="text-sm md:text-base opacity-70 inline-flex items-center gap-3">
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: clay }} />
              {t}
            </span>
          ))}
        </div>
      </div>
      <style>{`@keyframes marquee { from { transform: translateX(0) } to { transform: translateX(-33.333%) } }`}</style>
    </section>
  );
}

/* ---------------- PROOF / BENTO WHY ---------------- */
function ProofBento() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-24 md:py-32">
      <div className="grid grid-cols-12 gap-6 items-end mb-14">
        <div className="col-span-12 md:col-span-7">
          <div className="text-xs uppercase tracking-[0.3em] opacity-60">لماذا BMK · صُنعت للخليج</div>
          <h2 className="mt-4 text-2xl md:text-4xl leading-[1.5]" style={{ fontFamily: "'Tajawal','Cairo','DM Serif Display', sans-serif", fontWeight: 800, letterSpacing: '-0.02em' }}>
            ليست كورسات. <span style={{ color: clay }}>وظيفة كاملة</span> في بيئة خليجية.
          </h2>
        </div>
        <p className="col-span-12 md:col-span-5 text-base md:text-lg opacity-75">
          شركات افتراضية بأسماء ومعاملات من قلب السوق — الرياض، جدة، دبي، أبوظبي، الدوحة، الكويت والمنامة.
          فواتير بالريال والدرهم، امتثال ZATCA و FTA، ومدير افتراضي يتحدث لغتك المهنية.
        </p>

      </div>

      <div className="grid grid-cols-12 gap-5">
        <BentoCard className="col-span-12 md:col-span-7 md:row-span-2" bg={ink} fg={cream}
          icon={<Building2 className="h-6 w-6" />}
          eyebrow="سطح مكتب افتراضي"
          title="شركة كاملة تفتح على شاشتك."
          body="بريد إلكتروني حقيقي، اجتماعات، مهام يومية تُولّد تلقائياً، 24 تطبيقاً محاسبياً ومالياً — كأنك موظف من اليوم الأول."
          accent={clay}
        />
        <BentoCard className="col-span-12 md:col-span-5" bg={sand} fg={ink}
          icon={<Bot className="h-6 w-6" />}
          eyebrow="مقابلة عمل ذكية"
          title="مقابلة صوتية أو مرئية بذكاء اصطناعي."
          body="أسئلة معايَرة بحسب رتبة الوظيفة، وتقييم فوري ينتهي بعرض عمل رقمي." accent={clay} />
        <BentoCard className="col-span-6 md:col-span-3" bg={clay} fg="#fff"
          icon={<LineChart className="h-6 w-6" />}
          eyebrow="ERP حقيقي"
          title="SAP · Oracle · QuickBooks."
          body="شاشات مطابقة، أكواد معاملات حقيقية (XK01 / ME21N)، وقيود تُولَّد آلياً."
          accent="#fff" />
        <BentoCard className="col-span-6 md:col-span-2" bg={forest} fg={cream}
          icon={<GraduationCap className="h-5 w-5" />}
          eyebrow="أكاديميات"
          title="IFRS + IPSAS بعمق."
          body="34 معياراً بشرح تحريري وتمارين تفاعلية."
          accent={clay} />
        <BentoCard className="col-span-12 md:col-span-5" bg="#fff" fg={ink}
          icon={<ShieldCheck className="h-6 w-6" />}
          eyebrow="شهادات موثّقة"
          title="شهادة PDF + NFT قابلة للتحقق."
          body="خبرة يستطيع صاحب العمل التأكد منها بضغطة زر." accent={clay} />
      </div>
    </section>
  );
}

function BentoCard({
  className = "", bg, fg, icon, eyebrow, title, body, accent,
}: { className?: string; bg: string; fg: string; icon: React.ReactNode; eyebrow: string; title: string; body: string; accent: string }) {
  return (
    <div className={`rounded-3xl p-7 md:p-9 flex flex-col justify-between min-h-[220px] ${className}`} style={{ background: bg, color: fg }}>
      <div className="flex items-center justify-between">
        <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] opacity-80">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full" style={{ background: `${accent}22`, color: accent }}>{icon}</span>
          {eyebrow}
        </div>
      </div>
      <div className="mt-8">
        <h3 className="text-2xl md:text-3xl leading-tight" style={{ fontFamily: "'Tajawal','Cairo','DM Serif Display', sans-serif", fontWeight: 800, letterSpacing: '-0.02em' }}>{title}</h3>
        <p className="mt-3 text-sm md:text-base opacity-80 leading-relaxed">{body}</p>
      </div>
    </div>
  );
}

/* ---------------- SIMULATORS ---------------- */
function SimulatorsSection() {
  const sims = [
    { name: "SAP S/4HANA", tag: "Fiori UX", note: "دورة P2P كاملة بأكواد المعاملات الحقيقية." },
    { name: "Oracle Fusion", tag: "Redwood", note: "إدارة أصول ثابتة، ذمم، وحسابات عامة." },
    { name: "QuickBooks", tag: "SMB", note: "محاكاة كاملة لشركة صغيرة/متوسطة." },
    { name: "Dynamics 365", tag: "Enterprise", note: "تقارير مالية IFRS جاهزة." },
  ];
  return (
    <section style={{ background: ink, color: cream }} className="py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex items-end justify-between flex-wrap gap-6 mb-12">
          <h2 className="text-2xl md:text-4xl leading-[1.5] max-w-3xl" style={{ fontFamily: "'Tajawal','Cairo','DM Serif Display', sans-serif", fontWeight: 800, letterSpacing: '-0.02em' }}>
            محاكيات ERP <span style={{ color: clay }}>مطابقة 100%</span> للأنظمة الحقيقية.
          </h2>
          <Link to="/simulation" className="text-sm underline underline-offset-4 opacity-80 hover:opacity-100">استكشف كل المحاكيات ←</Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          {sims.map((s) => (
            <div key={s.name} className="group rounded-3xl p-6 border transition-colors hover:bg-white/5" style={{ borderColor: `color-mix(in srgb, ${cream} 13%, transparent)` }}>
              <div className="text-xs uppercase tracking-[0.25em] opacity-60">{s.tag}</div>
              <div className="mt-4 text-2xl" style={{ fontFamily: "'Tajawal','Cairo','DM Serif Display', sans-serif", fontWeight: 800, letterSpacing: '-0.02em' }}>{s.name}</div>
              <p className="mt-3 text-sm opacity-75 leading-relaxed">{s.note}</p>
              <div className="mt-6 inline-flex items-center gap-2 text-sm" style={{ color: clay }}>
                جرّب المحاكي <ArrowUpLeft className="h-4 w-4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- JOURNEY ---------------- */
function JourneySection() {
  const steps = [
    { n: "01", t: "أنشئ حسابك", d: "نبني ملفك المهني ونحلّل مستواك بالذكاء الاصطناعي." },
    { n: "02", t: "مقابلة افتراضية", d: "صوت أو فيديو مع مقيّم AI — تقييم فوري." },
    { n: "03", t: "عرض وعقد عمل", d: "شروط، ساعات، ومسار تدريبي مُخصَّص." },
    { n: "04", t: "ابدأ الدوام", d: "مهام يومية، ERP حقيقي، مدير يتابعك." },
    { n: "05", t: "شهادة موثّقة", d: "PDF + NFT + سجل خبرة قابل للتحقق." },
  ];
  return (
    <section className="mx-auto max-w-7xl px-6 py-24 md:py-32">
      <div className="text-xs uppercase tracking-[0.3em] opacity-60">الرحلة</div>
      <h2 className="mt-4 text-2xl md:text-4xl leading-[1.5] max-w-3xl" style={{ fontFamily: "'Tajawal','Cairo','DM Serif Display', sans-serif", fontWeight: 800, letterSpacing: '-0.02em' }}>
        من التسجيل إلى <span style={{ color: clay }}>خبرة حقيقية</span> — خمس محطات.
      </h2>
      <ol className="mt-14 grid grid-cols-1 md:grid-cols-5 gap-4">
        {steps.map((s, i) => (
          <li key={s.n} className="relative rounded-2xl p-6 border" style={{ borderColor: `color-mix(in srgb, ${ink} 9%, transparent)`, background: i % 2 ? sand : "#fff" }}>
            <div className="text-5xl" style={{ fontFamily: "'Tajawal','Cairo','DM Serif Display', sans-serif", fontWeight: 800, letterSpacing: '-0.02em', color: clay }}>{s.n}</div>
            <div className="mt-4 text-lg font-semibold">{s.t}</div>
            <p className="mt-2 text-sm opacity-75">{s.d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ---------------- TESTIMONIAL ---------------- */
function TestimonialSection() {
  return (
    <section className="py-24 md:py-32" style={{ background: sand }}>
      <div className="mx-auto max-w-5xl px-6 text-center">
        <div className="flex justify-center gap-1 mb-8" style={{ color: clay }}>
          {[...Array(5)].map((_, i) => <Star key={i} className="h-5 w-5 fill-current" />)}
        </div>
        <blockquote className="text-3xl md:text-5xl leading-[1.2]" style={{ fontFamily: "'Tajawal','Cairo','DM Serif Display', sans-serif", fontWeight: 800, letterSpacing: '-0.02em' }}>
          "دخلت أوّل مقابلة في دبي وأنا <span style={{ color: clay }}>عارف SAP</span> وZATCA
          كأني اشتغلت سنة. الفرق واضح من أوّل خمس دقائق."
        </blockquote>
        <div className="mt-8 text-sm opacity-70">— محاسب سعودي، تعيين في شركة مقرها دبي خلال 6 أسابيع</div>

      </div>
    </section>
  );
}

/* ---------------- FINAL CTA ---------------- */
function FinalCTA() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-24 md:py-32">
      <div className="rounded-[36px] p-10 md:p-20 relative overflow-hidden" style={{ background: ink, color: cream }}>
        <div aria-hidden className="absolute -top-20 -right-20 h-96 w-96 rounded-full blur-3xl opacity-40" style={{ background: clay }} />
        <div className="relative grid md:grid-cols-2 gap-10 items-end">
          <h2 className="text-4xl md:text-6xl leading-[1.05]" style={{ fontFamily: "'Tajawal','Cairo','DM Serif Display', sans-serif", fontWeight: 800, letterSpacing: '-0.02em' }}>
            وظيفتك الأولى تبدأ اليوم — <span style={{ color: clay }}>افتراضياً</span>.
          </h2>
          <div>
            <p className="opacity-80 mb-8 text-lg">
              انضم لآلاف المتدرّبين الذين يبنون خبرتهم داخل BMK. مجاناً للبدء، بدون بطاقة ائتمان.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/auth" className="inline-flex items-center gap-2 rounded-full px-7 py-4 font-semibold" style={{ background: clay, color: "#fff" }}>
                <Sparkles className="h-5 w-5" /> أنشئ حسابك المجاني
              </Link>
              <Link to="/career-paths" className="inline-flex items-center gap-2 rounded-full border px-6 py-4" style={{ borderColor: `color-mix(in srgb, ${cream} 20%, transparent)`, color: cream }}>
                <Briefcase className="h-4 w-4" /> استعرض المسارات المهنية
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
