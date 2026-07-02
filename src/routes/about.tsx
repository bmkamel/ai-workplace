import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowLeft,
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

export const Route = createFileRoute("/about")({
  component: AboutPage,
  head: () => ({
    meta: [
      { title: "عن BMK — لماذا بنينا شركة افتراضية للتعلّم" },
      {
        name: "description",
        content:
          "لا يحتاج العالم إلى المزيد من الدورات، بل إلى خبرة عمل حقيقية. قصة BMK ورؤيتنا لمستقبل المسارات المهنية.",
      },
      { property: "og:title", content: "عن BMK" },
      { property: "og:description", content: "الخبرة قبل أول يوم عمل." },
    ],
  }),
});

function AboutPage() {
  return (
    <div dir="rtl" className="relative min-h-screen overflow-x-hidden bg-navy-deep text-cream">
      <Backdrop />
      <Manifesto />
      <Mission />
      <Problem />
      <Solution />
      <Philosophy />
      <HowItWorks />
      <FutureVision />
      <Closing />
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

/* ────────────────────── MANIFESTO ────────────────────── */

function Manifesto() {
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
          عن المنصة
        </motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="mt-8 text-balance text-5xl font-extrabold leading-[1.05] tracking-tight text-cream sm:text-6xl md:text-7xl lg:text-8xl"
        >
          نحن لا نُعلّم.
          <br />
          <span className="bg-gradient-to-l from-gold via-gold-soft to-gold bg-clip-text text-transparent">
            نحن نُوظّفك.
          </span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="mx-auto mt-8 max-w-2xl text-pretty text-lg leading-8 text-cream/70 md:text-xl"
        >
          داخل شركة افتراضية كاملة، مع مدير ذكي، وزملاء، وأنظمة ERP حقيقية — قبل أول يوم في وظيفتك الحقيقية.
        </motion.p>
      </div>
    </section>
  );
}

/* ────────────────────── MISSION ────────────────────── */

function Mission() {
  return (
    <StoryBlock eyebrow="مهمتنا" icon={<Target className="h-5 w-5" />}>
      <div className="text-4xl font-extrabold leading-[1.2] text-cream md:text-6xl">
        العالم لا يحتاج إلى المزيد من الدورات على الإنترنت.
        <br />
        <span className="text-gold">يحتاج إلى خبرة عمل حقيقية.</span>
      </div>
    </StoryBlock>
  );
}

/* ────────────────────── PROBLEM ────────────────────── */

function Problem() {
  return (
    <StoryBlock eyebrow="المشكلة" icon={<Lightbulb className="h-5 w-5" />} muted>
      <div className="grid gap-8 md:grid-cols-3">
        <Pillar t="لدى الخرّيجين معرفة" d="سنوات من الدراسة، شهادات لامعة، ومفاهيم محفوظة." />
        <Pillar t="أصحاب العمل يريدون خبرة" d="مهارات عملية، قرارات حقيقية، وأداء موثّق." />
        <Pillar t="بينهما فجوة تُهدر المواهب" d="أشخاص موهوبون لا يصلون إلى إمكاناتهم الحقيقية." />
      </div>
    </StoryBlock>
  );
}

/* ────────────────────── SOLUTION ────────────────────── */

function Solution() {
  const items = [
    { icon: <Building2 />, t: "شركة كاملة", d: "أقسام، عملاء، موردون، ميزانية." },
    { icon: <Brain />, t: "مدير ذكي", d: "يوجّه، يقيّم، ويعطي ملاحظات يومية." },
    { icon: <Users />, t: "زملاء افتراضيون", d: "تعاون، اجتماعات، ورسائل." },
    { icon: <Network />, t: "أنظمة ERP", d: "SAP و Oracle و Dynamics بشكل عملي." },
  ];
  return (
    <StoryBlock eyebrow="الحل" icon={<Compass className="h-5 w-5" />}>
      <div className="mb-10 text-2xl leading-10 text-cream/80 md:text-3xl">
        بنينا مؤسسة افتراضية يصبح فيها المتعلّم <span className="font-bold text-gold">موظّفاً</span>.
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((it, i) => (
          <motion.div
            key={it.t}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="rounded-3xl border border-border/50 bg-card/50 p-6 backdrop-blur"
          >
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gold/15 text-gold">
              {it.icon}
            </div>
            <div className="mt-4 text-lg font-bold text-cream">{it.t}</div>
            <div className="mt-1 text-sm text-cream/60">{it.d}</div>
          </motion.div>
        ))}
      </div>
    </StoryBlock>
  );
}

/* ────────────────────── PHILOSOPHY ────────────────────── */

function Philosophy() {
  const pairs = [
    ["لا تُشاهد.", "اعمل."],
    ["لا تحفظ.", "مارِس."],
    ["لا تدرس.", "عِش التجربة."],
    ["لا تتعلّم وحدك.", "اعمل مع الذكاء الاصطناعي."],
  ];
  return (
    <StoryBlock eyebrow="فلسفتنا" icon={<Sparkles className="h-5 w-5" />} muted>
      <div className="space-y-6 md:space-y-8">
        {pairs.map(([l, r], i) => (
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

/* ────────────────────── HOW IT WORKS ────────────────────── */

const HOW = [
  "اختر مسارك المهني",
  "تقييم بالذكاء الاصطناعي",
  "الانضمام إلى شركة افتراضية",
  "مهام أعمال حقيقية",
  "تقييمات أداء يومية",
  "الترقية",
  "شهادة رقمية",
  "جاهز لسوق العمل",
];

function HowItWorks() {
  return (
    <StoryBlock eyebrow="كيف يعمل" icon={<Rocket className="h-5 w-5" />}>
      <ol className="relative mt-6 space-y-6 border-r border-gold/30 pr-8">
        {HOW.map((step, i) => (
          <motion.li
            key={step}
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
            className="relative"
          >
            <span className="absolute right-[-2.4rem] top-1 flex h-8 w-8 items-center justify-center rounded-full border border-gold bg-navy-deep text-xs font-bold text-gold">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="text-xl font-semibold text-cream md:text-2xl">{step}</div>
          </motion.li>
        ))}
      </ol>
    </StoryBlock>
  );
}

/* ────────────────────── FUTURE VISION ────────────────────── */

const FUTURE = [
  { icon: <Brain />, t: "مديرون بالذكاء الاصطناعي" },
  { icon: <Compass />, t: "مرشد مهني ذكي" },
  { icon: <Users />, t: "فرق متعدّدة اللاعبين" },
  { icon: <Building2 />, t: "مؤسسات افتراضية موسّعة" },
  { icon: <Handshake />, t: "سوق توظيف متكامل" },
  { icon: <LinkIcon />, t: "شهادات بلوكشين" },
  { icon: <Network />, t: "شراكات مؤسسية" },
  { icon: <Trophy />, t: "بطولات عالمية" },
];

function FutureVision() {
  return (
    <StoryBlock eyebrow="الرؤية المستقبلية" icon={<Award className="h-5 w-5" />} muted>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {FUTURE.map((f, i) => (
          <motion.div
            key={f.t}
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
            className="rounded-2xl border border-gold/25 bg-navy/50 p-5 text-center backdrop-blur transition hover:border-gold"
          >
            <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gold/15 text-gold">
              {f.icon}
            </div>
            <div className="mt-3 text-sm font-bold text-cream md:text-base">{f.t}</div>
          </motion.div>
        ))}
      </div>
    </StoryBlock>
  );
}

/* ────────────────────── CLOSING ────────────────────── */

function Closing() {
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
        الخبرة المهنية لا يجب أن تبدأ في يومك الأول بالعمل.
        <br />
        <span className="bg-gradient-to-l from-gold via-gold-soft to-gold bg-clip-text text-transparent">
          يجب أن تبدأ لحظة قرارك بناء مستقبلك.
        </span>
      </motion.h2>
      <div className="mt-12">
        <Link
          to="/auth"
          className="group inline-flex items-center gap-3 rounded-2xl bg-gold px-10 py-5 text-lg font-bold text-navy-deep shadow-[0_20px_60px_-15px_color-mix(in_oklab,var(--gold)_60%,transparent)] hover:bg-gold-soft"
        >
          ابدأ الآن
          <ArrowLeft className="h-5 w-5 transition group-hover:-translate-x-1" />
        </Link>
      </div>
    </section>
  );
}

/* ────────────────────── STORY BLOCK ────────────────────── */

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
