import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Bot,
  BriefcaseBusiness,
  CheckCircle2,
  MonitorCog,
  Sparkles,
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
      <Highlights />
      <FinalCta />
    </div>
  );
}

function Hero() {
  const proof = ["بدون بطاقة ائتمان", "عربي و English", "شهادات موثقة"];

  return (
    <section className="relative isolate overflow-hidden border-b border-border/40 hero-gradient">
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

      <div className="mx-auto flex max-w-7xl flex-col justify-center px-5 py-16 text-center sm:px-6 md:py-24 lg:px-8">
        <div className="mx-auto inline-flex max-w-full items-center gap-2 rounded-full border border-gold/50 bg-navy-deep/55 px-4 py-2 text-sm font-medium text-gold shadow-[0_0_40px_color-mix(in_oklab,var(--gold)_14%,transparent)] backdrop-blur md:text-base">
          <Sparkles className="h-4 w-4 shrink-0" />
          <span className="truncate">المنصة العربية الأولى للمحاكاة المهنية</span>
        </div>

        <h1 className="mx-auto mt-8 max-w-5xl text-balance text-[3rem] font-extrabold leading-[1.16] text-cream sm:text-6xl md:text-7xl lg:text-8xl">
          تدرّب داخل شركات افتراضية واكتسب خبرة محاسبية حقيقية
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-8 text-cream/72 md:text-xl">
          من التعلم إلى الخبرة المهنية — عبر محاكاة واقعية لأنظمة ERP والمحاسبة والتدقيق.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            to="/auth"
            className="group inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-gold px-8 py-4 text-lg font-bold text-navy-deep shadow-[0_18px_50px_color-mix(in_oklab,var(--gold)_22%,transparent)] transition hover:-translate-y-0.5 hover:bg-gold-soft sm:w-auto"
          >
            سجّل الآن
            <ArrowLeft className="h-5 w-5 transition group-hover:-translate-x-1" />
          </Link>
          <Link
            to="/simulation"
            className="inline-flex w-full items-center justify-center gap-3 rounded-2xl border border-gold/45 bg-navy/45 px-8 py-4 text-lg font-semibold text-cream backdrop-blur transition hover:border-gold hover:bg-navy-light/35 sm:w-auto"
          >
            اكتشف المزيد مع التجربة
          </Link>
        </div>

        <div className="mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-cream/64 md:text-base">
          {proof.map((item) => (
            <span key={item} className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-gold" />
              {item}
            </span>
          ))}
        </div>

        <div className="mx-auto mt-12 w-full max-w-5xl overflow-hidden rounded-[2rem] border border-gold/35 bg-card/55 shadow-2xl shadow-navy-deep/60 backdrop-blur">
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
  const items = ["SAP S/4HANA", "Oracle Fusion", "QuickBooks", "IFRS", "IPSAS", "AI Interview"];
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

function Highlights() {
  const cards = [
    { icon: <MonitorCog className="h-6 w-6" />, title: "محاكي ERP حقيقي", text: "شاشات تحاكي SAP و Oracle و QuickBooks — من القيد حتى التقرير." },
    { icon: <BriefcaseBusiness className="h-6 w-6" />, title: "شركة افتراضية كاملة", text: "عملاء، موردون، بنوك، مخزون، وأصول ثابتة جاهزة للتدريب." },
    { icon: <Bot className="h-6 w-6" />, title: "مدير ومقابلات AI", text: "أسئلة مرتبطة بالوظيفة، تقييم أداء، وتوصيات تدريب فورية." },
  ];

  return (
    <section className="bg-navy py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          {cards.map((card) => (
            <article key={card.title} className="rounded-2xl border border-border/60 bg-card/80 p-6 shadow-xl shadow-navy-deep/25">
              <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/15 text-gold">
                {card.icon}
              </div>
              <h3 className="text-xl font-bold text-cream">{card.title}</h3>
              <p className="mt-3 leading-7 text-cream/68">{card.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="bg-navy-deep px-5 py-16 text-center sm:px-6 md:py-20 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <h2 className="text-balance text-3xl font-extrabold leading-tight md:text-5xl">
          جاهز تبدأ أول يوم عمل افتراضي؟
        </h2>
        <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
          <Link to="/auth" className="inline-flex items-center justify-center gap-3 rounded-2xl bg-gold px-8 py-4 font-bold text-navy-deep hover:bg-gold-soft">
            سجّل الآن <ArrowLeft className="h-5 w-5" />
          </Link>
          <Link to="/simulation" className="inline-flex items-center justify-center rounded-2xl border border-gold/45 bg-navy/45 px-8 py-4 font-semibold text-cream hover:border-gold hover:text-gold">
            اكتشف المزيد مع التجربة
          </Link>
        </div>
      </div>
    </section>
  );
}
