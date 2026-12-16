import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Target,
  Lightbulb,
  Compass,
  Rocket,
  Brain,
  Users,
  Building2,
  Award,
  Network,
  Trophy,
  Handshake,
  Link as LinkIcon,
} from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";

export const Route = createFileRoute("/about")({
  component: AboutPage,
  head: () => ({
    meta: [
      { title: "About BMK — Why we built a virtual company for learning" },
      {
        name: "description",
        content:
          "The world doesn't need more courses — it needs real work experience. The BMK story and our vision for the future of careers.",
      },
      { property: "og:title", content: "About BMK" },
      { property: "og:description", content: "Experience before your first day of work." },
    ],
  }),
});

const COPY = {
  ar: {
    badge: "عن المنصة",
    heroTitle1: "نحن لا نُعلّم.",
    heroTitle2: "نحن نُوظّفك افتراضياً.",
    heroSub:
      "داخل شركة افتراضية كاملة، مع مدير ذكي، وزملاء، ومحاكيات ERP تدريبية على نمط الأنظمة التي تستخدمها الشركات — توظيف افتراضي تدريبي قبل أول يوم في وظيفتك الحقيقية، دون ضمان توظيف فعلي.",
    missionEyebrow: "مهمتنا",
    missionA: "العالم لا يحتاج إلى المزيد من الدورات على الإنترنت.",
    missionB: "يحتاج إلى خبرة عمل حقيقية.",
    problemEyebrow: "المشكلة",
    pillars: [
      { t: "لدى الخرّيجين معرفة", d: "سنوات من الدراسة، شهادات لامعة، ومفاهيم محفوظة." },
      { t: "أصحاب العمل يريدون خبرة", d: "مهارات عملية، قرارات حقيقية، وأداء موثّق." },
      { t: "بينهما فجوة تُهدر المواهب", d: "أشخاص موهوبون لا يصلون إلى إمكاناتهم الحقيقية." },
    ],
    solutionEyebrow: "الحل",
    solutionLead1: "بنينا مؤسسة افتراضية يصبح فيها المتعلّم",
    solutionLead2: "موظّفاً",
    solutionItems: [
      { t: "شركة كاملة", d: "أقسام، عملاء، موردون، ميزانية." },
      { t: "مدير ذكي", d: "يوجّه، يقيّم، ويعطي ملاحظات يومية." },
      { t: "زملاء افتراضيون", d: "تعاون، اجتماعات، ورسائل." },
      { t: "محاكيات ERP تدريبية", d: "على نمط SAP و Oracle و Dynamics بشكل عملي." },
    ],
    philoEyebrow: "فلسفتنا",
    pairs: [
      ["لا تُشاهد.", "اعمل."],
      ["لا تحفظ.", "مارِس."],
      ["لا تدرس.", "عِش التجربة."],
      ["لا تتعلّم وحدك.", "اعمل مع الذكاء الاصطناعي."],
    ],
    howEyebrow: "كيف يعمل",
    how: [
      "اختر مسارك المهني",
      "تقييم بالذكاء الاصطناعي",
      "الانضمام إلى شركة افتراضية",
      "مهام عمل محاكاة واقعية",
      "تقييمات أداء يومية",
      "الترقية",
      "شهادة رقمية",
      "جاهز لسوق العمل",
    ],
    futureEyebrow: "الرؤية المستقبلية",
    future: [
      "مديرون بالذكاء الاصطناعي",
      "مرشد مهني ذكي",
      "فرق متعدّدة اللاعبين",
      "مؤسسات افتراضية موسّعة",
      "سوق توظيف متكامل",
      "شهادات بلوكشين",
      "شراكات مؤسسية",
      "بطولات عالمية",
    ],
    closeA: "الخبرة المهنية لا يجب أن تبدأ في يومك الأول بالعمل.",
    closeB: "يجب أن تبدأ لحظة قرارك بناء مستقبلك.",
    ctaStart: "ابدأ الآن",
    trademarkNote: "SAP وOracle وNetSuite وOdoo وMicrosoft Dynamics 365 وWorkday وQuickBooks وSage علامات تجارية لأصحابها. محاكيات BMK تدريبية تعليمية على نمط بيئات هذه الأنظمة، وليست برامج هذه الشركات، وBMK غير تابعة لها وغير معتمدة منها.",
  },
  en: {
    badge: "About the platform",
    heroTitle1: "We don't teach.",
    heroTitle2: "We hire you — virtually.",
    heroSub:
      "Inside a full virtual company, with an AI manager, colleagues, and educational ERP simulators modelled on the systems companies use — virtual training employment before your first day on the real job, with no guarantee of actual employment.",
    missionEyebrow: "Our mission",
    missionA: "The world doesn't need more online courses.",
    missionB: "It needs real work experience.",
    problemEyebrow: "The problem",
    pillars: [
      { t: "Graduates have knowledge", d: "Years of study, bright degrees, memorized concepts." },
      { t: "Employers want experience", d: "Practical skills, real decisions, documented performance." },
      { t: "A gap that wastes talent", d: "Talented people never reach their full potential." },
    ],
    solutionEyebrow: "The solution",
    solutionLead1: "We built a virtual enterprise where the learner becomes",
    solutionLead2: "an employee",
    solutionItems: [
      { t: "A full company", d: "Departments, clients, vendors, budget." },
      { t: "AI manager", d: "Guides, evaluates, and gives daily feedback." },
      { t: "Virtual colleagues", d: "Collaboration, meetings, and messages." },
      { t: "ERP training simulators", d: "Modelled on SAP, Oracle, and Dynamics, hands-on." },
    ],
    philoEyebrow: "Our philosophy",
    pairs: [
      ["Don't watch.", "Do."],
      ["Don't memorize.", "Practice."],
      ["Don't just study.", "Live the experience."],
      ["Don't learn alone.", "Work with AI."],
    ],
    howEyebrow: "How it works",
    how: [
      "Choose your career path",
      "AI assessment",
      "Join a virtual company",
      "Realistic simulated business tasks",
      "Daily performance reviews",
      "Get promoted",
      "Digital certificate",
      "Ready for the market",
    ],
    futureEyebrow: "Future vision",
    future: [
      "AI executive team",
      "Smart career mentor",
      "Multiplayer teams",
      "Expanded virtual enterprises",
      "Integrated hiring marketplace (future — not live today)",
      "Blockchain certificates",
      "Enterprise partnerships",
      "Global tournaments",
    ],
    closeA: "Professional experience shouldn't start on your first day of work.",
    closeB: "It should start the moment you decide to build your future.",
    ctaStart: "Start now",
    trademarkNote: "SAP, Oracle, NetSuite, Odoo, Microsoft Dynamics 365, Workday, QuickBooks and Sage are trademarks of their owners. BMK simulators are educational training simulations modelled on environments like these systems — not those companies' software — and BMK is not affiliated with or endorsed by them.",
  },
};

type T = typeof COPY["ar"];

const FUTURE_ICONS = [
  <Brain />,
  <Compass />,
  <Users />,
  <Building2 />,
  <Handshake />,
  <LinkIcon />,
  <Network />,
  <Trophy />,
];

const SOLUTION_ICONS = [<Building2 />, <Brain />, <Users />, <Network />];

function AboutPage() {
  const { lang, dir } = useLang();
  const t = COPY[lang];
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;
  return (
    <div dir={dir} className="relative min-h-screen overflow-x-hidden bg-navy-deep text-cream">
      <Backdrop />
      <Manifesto t={t} />
      <Mission t={t} />
      <Problem t={t} />
      <Solution t={t} />
      <Philosophy t={t} />
      <HowItWorks t={t} dir={dir} />
      <FutureVision t={t} />
      <Closing t={t} Arrow={Arrow} />
    </div>
  );
}

function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div
        className="absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(900px 600px at 20% -10%, color-mix(in oklab, var(--navy-light) 55%, transparent), transparent 60%), radial-gradient(700px 500px at 80% 30%, color-mix(in oklab, var(--gold) 10%, transparent), transparent 60%)",
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            "linear-gradient(color-mix(in oklab, var(--gold) 70%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in oklab, var(--gold) 70%, transparent) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage: "radial-gradient(ellipse at 50% 30%, black 30%, transparent 75%)",
        }}
      />
    </div>
  );
}

function Manifesto({ t }: { t: T }) {
  return (
    <section className="relative flex min-h-[80vh] items-center px-5 py-24 sm:px-6 md:py-32 lg:px-8">
      <div className="mx-auto max-w-5xl text-center">
        <motion.span
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-navy/40 px-4 py-1.5 text-xs font-medium text-gold backdrop-blur-md md:text-sm"
        >
          <Sparkles className="h-3.5 w-3.5" />
          {t.badge}
        </motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="mt-8 text-balance text-5xl font-extrabold leading-[1.05] tracking-tight text-cream sm:text-6xl md:text-7xl lg:text-8xl"
        >
          {t.heroTitle1}
          <br />
          <span className="bg-gradient-to-l from-gold via-gold-soft to-gold bg-clip-text text-transparent">
            {t.heroTitle2}
          </span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="mx-auto mt-8 max-w-2xl text-pretty text-lg leading-8 text-cream/70 md:text-xl"
        >
          {t.heroSub}
        </motion.p>
      </div>
    </section>
  );
}

function Mission({ t }: { t: T }) {
  return (
    <StoryBlock eyebrow={t.missionEyebrow} icon={<Target className="h-5 w-5" />}>
      <div className="text-4xl font-extrabold leading-[1.2] text-cream md:text-6xl">
        {t.missionA}
        <br />
        <span className="text-gold">{t.missionB}</span>
      </div>
    </StoryBlock>
  );
}

function Problem({ t }: { t: T }) {
  return (
    <StoryBlock eyebrow={t.problemEyebrow} icon={<Lightbulb className="h-5 w-5" />} muted>
      <div className="grid gap-8 md:grid-cols-3">
        {t.pillars.map((p) => (
          <Pillar key={p.t} t={p.t} d={p.d} />
        ))}
      </div>
    </StoryBlock>
  );
}

function Solution({ t }: { t: T }) {
  return (
    <StoryBlock eyebrow={t.solutionEyebrow} icon={<Compass className="h-5 w-5" />}>
      <div className="mb-10 text-2xl leading-10 text-cream/80 md:text-3xl">
        {t.solutionLead1} <span className="font-bold text-gold">{t.solutionLead2}</span>.
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {t.solutionItems.map((it, i) => (
          <motion.div
            key={it.t}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="rounded-3xl border border-border/50 bg-card/50 p-6 backdrop-blur"
          >
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gold/15 text-gold">
              {SOLUTION_ICONS[i]}
            </div>
            <div className="mt-4 text-lg font-bold text-cream">{it.t}</div>
            <div className="mt-1 text-sm text-cream/60">{it.d}</div>
          </motion.div>
        ))}
      </div>
      <p className="mt-6 text-xs leading-relaxed text-cream/50">{t.trademarkNote}</p>
    </StoryBlock>
  );
}

function Philosophy({ t }: { t: T }) {
  return (
    <StoryBlock eyebrow={t.philoEyebrow} icon={<Sparkles className="h-5 w-5" />} muted>
      <div className="space-y-6 md:space-y-8">
        {t.pairs.map(([l, r], i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="flex flex-wrap items-baseline gap-x-6 gap-y-2 border-b border-border/30 pb-6 text-3xl font-bold md:text-5xl"
          >
            <span className="text-cream/40 line-through decoration-cream/25">{l}</span>
            <span className="text-gold">{r}</span>
          </motion.div>
        ))}
      </div>
    </StoryBlock>
  );
}

function HowItWorks({ t, dir }: { t: T; dir: "rtl" | "ltr" }) {
  const border = dir === "rtl" ? "border-r pr-8" : "border-l pl-8";
  const badgePos = dir === "rtl" ? "right-[-2.4rem]" : "left-[-2.4rem]";
  return (
    <StoryBlock eyebrow={t.howEyebrow} icon={<Rocket className="h-5 w-5" />}>
      <ol className={`relative mt-6 space-y-6 border-gold/30 ${border}`}>
        {t.how.map((step, i) => (
          <motion.li
            key={step}
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
            className="relative"
          >
            <span className={`absolute ${badgePos} top-1 flex h-8 w-8 items-center justify-center rounded-full border border-gold bg-navy-deep text-xs font-bold text-gold`}>
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="text-xl font-semibold text-cream md:text-2xl">{step}</div>
          </motion.li>
        ))}
      </ol>
    </StoryBlock>
  );
}

function FutureVision({ t }: { t: T }) {
  return (
    <StoryBlock eyebrow={t.futureEyebrow} icon={<Award className="h-5 w-5" />} muted>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {t.future.map((f, i) => (
          <motion.div
            key={f}
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
            className="rounded-2xl border border-gold/25 bg-navy/50 p-5 text-center backdrop-blur transition hover:border-gold"
          >
            <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gold/15 text-gold">
              {FUTURE_ICONS[i]}
            </div>
            <div className="mt-3 text-sm font-bold text-cream md:text-base">{f}</div>
          </motion.div>
        ))}
      </div>
    </StoryBlock>
  );
}

function Closing({ t, Arrow }: { t: T; Arrow: typeof ArrowLeft }) {
  return (
    <section className="relative px-5 py-28 text-center sm:px-6 md:py-40 lg:px-8">
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(500px 260px at 50% 50%, color-mix(in oklab, var(--gold) 22%, transparent), transparent 70%)",
        }}
      />
      <motion.h2
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="mx-auto max-w-4xl text-balance text-4xl font-extrabold leading-[1.15] text-cream md:text-6xl"
      >
        {t.closeA}
        <br />
        <span className="bg-gradient-to-l from-gold via-gold-soft to-gold bg-clip-text text-transparent">
          {t.closeB}
        </span>
      </motion.h2>
      <div className="mt-12">
        <Link
          to="/auth"
          className="group inline-flex items-center gap-3 rounded-2xl bg-gold px-10 py-5 text-lg font-bold text-navy-deep shadow-[0_20px_60px_-15px_color-mix(in_oklab,var(--gold)_60%,transparent)] hover:bg-gold-soft"
        >
          {t.ctaStart}
          <Arrow className="h-5 w-5" />
        </Link>
      </div>
    </section>
  );
}

function StoryBlock({
  eyebrow,
  icon,
  children,
  muted,
}: {
  eyebrow: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  muted?: boolean;
}) {
  return (
    <section className={`relative px-5 py-20 sm:px-6 md:py-28 lg:px-8 ${muted ? "bg-navy/40" : ""}`}>
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5 }}
          className="mb-10 inline-flex items-center gap-3"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gold/40 bg-navy/40 text-gold">
            {icon}
          </span>
          <span className="text-sm font-bold uppercase tracking-[0.2em] text-gold">{eyebrow}</span>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          {children}
        </motion.div>
      </div>
    </section>
  );
}

function Pillar({ t, d }: { t: string; d: string }) {
  return (
    <div className="rounded-3xl border border-border/50 bg-card/50 p-7 backdrop-blur">
      <div className="text-xl font-bold text-cream md:text-2xl">{t}</div>
      <div className="mt-3 text-cream/60">{d}</div>
    </div>
  );
}
