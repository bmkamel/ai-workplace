import { useEffect, useRef, useState } from "react";
import { motion, useInView, animate } from "framer-motion";
import { Star, Quote, Users, GraduationCap, Award, Briefcase } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";

type Story = {
  name: string;
  role: { ar: string; en: string };
  company: string;
  quote: { ar: string; en: string };
  initials: string;
  color: string;
};

const STORIES: Story[] = [
  {
    name: "Ahmed AlQahtani",
    role: { ar: "محاسب أول", en: "Senior Accountant" },
    company: "PwC Middle East",
    quote: {
      ar: "قبل BMK كنت أعرف IFRS نظرياً فقط. بعد ٣ أشهر من المحاكاة اليومية على SAP، حصلت على أول وظيفة براتب أعلى بـ ٤٠٪ من توقعاتي.",
      en: "Before BMK I only knew IFRS in theory. After 3 months of daily SAP simulation I landed my first job — 40% above my salary expectations.",
    },
    initials: "AQ",
    color: "from-amber-400 to-yellow-600",
  },
  {
    name: "Fatima Al-Zahra",
    role: { ar: "محللة مالية", en: "Financial Analyst" },
    company: "Emaar Properties",
    quote: {
      ar: "الاجتماعات الافتراضية مع المدير الذكي علّمتني كيف أدافع عن تحليلاتي أمام الإدارة. لا يوجد كورس في العالم يقدّم هذا.",
      en: "The virtual manager meetings taught me how to defend my analysis in front of leadership. No course in the world teaches this.",
    },
    initials: "FZ",
    color: "from-rose-400 to-pink-600",
  },
  {
    name: "Omar Farouk",
    role: { ar: "محاسب حكومي (IPSAS)", en: "Government Accountant (IPSAS)" },
    company: "Ministry of Finance",
    quote: {
      ar: "أكاديمية IPSAS + محاكاة إغلاق نهاية السنة على Oracle كانت الفارق. اجتزت مقابلة الوزارة من أول محاولة.",
      en: "The IPSAS academy plus year-end close simulation on Oracle made the difference. I passed the ministry interview on the first try.",
    },
    initials: "OF",
    color: "from-emerald-400 to-teal-600",
  },
  {
    name: "Layla Hassan",
    role: { ar: "مراجعة داخلية", en: "Internal Auditor" },
    company: "KPMG",
    quote: {
      ar: "الشهادة الرقمية مع QR code جعلت مسؤول التوظيف يتحقق من خبرتي مباشرة. كانت الميزة التي فرّقتني عن ٤٠ مرشحاً.",
      en: "The QR-verified digital certificate let the recruiter validate my experience instantly. That's what set me apart from 40 other candidates.",
    },
    initials: "LH",
    color: "from-sky-400 to-blue-600",
  },
  {
    name: "Youssef Naguib",
    role: { ar: "محاسب ضرائب", en: "Tax Accountant" },
    company: "Deloitte Egypt",
    quote: {
      ar: "أكاديمية الضرائب + التطبيق العملي على قيود VAT جعلني أتقن المعالجات المعقدة قبل أول يوم عمل حقيقي.",
      en: "The tax academy plus hands-on VAT entries made me master complex treatments before my first real workday.",
    },
    initials: "YN",
    color: "from-fuchsia-400 to-purple-600",
  },
  {
    name: "Sara Al-Mansour",
    role: { ar: "مديرة حسابات", en: "Accounting Manager" },
    company: "Almarai",
    quote: {
      ar: "بعد سنتين من التخرج بدون فرصة، اشتركت في BMK. خلال ٦ أشهر بنيت سجلاً مهنياً كاملاً وحصلت على ترقية في أول وظيفة.",
      en: "Two years post-graduation with no offers. Joined BMK, built a full professional record in 6 months, got promoted at my first real job.",
    },
    initials: "SM",
    color: "from-indigo-400 to-violet-600",
  },
];

const STATS = [
  { icon: Users, ar: "متعلم نشط", en: "Active learners", value: 12480, suffix: "+" },
  { icon: Briefcase, ar: "ساعة محاكاة يومية", en: "Simulation hours daily", value: 8340, suffix: "" },
  { icon: GraduationCap, ar: "شهادة موثّقة", en: "Verified certificates", value: 3210, suffix: "+" },
  { icon: Award, ar: "معدل التوظيف", en: "Hiring rate", value: 87, suffix: "%" },
];

const EMPLOYERS = [
  "PwC", "KPMG", "Deloitte", "EY", "Aramco", "SABIC", "Emaar", "Almarai", "STC", "Etisalat",
];

function StatCounter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 1.6,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value]);

  return (
    <span ref={ref}>
      {display.toLocaleString()}
      {suffix}
    </span>
  );
}

export function SocialProof() {
  const { lang, dir } = useLang();
  const ar = lang === "ar";

  return (
    <section dir={dir} className="relative px-5 py-20 sm:px-6 md:py-28 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Stats */}
        <div className="mb-16 grid grid-cols-2 gap-3 md:grid-cols-4">
          {STATS.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={s.en}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="relative overflow-hidden rounded-2xl border border-gold/25 bg-navy/50 p-5 backdrop-blur-xl"
              >
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gold/15 text-gold">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="text-3xl font-extrabold text-cream md:text-4xl">
                  <StatCounter value={s.value} suffix={s.suffix} />
                </div>
                <div className="mt-1 text-xs text-cream/60 md:text-sm">{ar ? s.ar : s.en}</div>
                <div className="mt-2 flex items-center gap-1.5 text-[10px] text-gold/80">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold shadow-[0_0_8px_var(--gold)]" />
                  LIVE
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Employer strip */}
        <div className="mb-14 text-center">
          <div className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-gold/80">
            {ar ? "خريجونا يعملون في" : "Our graduates work at"}
          </div>
          <div
            className="relative overflow-hidden"
            style={{
              maskImage: "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)",
              WebkitMaskImage: "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)",
            }}
          >
            <div className="marquee-track flex w-max gap-8 py-2">
              {[...EMPLOYERS, ...EMPLOYERS].map((e, i) => (
                <div
                  key={`${e}-${i}`}
                  className="whitespace-nowrap rounded-xl border border-cream/10 bg-navy/40 px-6 py-3 text-lg font-bold text-cream/70 backdrop-blur"
                >
                  {e}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Section heading */}
        <div className="mb-10 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-navy/40 px-4 py-1.5 text-xs font-medium text-gold backdrop-blur-md">
            <Star className="h-3.5 w-3.5" />
            {ar ? "قصص نجاح حقيقية" : "Real success stories"}
          </span>
          <h2 className="mt-6 text-3xl font-extrabold text-cream md:text-5xl">
            {ar ? "من متعلم إلى " : "From learner to "}
            <span className="text-shimmer-gold">
              {ar ? "موظف محترف" : "hired professional"}
            </span>
          </h2>
        </div>

        {/* Testimonials */}
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {STORIES.map((s, i) => (
            <motion.article
              key={s.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.1 }}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-gold/20 bg-navy/50 p-6 backdrop-blur-xl transition hover:-translate-y-1 hover:border-gold/60"
            >
              <Quote className="absolute end-4 top-4 h-8 w-8 text-gold/20" />
              <div className="mb-4 flex gap-0.5">
                {Array.from({ length: 5 }).map((_, k) => (
                  <Star key={k} className="h-4 w-4 fill-gold text-gold" />
                ))}
              </div>
              <p className="flex-1 text-sm leading-7 text-cream/85 md:text-base">
                “{ar ? s.quote.ar : s.quote.en}”
              </p>
              <div className="mt-5 flex items-center gap-3 border-t border-cream/10 pt-4">
                <div
                  className={`grid h-11 w-11 flex-none place-items-center rounded-xl bg-gradient-to-br ${s.color} text-sm font-bold text-white`}
                >
                  {s.initials}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-cream">{s.name}</div>
                  <div className="truncate text-xs text-cream/60">
                    {ar ? s.role.ar : s.role.en} · <span className="text-gold/80">{s.company}</span>
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
