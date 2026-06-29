import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Building2,
  GraduationCap,
  LineChart,
  Award,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Briefcase,
  Mail,
  Phone,
  MessageCircle,
  Compass,
  Search,
  MessagesSquare,
  BookOpen,
  FileSignature,
  Monitor,
  BadgeCheck,
  Calculator,
  Receipt,
  Wallet,
  Users,
  ShieldCheck,
  Database,
  Bot,
  Brain,
  Trophy,
  PlayCircle,
  CheckCircle2,
  Globe2,
  Layers,
} from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { Section, SectionHeading, BulletList } from "@/components/site/Section";
import { VideoHero } from "@/components/VideoHero";
import heroVideo from "@/assets/hero-marketing.mp4.asset.json";
import { useSiteContent } from "@/hooks/use-site-content";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BMK — من التعلم إلى الخبرة المهنية" },
      {
        name: "description",
        content:
          "منصة عربية متخصصة للمحاكاة المهنية والتدريب العملي للمحاسبين والماليين. تدرّب داخل شركات افتراضية واكتسب خبرة قابلة للقياس.",
      },
      { property: "og:title", content: "BMK — المنصة العربية الأولى للمحاكاة المهنية" },
      {
        property: "og:description",
        content: "من التعلم إلى الخبرة المهنية — شركات افتراضية، أنظمة محاسبية، IFRS و IPSAS.",
      },
      { property: "og:url", content: "/" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: HomePage,
});

function HomePage() {
  const { t, lang, dir } = useLang();
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;
  const ar = lang === "ar";
  const { c, url } = useSiteContent();

  const journey = [
    { icon: Compass, ar: "اكتشف نفسك", en: "Discover", desc_ar: "تحليل سيرتك الذاتية وترشيح المسار المناسب", desc_en: "AI CV analysis & path matching" },
    { icon: Search, ar: "تقدّم للوظائف", en: "Apply", desc_ar: "وظائف افتراضية بشروط وخبرات محددة", desc_en: "Virtual jobs with real requirements" },
    { icon: MessagesSquare, ar: "مقابلة ذكية", en: "Interview", desc_ar: "مقابلة بالصوت أو الفيديو أو الكتابة", desc_en: "Voice / Video / Text interviews" },
    { icon: BookOpen, ar: "خطة تدريب", en: "Training", desc_ar: "مسار تعلم مخصص يولّده الذكاء الاصطناعي", desc_en: "AI-personalized curriculum" },
    { icon: FileSignature, ar: "عقد العمل", en: "Contract", desc_ar: "توقيع رقمي وبدء التجربة المهنية", desc_en: "Digital onboarding & contract" },
    { icon: Monitor, ar: "بيئة العمل", en: "Workspace", desc_ar: "مكتب افتراضي بمهام يومية وأنظمة ERP", desc_en: "Virtual office, daily tasks, ERP" },
    { icon: BadgeCheck, ar: "شهادة موثقة", en: "Certificate", desc_ar: "شهادة قابلة للتحقق ببصمة رقمية", desc_en: "Verifiable digital certificate" },
  ];

  const simulators = [
    { name: "SAP S/4HANA", to: "/erp-sap" },
    { name: "Oracle Fusion", to: "/erp-oracle" },
    { name: "QuickBooks", to: "/erp-qb" },
    { name: "Dynamics 365", to: "/erp-dynamics" },
    { name: "NetSuite", to: "/erp-netsuite" },
    { name: "Workday", to: "/erp-workday" },
    { name: "Odoo", to: "/erp-odoo" },
    { name: "Sage X3", to: "/erp-sage" },
  ];

  const modules = [
    { icon: Calculator, ar: "محاسبة عامة", en: "General Ledger" },
    { icon: Receipt, ar: "ضرائب وVAT", en: "Tax & VAT" },
    { icon: Wallet, ar: "خزينة وبنوك", en: "Treasury" },
    { icon: Users, ar: "رواتب وموارد", en: "Payroll & HR" },
    { icon: ShieldCheck, ar: "تدقيق وحوكمة", en: "Audit & GRC" },
    { icon: Database, ar: "مخزون وأصول", en: "Inventory & Assets" },
    { icon: Brain, ar: "ذكاء اصطناعي", en: "AI Workforce" },
    { icon: Layers, ar: "IFRS / IPSAS", en: "Standards" },
  ];

  return (
    <>
      {/* ============== HERO ============== */}
      <section className="hero-gradient relative overflow-hidden">
        <div className="absolute inset-0 opacity-30 pointer-events-none">
          <div className="absolute top-1/4 -start-20 h-72 w-72 rounded-full bg-gold/20 blur-3xl" />
          <div className="absolute bottom-0 end-0 h-96 w-96 rounded-full bg-navy-light/40 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 lg:px-8 py-20 md:py-28 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 text-center lg:text-start">
            <p className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/5 px-4 py-1.5 text-xs font-medium text-gold tracking-wider uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              {c("home.hero.eyebrow", t.home.heroEyebrow)}
            </p>
            <h1 className="mt-6 font-display text-4xl md:text-6xl lg:text-7xl font-bold text-cream leading-[1.1]">
              {c("home.hero.title", t.home.heroTitle)}
            </h1>
            <p className="mt-6 text-base md:text-lg text-cream/75 leading-relaxed max-w-2xl mx-auto lg:mx-0">
              {c("home.hero.subtitle", t.home.heroSubtitle)}
            </p>

            <div className="mt-8 flex flex-wrap gap-3 justify-center lg:justify-start">
              <Link
                to="/auth"
                className="inline-flex items-center gap-2 rounded-md bg-gold px-6 py-3 font-semibold text-navy-deep hover:bg-gold-soft transition-all hover:scale-[1.02] shadow-lg shadow-gold/20"
              >
                {c("home.hero.cta_primary", ar ? "ابدأ رحلتك المجانية" : "Start Free Journey")}
                <Arrow className="h-4 w-4" />
              </Link>
              <Link
                to="/simulation"
                className="inline-flex items-center gap-2 rounded-md border border-gold/50 px-6 py-3 font-semibold text-cream hover:bg-gold/10 transition-colors"
              >
                <PlayCircle className="h-4 w-4" />
                {c("home.hero.cta_secondary", ar ? "شاهد المحاكاة" : "Watch Demo")}
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 justify-center lg:justify-start text-xs text-cream/60">
              {[
                ar ? "بدون بطاقة ائتمان" : "No credit card",
                ar ? "عربي و English" : "Arabic & English",
                ar ? "شهادات موثقة" : "Verifiable certificates",
              ].map((it) => (
                <span key={it} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-gold" />
                  {it}
                </span>
              ))}
            </div>

            <p className="mt-8 text-sm italic text-gold/80 font-display">
              {t.site.taglineEn} · {t.site.tagline}
            </p>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <VideoHero
              src={url("home.hero.video_url", heroVideo.url)}
              aspect="aspect-video"
              overlay={
                <div className="absolute bottom-4 start-4 text-xs uppercase tracking-wider text-gold/90 font-display">
                  BMK · Career Simulation
                </div>
              }
            />
            <div className="card-elevated p-4 grid grid-cols-2 gap-3">
              {t.home.stats.map((s) => (
                <div
                  key={s.label}
                  className="rounded-lg border border-border/60 bg-navy-deep/40 p-4 text-center"
                >
                  <div className="font-display text-xl md:text-2xl font-bold text-gold">
                    {s.value}
                  </div>
                  <div className="mt-1 text-xs text-cream/70 leading-snug">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============== TRUSTED ERP STRIP ============== */}
      <section className="border-y border-border/40 bg-navy-deep/40">
        <div className="mx-auto max-w-7xl px-4 lg:px-8 py-6">
          <p className="text-center text-[11px] uppercase tracking-[0.2em] text-cream/50 mb-4">
            {ar ? "محاكاة لأشهر أنظمة ERP العالمية" : "Simulating the world's top ERP systems"}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {simulators.map((s) => (
              <Link
                key={s.name}
                to={s.to}
                className="rounded-md border border-border/40 bg-navy/40 px-3 py-2.5 text-center text-xs font-medium text-cream/80 hover:border-gold/50 hover:text-gold hover:bg-gold/5 transition-colors"
              >
                {s.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============== JOURNEY TIMELINE ============== */}
      <Section>
        <SectionHeading
          title={ar ? "رحلتك المهنية في 7 مراحل" : "Your 7-Stage Career Journey"}
          subtitle={
            ar
              ? "من تحليل سيرتك الذاتية حتى الحصول على شهادة خبرة قابلة للتحقق — تجربة موجهة بالذكاء الاصطناعي."
              : "From CV analysis to a verifiable experience certificate — an AI-guided journey."
          }
          align="center"
        />

        <div className="relative">
          <div className="hidden lg:block absolute top-12 start-0 end-0 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {journey.map((step, i) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.en}
                  className="relative card-elevated p-4 text-center hover:border-gold/60 hover:translate-y-[-2px] transition-all"
                >
                  <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-gold/15 text-gold ring-4 ring-navy">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="mt-2 text-[10px] font-bold tracking-widest text-gold/80">
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <h3 className="mt-1 font-display text-sm font-semibold text-cream">
                    {ar ? step.ar : step.en}
                  </h3>
                  <p className="mt-1 text-[11px] text-cream/60 leading-relaxed">
                    {ar ? step.desc_ar : step.desc_en}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-8 text-center">
          <Link
            to="/auth"
            className="inline-flex items-center gap-2 text-gold hover:gap-3 transition-all font-semibold text-sm"
          >
            {ar ? "ابدأ المرحلة الأولى مجاناً" : "Start stage one for free"}
            <Arrow className="h-4 w-4" />
          </Link>
        </div>
      </Section>

      {/* ============== PROBLEM + SOLUTION ============== */}
      <Section>
        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <SectionHeading title={t.home.problemTitle} subtitle={t.home.problemSubtitle} />
            <BulletList items={t.home.problems} />
          </div>
          <div className="card-elevated p-8 relative overflow-hidden">
            <div className="absolute -top-10 -end-10 h-40 w-40 rounded-full bg-gold/10 blur-2xl" />
            <span className="relative inline-block rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold text-gold tracking-wider uppercase">
              {ar ? "الحل" : "Our Solution"}
            </span>
            <h3 className="relative mt-4 font-display text-2xl text-cream leading-snug">
              {t.home.solutionTitle}
            </h3>
            <p className="relative mt-3 text-cream/75 leading-relaxed">{t.home.solutionText}</p>
            <div className="gold-divider my-6" />
            <Link
              to="/simulation"
              className="relative inline-flex items-center gap-2 text-gold hover:gap-3 transition-all font-semibold"
            >
              {t.home.ctaSecondary} <Arrow className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </Section>

      {/* ============== PILLARS ============== */}
      <Section>
        <SectionHeading title={t.home.statsTitle} align="center" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {t.home.pillars.map((p, i) => {
            const icons = [Building2, Briefcase, GraduationCap, LineChart];
            const Icon = icons[i];
            return (
              <div
                key={p.title}
                className="card-elevated p-6 hover:border-gold/60 hover:translate-y-[-2px] transition-all group"
              >
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-md bg-gold/15 text-gold group-hover:bg-gold group-hover:text-navy-deep transition-colors">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-semibold text-cream">{p.title}</h3>
                <p className="mt-2 text-sm text-cream/70 leading-relaxed">{p.text}</p>
              </div>
            );
          })}
        </div>
      </Section>

      {/* ============== MODULES GRID ============== */}
      <Section>
        <SectionHeading
          title={ar ? "منظومة وحدات متكاملة" : "Integrated Module Ecosystem"}
          subtitle={
            ar
              ? "أكثر من 37 وحدة متخصصة تغطي كل ما يحتاجه المحاسب والمالي في بيئة عمل حقيقية."
              : "37+ specialized modules covering every accountant and finance professional's needs."
          }
          align="center"
        />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {modules.map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.en}
                className="card-elevated p-5 flex items-center gap-3 hover:border-gold/60 transition-colors"
              >
                <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-gold/15 text-gold">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="text-sm font-semibold text-cream">{ar ? m.ar : m.en}</div>
              </div>
            );
          })}
        </div>
      </Section>

      {/* ============== AI BANNER ============== */}
      <Section>
        <div className="card-elevated p-8 md:p-12 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-gold/10 via-transparent to-navy-light/20 pointer-events-none" />
          <div className="relative grid md:grid-cols-2 gap-8 items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/5 px-3 py-1 text-xs font-semibold text-gold tracking-wider uppercase">
                <Bot className="h-3.5 w-3.5" />
                {ar ? "قوة الذكاء الاصطناعي" : "AI Powered"}
              </span>
              <h3 className="mt-4 font-display text-2xl md:text-3xl font-bold text-cream leading-tight">
                {ar
                  ? "24 خبيراً افتراضياً يعملون معك على مدار الساعة"
                  : "24 AI Experts Working With You 24/7"}
              </h3>
              <p className="mt-3 text-cream/75 leading-relaxed">
                {ar
                  ? "مدير مالي، مدقق، خبير ضرائب، مدرب مهني… شخصيات افتراضية ذكية ترافقك في كل مرحلة وتعطيك تغذية راجعة لحظية."
                  : "Virtual CFO, auditor, tax advisor, career coach… intelligent agents guiding you with real-time feedback at every stage."}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/auth"
                  className="inline-flex items-center gap-2 rounded-md bg-gold px-5 py-2.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft transition-colors"
                >
                  {ar ? "جرّب الآن" : "Try Now"}
                  <Arrow className="h-4 w-4" />
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: Brain, label: ar ? "تحليل ذكي" : "Smart Analysis" },
                { icon: MessagesSquare, label: ar ? "مقابلات صوتية" : "Voice Interviews" },
                { icon: Trophy, label: ar ? "تقييم لحظي" : "Live Scoring" },
                { icon: BookOpen, label: ar ? "تعلم مخصص" : "Adaptive Learning" },
                { icon: ShieldCheck, label: ar ? "كشف الاحتيال" : "Fraud Detection" },
                { icon: Globe2, label: ar ? "متعدد اللغات" : "Multilingual" },
              ].map((c) => {
                const Icon = c.icon;
                return (
                  <div
                    key={c.label}
                    className="rounded-lg border border-border/60 bg-navy-deep/50 p-3 text-center hover:border-gold/60 transition-colors"
                  >
                    <Icon className="h-5 w-5 text-gold mx-auto" />
                    <div className="mt-1.5 text-[11px] text-cream/75 leading-tight">{c.label}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Section>

      {/* ============== BMK FUTURE LEADERS ============== */}
      <Section>
        <div className="card-elevated p-8 md:p-12 relative overflow-hidden border-gold/40">
          <div className="absolute inset-0 bg-gradient-to-tr from-gold/15 via-transparent to-navy-light/30 pointer-events-none" />
          <div className="relative grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-gold/10 px-3 py-1 text-xs font-bold tracking-widest uppercase text-gold">
                <Trophy className="h-3.5 w-3.5" />
                {ar ? "جديد · للأعمار 15–18" : "New · Ages 15–18"}
              </span>
              <h3 className="mt-4 font-display text-2xl md:text-4xl font-bold text-cream leading-tight">
                {ar ? "BMK Future Leaders — قادة أعمال المستقبل" : "BMK Future Leaders — Build Your First Startup"}
              </h3>
              <p className="mt-3 text-cream/80 leading-relaxed">
                {ar
                  ? "محاكاة ريادة أعمال للمراهقين: أنشئ شركتك مع أصدقائك، وزّعوا الأدوار (CEO, CFO, CMO…)، أديروا النقد والمخزون والمبيعات، وارفعوا سمعة شركتكم في تحديات أسبوعية مع مدرّبين بالذكاء الاصطناعي."
                  : "An entrepreneurship simulator for teens: create a startup with friends, assign roles (CEO, CFO, CMO…), manage cash, inventory and sales, and climb the leaderboard through weekly challenges with AI mentors."}
              </p>
              <ul className="mt-5 grid sm:grid-cols-2 gap-2 text-sm text-cream/80">
                {(ar
                  ? ["فرق متعددة الأدوار", "دردشة فورية وأجندة مواعيد", "بعثات ديناميكية", "مدرّبون سقراطيون بالذكاء", "محو الأمية المالية", "متصدرون عالميون"]
                  : ["Multiplayer team roles", "Realtime chat & calendar", "Dynamic missions", "Socratic AI mentors", "Financial literacy", "Global leaderboard"]
                ).map((it) => (
                  <li key={it} className="inline-flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-gold shrink-0" />
                    {it}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/auth"
                  search={{ track: "teens" as const }}
                  className="inline-flex items-center gap-2 rounded-md bg-gold px-5 py-2.5 text-sm font-bold text-navy-deep hover:bg-gold-soft shadow-lg shadow-gold/20"
                >
                  {ar ? "ابدأ شركتك الآن" : "Launch your startup"}
                  <Arrow className="h-4 w-4" />
                </Link>
                <Link
                  to="/auth"
                  className="inline-flex items-center gap-2 rounded-md border border-gold/50 px-5 py-2.5 text-sm font-semibold text-cream hover:bg-gold/10"
                >
                  {ar ? "انضم لفريق صديقك" : "Join a friend's team"}
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              {[
                { k: "CEO", v: ar ? "الرئيس التنفيذي" : "Chief Executive" },
                { k: "CFO", v: ar ? "المدير المالي" : "Chief Financial" },
                { k: "CMO", v: ar ? "التسويق والمبيعات" : "Marketing & Sales" },
                { k: "COO", v: ar ? "العمليات والمخزون" : "Operations & Stock" },
              ].map((r) => (
                <div key={r.k} className="rounded-lg border border-gold/30 bg-navy-deep/60 p-4 text-center hover:border-gold transition-colors">
                  <div className="font-display text-2xl font-bold text-gold">{r.k}</div>
                  <div className="mt-1 text-xs text-cream/75">{r.v}</div>
                </div>
              ))}
              <div className="col-span-2 rounded-lg border border-border/60 bg-navy/40 p-4 text-center">
                <div className="text-[11px] uppercase tracking-widest text-cream/60">
                  {ar ? "ابدأ مجاناً · بدون بطاقة ائتمان" : "Free to start · No credit card"}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* ============== WHAT'S NEW ============== */}
      <Section>
        <SectionHeading title={ar ? "جديد على المنصة" : "What's new on BMK"} align="center" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { to: "/marketplace", icon: Layers, t: ar ? "متجر BMK" : "Marketplace", d: ar ? "مناهج وشركات من المجتمع" : "Community curricula & companies" },
            { to: "/mentors", icon: Users, t: ar ? "المرشدون" : "Mentors", d: ar ? "جلسات 1:1 مع خبراء" : "1:1 sessions with experts" },
            { to: "/cohorts", icon: Trophy, t: ar ? "أفواج مباشرة" : "Live Cohorts", d: ar ? "دورات جماعية + متصدرون" : "Group bootcamps + leaderboard" },
            { to: "/case-study", icon: Sparkles, t: ar ? "حالة اليوم" : "Daily Case", d: ar ? "حالة IFRS بالذكاء يومياً" : "Daily AI IFRS case study" },
          ].map((c) => (
            <Link key={c.to} to={c.to} className="card-elevated p-5 hover:border-gold/60 transition-colors">
              <c.icon className="h-6 w-6 text-gold mb-2" />
              <div className="font-display text-cream font-semibold">{c.t}</div>
              <div className="text-xs text-cream/60 mt-1">{c.d}</div>
            </Link>
          ))}
        </div>
      </Section>




      {/* ============== AUDIENCE ============== */}
      <Section>
        <SectionHeading title={t.home.audienceTitle} align="center" />
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card-elevated p-8">
            <h3 className="font-display text-xl font-semibold text-gold">{t.home.individuals}</h3>
            <div className="gold-divider my-4 max-w-[3rem]" />
            <BulletList items={t.home.individualsList} />
          </div>
          <div className="card-elevated p-8">
            <h3 className="font-display text-xl font-semibold text-gold">{t.home.organizations}</h3>
            <div className="gold-divider my-4 max-w-[3rem]" />
            <BulletList items={t.home.organizationsList} />
          </div>
        </div>
      </Section>

      {/* ============== CONTACT ============== */}
      <Section>
        <div className="card-elevated p-8 md:p-12 text-center">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-cream">
            {t.home.contactTitle}
          </h2>
          <p className="mt-3 text-cream/70 max-w-xl mx-auto leading-relaxed">
            {t.home.contactSubtitle}
          </p>
          <div className="mt-8 grid sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
            <a
              href={`mailto:${t.home.contactEmail}`}
              className="flex items-center gap-3 rounded-lg border border-border/60 bg-navy-deep/40 px-5 py-4 text-cream hover:border-gold/60 hover:bg-gold/5 transition-colors"
            >
              <Mail className="h-5 w-5 text-gold shrink-0" />
              <div className="text-start">
                <div className="text-xs text-cream/60">{t.home.contactEmailLabel}</div>
                <div className="text-sm font-medium">{t.home.contactEmail}</div>
              </div>
            </a>
            <a
              href={`https://wa.me/${t.home.contactPhone.replace(/\+/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-lg border border-border/60 bg-navy-deep/40 px-5 py-4 text-cream hover:border-gold/60 hover:bg-gold/5 transition-colors"
            >
              <Phone className="h-5 w-5 text-gold shrink-0" />
              <div className="text-start">
                <div className="text-xs text-cream/60">{t.home.contactPhoneLabel}</div>
                <div className="text-sm font-medium">{t.home.contactPhone}</div>
              </div>
            </a>
          </div>
          <a
            href={`https://wa.me/${t.home.contactPhone.replace(/\+/g, "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-md border border-green-600/60 px-5 py-2.5 text-sm font-semibold text-green-400 hover:bg-green-600/10 transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            {t.home.contactWhatsapp}
          </a>
        </div>
      </Section>

      {/* ============== FINAL CTA ============== */}
      <Section>
        <div className="card-elevated p-10 md:p-14 text-center relative overflow-hidden">
          <Award className="absolute -top-4 -right-4 h-32 w-32 text-gold/10" />
          <Award className="absolute -bottom-4 -left-4 h-32 w-32 text-gold/10" />
          <h2 className="relative font-display text-3xl md:text-4xl font-bold text-cream max-w-3xl mx-auto leading-tight">
            {t.home.finalCtaTitle}
          </h2>
          <p className="relative mt-4 text-cream/75 max-w-2xl mx-auto leading-relaxed">
            {t.home.finalCtaText}
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/auth"
              className="inline-flex items-center gap-2 rounded-md bg-gold px-6 py-3 font-semibold text-navy-deep hover:bg-gold-soft shadow-lg shadow-gold/20"
            >
              {t.home.ctaPrimary}
              <Arrow className="h-4 w-4" />
            </Link>
            <Link
              to="/for-organizations"
              className="inline-flex items-center gap-2 rounded-md border border-gold/50 px-6 py-3 font-semibold text-cream hover:bg-gold/10"
            >
              {t.organizations.cta}
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
}
