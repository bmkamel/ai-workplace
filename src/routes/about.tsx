import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Compass,
  Target,
  HeartHandshake,
  Rocket,
  Users,
  Sparkles,
} from "lucide-react";

export const Route = createFileRoute("/about")({
  component: AboutPage,
  head: () => ({
    meta: [
      { title: "عن BMK — منصة المحاكاة المهنية بالذكاء الاصطناعي" },
      {
        name: "description",
        content:
          "قصة BMK: لماذا بنينا أوّل بيئة عمل افتراضية عربية للمحاسبين والماليين، وكيف نحوّل التعلّم إلى خبرة موثّقة.",
      },
    ],
  }),
});

function AboutPage() {
  return (
    <div dir="rtl" className="min-h-screen overflow-hidden bg-background text-cream">
      <Manifesto />
      <TrustBar />
      <Story />
      <Pillars />
      <Numbers />
      <Differentiators />
      <TeamNote />
      <CtaClose />
    </div>
  );
}

function Manifesto() {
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

      <div className="mx-auto max-w-5xl px-5 py-20 text-center sm:px-6 md:py-28 lg:px-8">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-gold/50 bg-navy-deep/55 px-4 py-2 text-sm font-medium text-gold backdrop-blur md:text-base">
          <Sparkles className="h-4 w-4" />
          عن BMK
        </div>
        <h1 className="mx-auto mt-8 max-w-4xl text-balance text-5xl font-extrabold leading-[1.14] text-cream md:text-7xl lg:text-8xl">
          نحن لا نُعلّم المحاسبة. نحن <span className="text-gold">نُوظّفك افتراضياً</span>.
        </h1>
        <p className="mx-auto mt-7 max-w-2xl text-lg leading-8 text-cream/72 md:text-xl">
          BMK يمنحك شركة كاملة، مدير، عملاء، وأنظمة ERP حقيقية تعمل عليها كل يوم — قبل أول وظيفة حقيقية.
        </p>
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

function Story() {
  return (
    <section className="bg-navy py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[0.9fr_1.1fr] md:gap-14">
          <div>
            <span className="text-sm font-bold text-gold">القصة</span>
            <h2 className="mt-4 text-balance text-4xl font-extrabold leading-tight text-cream md:text-5xl">
              بدأت من سؤال واحد.
            </h2>
            <div className="mt-8 rounded-2xl border border-gold/40 bg-navy-deep/70 p-6">
              <p className="text-xl leading-9 text-gold">
                "لماذا نُنفق سنتين من عمرنا لتعلّم ما كان يمكن أن نتعلّمه في بيئة محاكاة قبل التخرّج؟"
              </p>
            </div>
          </div>
          <div className="space-y-5 text-lg leading-9 text-cream/72">
            <p>
              رأينا خرّيجين يقفون أمام أول شاشة SAP في حياتهم دون أن يعرفوا من أين يبدؤون،
              ومسؤولي توظيف يرفضون سيراً لامعة لأنها "بلا خبرة".
            </p>
            <p>
              فسألنا: ماذا لو صنعنا شركة كاملة داخل المتصفح؟ لها عملاء وموردون وميزانية،
              ومدير مالي يُراسلك كل صباح ويسألك عن قيود إثبات الإيراد؟
            </p>
            <p>
              هكذا وُلد BMK — <span className="font-bold text-gold">ليس منصة تعليم</span>،
              بل <span className="font-bold text-gold">وظيفة كاملة</span> تحدث قبل أن تُكتب سيرتك الذاتية.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Pillars() {
  const pillars = [
    { icon: <Compass className="h-6 w-6" />, k: "الرؤية", t: "أن نُصبح المسار الافتراضي الأول للمحاسبين والماليين في المنطقة قبل دخول سوق العمل." },
    { icon: <Target className="h-6 w-6" />, k: "الرسالة", t: "تحويل التعلّم النظري إلى خبرة مهنية موثّقة عبر محاكاة واقعية وذكاء اصطناعي." },
    { icon: <HeartHandshake className="h-6 w-6" />, k: "القيم", t: "الصدق مع المستخدم، الجودة قبل السرعة، وأن التعلّم يجب أن يُشبه العمل الحقيقي." },
  ];
  return (
    <section className="bg-navy-deep py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          {pillars.map((p) => (
            <article key={p.k} className="rounded-2xl border border-border/60 bg-card/80 p-6 shadow-xl shadow-navy-deep/25">
              <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/15 text-gold">
                {p.icon}
              </div>
              <div className="text-sm font-bold uppercase tracking-widest text-gold">{p.k}</div>
              <p className="mt-3 text-lg leading-8 text-cream/80">{p.t}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Numbers() {
  const nums = [
    { n: "24", label: "تطبيق داخل سطح المكتب الافتراضي" },
    { n: "14+", label: "محاكي أنظمة ERP" },
    { n: "34", label: "معيار IFRS و IPSAS" },
    { n: "110+", label: "مهارة ذكاء اصطناعي" },
  ];
  return (
    <section className="bg-navy py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-4">
          {nums.map((b) => (
            <div key={b.label} className="rounded-2xl border border-gold/24 bg-navy-deep/70 p-7 text-center">
              <div className="text-5xl font-extrabold text-gold md:text-6xl">{b.n}</div>
              <p className="mt-4 leading-7 text-cream/68">{b.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Differentiators() {
  const rows = [
    { l: "تشاهد فيديو", r: "تفتح تذكرة عميل حقيقية وتُعالجها" },
    { l: "شهادة حضور", r: "شهادة خبرة موثّقة بالبلوكشين" },
    { l: "امتحان اختياري", r: "مدير يراجع عملك يومياً" },
    { l: "بيئة تعليم", r: "بيئة عمل — بريد، اجتماعات، ERP" },
  ];
  return (
    <section className="bg-navy-deep py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <span className="text-sm font-bold text-gold">ما الذي يجعلنا مختلفين</span>
        <h2 className="mt-4 max-w-3xl text-balance text-4xl font-extrabold leading-tight text-cream md:text-5xl">
          الفرق ليس في المحتوى — <span className="text-gold">في التجربة</span>.
        </h2>
        <div className="mt-10 overflow-hidden rounded-2xl border border-border/60">
          <div className="grid grid-cols-2 bg-navy/60 text-sm font-bold text-cream/60">
            <div className="p-4">الكورسات التقليدية</div>
            <div className="p-4 text-gold">BMK</div>
          </div>
          {rows.map((row, i) => (
            <div key={i} className="grid grid-cols-2 border-t border-border/50">
              <div className="p-5 text-cream/50 line-through decoration-cream/30 md:p-6">{row.l}</div>
              <div className="bg-card/60 p-5 font-medium text-cream md:p-6">
                <span className="inline-flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-gold" />
                  {row.r}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TeamNote() {
  return (
    <section className="bg-navy py-16 md:py-24">
      <div className="mx-auto grid max-w-5xl gap-10 px-5 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <Users className="h-8 w-8 text-gold" />
          <div className="mt-4 text-sm font-bold uppercase tracking-widest text-gold">الفريق</div>
        </div>
        <div className="md:col-span-2">
          <h2 className="text-balance text-3xl font-extrabold leading-tight text-cream md:text-5xl">
            بُنيت BMK بواسطة محاسبين قبل أن يبنيها مبرمجون.
          </h2>
          <p className="mt-5 text-lg leading-8 text-cream/72">
            كل معيار، كل قيد، وكل شاشة ERP مرّت على يد خبراء IFRS واستشاريي SAP و Oracle قبل أن يلمسها مهندس واحد.
            لهذا BMK يُشبه العمل — لأنه بُني من داخل العمل.
          </p>
        </div>
      </div>
    </section>
  );
}

function CtaClose() {
  return (
    <section className="bg-navy-deep px-5 py-20 text-center sm:px-6 md:py-24 lg:px-8">
      <Rocket className="mx-auto h-8 w-8 text-gold" />
      <h2 className="mx-auto mt-6 max-w-3xl text-balance text-4xl font-extrabold leading-tight text-cream md:text-6xl">
        جاهز <span className="text-gold">للدوام</span>؟
      </h2>
      <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row">
        <Link
          to="/auth"
          className="inline-flex items-center justify-center gap-3 rounded-2xl bg-gold px-8 py-4 font-bold text-navy-deep hover:bg-gold-soft"
        >
          سجّل الآن <ArrowLeft className="h-5 w-5" />
        </Link>
        <Link
          to="/simulation"
          className="inline-flex items-center justify-center rounded-2xl border border-gold/45 bg-navy/45 px-8 py-4 font-semibold text-cream hover:border-gold hover:text-gold"
        >
          اكتشف المزيد مع التجربة
        </Link>
      </div>
    </section>
  );
}
