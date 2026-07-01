import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Bot,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  ChevronLeft,
  GraduationCap,
  MonitorCog,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";

import heroMarketing from "@/assets/hero-marketing.mp4.asset.json";

export const Route = createFileRoute("/")({
  component: HomePage,
  head: () => ({
    meta: [
      { title: "BMK — محاكاة المسارات المهنية للمحاسبين" },
      {
        name: "description",
        content:
          "BMK منصة عربية للمحاكاة المهنية والتدريب العملي للمحاسبين والماليين عبر شركات افتراضية وأنظمة ERP وتقييمات ذكاء اصطناعي.",
      },
    ],
  }),
});

function HomePage() {
  return (
    <div dir="rtl" className="min-h-screen overflow-hidden bg-background text-cream">
      <Hero />
      <TrustBar />
      <SimulationPreview />
      <ExperienceGrid />
      <Journey />
      <FinalCta />
    </div>
  );
}

function Hero() {
  const proof = ["بدون بطاقة ائتمان", "عربي و English", "شهادات موثقة"];

  return (
    <section className="relative isolate min-h-[calc(100svh-4rem)] overflow-hidden border-b border-border/40 hero-gradient">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 opacity-70"
        style={{
          background:
            "radial-gradient(circle at 50% 10%, color-mix(in oklab, var(--navy-light) 42%, transparent), transparent 46%), linear-gradient(90deg, color-mix(in oklab, var(--gold) 9%, transparent) 1px, transparent 1px), linear-gradient(0deg, color-mix(in oklab, var(--gold) 7%, transparent) 1px, transparent 1px)",
          backgroundSize: "auto, 72px 72px, 72px 72px",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-56 bg-gradient-to-t from-navy-deep to-transparent"
      />

      <div className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-7xl flex-col justify-center px-5 py-16 text-center sm:px-6 lg:px-8">
        <div className="mx-auto inline-flex max-w-full items-center gap-2 rounded-full border border-gold/50 bg-navy-deep/55 px-4 py-2 text-sm font-medium text-gold shadow-[0_0_40px_color-mix(in_oklab,var(--gold)_14%,transparent)] backdrop-blur md:text-base">
          <Sparkles className="h-4 w-4 shrink-0" />
          <span className="truncate">المنصة العربية الأولى للمحاكاة المهنية</span>
        </div>

        <h1 className="mx-auto mt-8 max-w-5xl text-balance text-[3.15rem] font-extrabold leading-[1.16] tracking-normal text-cream sm:text-6xl md:text-7xl lg:text-8xl">
          تدرّب داخل شركات افتراضية واكتسب خبرة محاسبية حقيقية
        </h1>

        <p className="mx-auto mt-7 max-w-3xl text-pretty text-lg leading-9 text-cream/72 sm:text-xl md:text-2xl md:leading-10">
          BMK تسد الفجوة بين التعليم الأكاديمي وسوق العمل من خلال محاكاة واقعية للأنظمة المحاسبية والمالية والضرائب والتدقيق.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            to="/auth"
            className="group inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-gold px-8 py-4 text-lg font-bold text-navy-deep shadow-[0_18px_50px_color-mix(in_oklab,var(--gold)_22%,transparent)] transition hover:-translate-y-0.5 hover:bg-gold-soft sm:w-auto"
          >
            ابدأ رحلتك المجانية
            <ArrowLeft className="h-5 w-5 transition group-hover:-translate-x-1" />
          </Link>
          <Link
            to="/simulation"
            className="inline-flex w-full items-center justify-center gap-3 rounded-2xl border border-gold/45 bg-navy/45 px-8 py-4 text-lg font-semibold text-cream backdrop-blur transition hover:border-gold hover:bg-navy-light/35 sm:w-auto"
          >
            <PlayCircle className="h-5 w-5 text-gold" />
            شاهد المحاكاة
          </Link>
        </div>

        <div className="mx-auto mt-10 flex max-w-3xl flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-cream/64 md:text-base">
          {proof.map((item) => (
            <span key={item} className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-gold" />
              {item}
            </span>
          ))}
        </div>

        <p className="mx-auto mt-11 max-w-2xl text-balance text-lg italic leading-8 text-gold/90 md:text-xl">
          From Learning to Professional Experience · من التعلم إلى الخبرة المهنية
        </p>

        <div className="mx-auto mt-14 w-full max-w-5xl overflow-hidden rounded-[2rem] border border-gold/35 bg-card/55 shadow-2xl shadow-navy-deep/60 backdrop-blur">
          <video
            className="aspect-[16/7] w-full object-cover opacity-95"
            src={heroMarketing.url}
            autoPlay
            muted
            loop
            playsInline
            aria-label="عرض مرئي لمحاكاة BMK المهنية"
          />
        </div>
      </div>
    </section>
  );
}

function TrustBar() {
  const items = ["SAP S/4HANA", "Oracle Fusion", "QuickBooks", "IFRS", "IPSAS", "AI Interview", "Virtual Office"];
  return (
    <section className="border-y border-border/40 bg-navy-deep/80 py-5">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-3 px-5 text-sm font-semibold text-cream/62 sm:px-6 lg:px-8">
        {items.map((item) => (
          <span key={item} className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" />
            {item}
          </span>
        ))}
      </div>
    </section>
  );
}

function SimulationPreview() {
  const cards = [
    { icon: <MonitorCog className="h-6 w-6" />, title: "محاكي برامج محاسبية", text: "شاشات تدريب تحاكي طريقة عمل SAP و Oracle و QuickBooks من القيود حتى التقارير." },
    { icon: <BriefcaseBusiness className="h-6 w-6" />, title: "شركة افتراضية كاملة", text: "عملاء، موردون، بنوك، مخزون، أصول ثابتة، وفواتير مرتبطة بنشاط الشركة." },
    { icon: <Bot className="h-6 w-6" />, title: "مدير ومقابلات بالذكاء الاصطناعي", text: "أسئلة مرتبطة بالوظيفة، تقييم أداء، وتوصيات تدريب بعد المقابلة." },
  ];

  return (
    <section className="bg-navy py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div>
            <span className="inline-flex rounded-full border border-gold/35 px-4 py-2 text-sm font-semibold text-gold">
              تجربة عمل لا تشبه الكورسات
            </span>
            <h2 className="mt-6 text-balance text-4xl font-extrabold leading-tight text-cream md:text-6xl">
              افتح سطح مكتبك الافتراضي وابدأ يومك كموظف فعلي.
            </h2>
            <p className="mt-5 text-lg leading-9 text-cream/70">
              بدلاً من مشاهدة شرح طويل فقط، تستلم بريد عمل، تنفّذ مهمة مالية، تدخل نظام ERP، وتراجع نتيجتك مع مدير افتراضي.
            </p>
            <Link to="/workspace" className="mt-8 inline-flex items-center gap-2 font-bold text-gold hover:text-gold-soft">
              انتقل إلى سطح المكتب <ChevronLeft className="h-5 w-5" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {cards.map((card, index) => (
              <article
                key={card.title}
                className={`rounded-2xl border border-border/60 bg-card/80 p-6 shadow-xl shadow-navy-deep/25 ${index === 0 ? "sm:col-span-2" : ""}`}
              >
                <div className="mb-7 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/15 text-gold">
                  {card.icon}
                </div>
                <h3 className="text-2xl font-bold text-cream">{card.title}</h3>
                <p className="mt-3 leading-8 text-cream/68">{card.text}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ExperienceGrid() {
  const blocks = [
    { n: "24", label: "تطبيق داخل سطح المكتب الافتراضي" },
    { n: "14+", label: "محاكي ERP وأنظمة أعمال" },
    { n: "34", label: "معيار IFRS و IPSAS بشرح عميق" },
    { n: "110+", label: "مهارة ذكاء اصطناعي للتدريب والتقييم" },
  ];

  return (
    <section className="bg-navy-deep py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-4">
          {blocks.map((block) => (
            <div key={block.label} className="rounded-2xl border border-gold/24 bg-navy/70 p-7 text-center">
              <div className="text-5xl font-extrabold text-gold md:text-6xl">{block.n}</div>
              <p className="mt-4 leading-7 text-cream/68">{block.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Journey() {
  const steps = [
    { icon: <GraduationCap className="h-6 w-6" />, title: "تعرف على رحلتك", text: "Onboarding تفاعلي يشرح المراحل، النقاط، المهام، وطريقة التقدم." },
    { icon: <Building2 className="h-6 w-6" />, title: "ادخل شركة افتراضية", text: "بيانات حقيقية للتدريب حسب القطاع: عملاء، موردون، مخزون، بنوك، وأصول." },
    { icon: <ShieldCheck className="h-6 w-6" />, title: "أنهِ المهام واحصل على إثبات", text: "تقييم عملي، سجل أداء، وشهادة قابلة للتحقق بعد إتمام المسار." },
  ];

  return (
    <section className="bg-background py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-sm font-bold text-gold">رحلة واضحة من أول تسجيل</span>
          <h2 className="mt-4 text-balance text-4xl font-extrabold leading-tight md:text-6xl">
            من التعلم إلى الخبرة المهنية في مسار ممتع يشبه اللعبة.
          </h2>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {steps.map((step, index) => (
            <article key={step.title} className="relative rounded-2xl border border-border/60 bg-card/75 p-7">
              <div className="mb-8 flex items-center justify-between">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gold text-navy-deep">
                  {step.icon}
                </div>
                <span className="text-4xl font-black text-gold/35">0{index + 1}</span>
              </div>
              <h3 className="text-2xl font-bold">{step.title}</h3>
              <p className="mt-3 leading-8 text-cream/68">{step.text}</p>
            </article>
          ))}
        </div>

        <div className="mt-12 rounded-[2rem] border border-gold/25 bg-navy-deep/70 p-8 text-center md:p-10">
          <div className="mb-5 flex justify-center gap-1 text-gold">
            {[...Array(5)].map((_, index) => (
              <Star key={index} className="h-5 w-5 fill-current" />
            ))}
          </div>
          <blockquote className="mx-auto max-w-4xl text-balance text-2xl font-bold leading-10 md:text-4xl md:leading-[1.45]">
            “أول مرة أشعر أني أعمل فعلاً داخل شركة قبل أول وظيفة — المهام، الأنظمة، والمدير الافتراضي جعلوا التدريب تجربة حقيقية.”
          </blockquote>
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="bg-navy-deep px-5 py-20 text-center sm:px-6 md:py-28 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <h2 className="text-balance text-4xl font-extrabold leading-tight md:text-6xl">
          جاهز تبدأ أول يوم عمل افتراضي؟
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-cream/70">
          أنشئ حسابك، اختر مسارك، وخذ تجربة مهنية قابلة للقياس قبل دخول سوق العمل.
        </p>
        <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row">
          <Link to="/auth" className="inline-flex items-center justify-center gap-3 rounded-2xl bg-gold px-8 py-4 font-bold text-navy-deep hover:bg-gold-soft">
            ابدأ الآن مجاناً <ArrowLeft className="h-5 w-5" />
          </Link>
          <Link to="/about" className="inline-flex items-center justify-center rounded-2xl border border-border px-8 py-4 font-semibold text-cream hover:border-gold hover:text-gold">
            اعرف أكثر عن BMK
          </Link>
        </div>
      </div>
    </section>
  );
}