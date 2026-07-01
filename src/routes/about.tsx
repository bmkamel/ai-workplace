import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpLeft, Compass, Target, HeartHandshake, Rocket, Users } from "lucide-react";
import { SiteThemeShell } from "@/components/SiteThemeShell";

export const Route = createFileRoute("/about")({
  component: AboutPage,
  head: () => ({
    meta: [
      { title: "عن BMK — منصة المحاكاة المهنية للخليج والشرق الأوسط" },
      { name: "description", content: "قصة BMK: أوّل بيئة عمل افتراضية للمحاسبين والماليين في السعودية والإمارات ودول الخليج — امتثال ZATCA و FTA و SOCPA، وشركات على نمط أرامكو وإعمار وأدنوك." },

    ],
  }),
});

const cream = "var(--th-bg)";
const ink = "var(--th-fg)";
const clay = "var(--th-accent)";
const forest = "var(--th-alt)";
const sand = "var(--th-muted)";

function AboutPage() {
  return (
    <SiteThemeShell>
      <div dir="rtl" className="min-h-screen">
        <Manifesto />
        <StoryEditorial />
        <PillarsSection />
        <NumbersBand />
        <DifferentiatorsSection />
        <TeamNoteSection />
        <CtaClose />
      </div>
    </SiteThemeShell>
  );
}


/* -------- MANIFESTO HERO -------- */
function Manifesto() {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="absolute -top-20 left-1/2 h-[600px] w-[600px] -translate-x-1/2 rounded-full blur-3xl opacity-40" style={{ background: `radial-gradient(circle, color-mix(in srgb, ${clay} 20%, transparent), transparent 60%)` }} />
      <div className="relative mx-auto max-w-5xl px-6 pt-24 pb-20 text-center">
        <div className="text-xs uppercase tracking-[0.35em] opacity-70">Manifesto · Gulf 2026</div>
        <h1 className="mt-8 text-4xl md:text-7xl leading-[1.25] tracking-tight" style={{ fontFamily: "'Tajawal','Cairo','DM Serif Display', sans-serif", fontWeight: 800, letterSpacing: '-0.02em' }}>
          مبنيّة للخليج.<br />
          نحن <span style={{ color: clay }}>نُوظّفك افتراضياً</span> في الرياض ودبي.
        </h1>
        <p className="mt-10 mx-auto max-w-2xl text-lg md:text-xl opacity-80 leading-relaxed">
          من خرّيجي السعودية والإمارات والكويت وقطر وعُمان والبحرين — تدخل BMK بشهادة،
          وتخرج بخبرة معتمدة على معايير ZATCA و FTA و SOCPA، وأنظمة SAP و Oracle
          كما تعمل في كبرى شركات المنطقة.
        </p>

      </div>
    </section>
  );
}

/* -------- STORY / EDITORIAL -------- */
function StoryEditorial() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <div className="grid grid-cols-12 gap-8 md:gap-14">
        <div className="col-span-12 md:col-span-5">
          <div className="sticky top-24">
            <div className="text-xs uppercase tracking-[0.3em] opacity-60">القصة</div>
            <h2 className="mt-4 text-4xl md:text-5xl leading-tight" style={{ fontFamily: "'Tajawal','Cairo','DM Serif Display', sans-serif", fontWeight: 800, letterSpacing: '-0.02em' }}>
              بدأت من سؤال واحد.
            </h2>
            <div className="mt-8 rounded-2xl p-6" style={{ background: clay, color: "#fff" }}>
              <p className="text-xl leading-relaxed" style={{ fontFamily: "'Tajawal','Cairo','DM Serif Display', sans-serif", fontWeight: 800, letterSpacing: '-0.02em' }}>
                "لماذا يجب أن ندفع سنتين من عمرنا ثمناً لتعلّم ما كان يمكن أن نتعلّمه في بيئة محاكاة قبل التخرّج؟"
              </p>
            </div>
          </div>
        </div>
        <div className="col-span-12 md:col-span-7 space-y-6 text-lg leading-[1.9] opacity-90">
          <p>
            رأينا خرّيجي المحاسبة في الرياض وجدة والدمام يقفون أمام أول شاشة SAP في أرامكو أو سابك ولا يعرفون من أين يبدؤون.
            رأينا شركات في دبي وأبوظبي ترفض سِيَراً ذاتية لامعة لأنها "بلا خبرة".
            ورأينا شركات خليجية تُنفق ملايين الريالات والدراهم لتدريب موظفين من الصفر على ZATCA و FTA.
          </p>
          <p>
            فسألنا: ماذا لو صنعنا شركة خليجية كاملة داخل المتصفح؟ شركة بعملاء بالريال والدرهم،
            بفواتير إلكترونية معتمدة من ZATCA، ومدير مالي يُراسلك على البريد كل صباح ويسألك عن قيود إثبات الإيراد وفق IFRS 15؟
          </p>
          <p>
            هكذا وُلد BMK — <span style={{ color: clay, fontWeight: 600 }}>ليس منصة تعليم</span>،
            بل <span style={{ color: clay, fontWeight: 600 }}>وظيفة خليجية كاملة</span> تحدث قبل أن يكتب أحد على سيرتك الذاتية.
          </p>

        </div>
      </div>
    </section>
  );
}

/* -------- PILLARS BENTO -------- */
function PillarsSection() {
  const pillars = [
    { icon: <Compass className="h-6 w-6" />, k: "الرؤية", t: "أن نكون المسار الافتراضي الأول لمحاسبي وماليّي الخليج والشرق الأوسط قبل دخول سوق العمل." },
    { icon: <Target className="h-6 w-6" />, k: "الرسالة", t: "تحويل التعلّم النظري إلى خبرة موثّقة معتمدة على معايير ZATCA و FTA و SOCPA و IFRS." },
    { icon: <HeartHandshake className="h-6 w-6" />, k: "القيم", t: "الجودة الخليجية، الصدق مع المستخدم، وبيئة عمل تُحاكي واقع شركات المنطقة من الرياض إلى الدوحة." },

  ];
  return (
    <section className="mx-auto max-w-7xl px-6 py-24">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {pillars.map((p, i) => (
          <div key={p.k} className="rounded-3xl p-8 min-h-[260px] flex flex-col justify-between" style={{ background: i === 1 ? ink : i === 2 ? forest : sand, color: i === 0 ? ink : cream }}>
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-full" style={{ background: `color-mix(in srgb, ${clay} 20%, transparent)`, color: clay }}>{p.icon}</div>
            <div>
              <div className="text-sm uppercase tracking-[0.3em] opacity-80">{p.k}</div>
              <p className="mt-3 text-xl md:text-2xl leading-snug" style={{ fontFamily: "'Tajawal','Cairo','DM Serif Display', sans-serif", fontWeight: 800, letterSpacing: '-0.02em' }}>{p.t}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* -------- NUMBERS BAND -------- */
function NumbersBand() {
  const nums = [
    { k: "24", v: "تطبيق داخل سطح المكتب الافتراضي" },
    { k: "14+", v: "محاكي أنظمة ERP" },
    { k: "34", v: "معيار IFRS و IPSAS" },
    { k: "110+", v: "مهارة ذكاء اصطناعي" },
  ];
  return (
    <section style={{ background: clay, color: "#fff" }} className="py-16">
      <div className="mx-auto max-w-7xl px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
        {nums.map((n) => (
          <div key={n.k}>
            <div className="text-6xl md:text-7xl leading-none" style={{ fontFamily: "'Tajawal','Cairo','DM Serif Display', sans-serif", fontWeight: 800, letterSpacing: '-0.02em' }}>{n.k}</div>
            <div className="mt-3 text-sm opacity-90">{n.v}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* -------- DIFFERENTIATORS -------- */
function DifferentiatorsSection() {
  const rows = [
    { l: "الكورسات التقليدية", r: "BMK", li: "تشاهد فيديو", ri: "تفتح تذكرة عميل حقيقية وتُعالجها" },
    { l: "الكورسات التقليدية", r: "BMK", li: "شهادة حضور", ri: "شهادة خبرة موثّقة بالبلوكشين" },
    { l: "الكورسات التقليدية", r: "BMK", li: "امتحان اختياري", ri: "مدير يراجع عملك يومياً" },
    { l: "الكورسات التقليدية", r: "BMK", li: "بيئة تعليم", ri: "بيئة عمل — بريد، اجتماعات، ERP" },
  ];
  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <div className="text-xs uppercase tracking-[0.3em] opacity-60">ما الذي يجعلنا مختلفين</div>
      <h2 className="mt-4 text-2xl md:text-4xl leading-[1.5] max-w-3xl" style={{ fontFamily: "'Tajawal','Cairo','DM Serif Display', sans-serif", fontWeight: 800, letterSpacing: '-0.02em' }}>
        الفرق ليس في المحتوى — <span style={{ color: clay }}>في التجربة</span>.
      </h2>
      <div className="mt-12 rounded-3xl overflow-hidden border" style={{ borderColor: `color-mix(in srgb, ${ink} 9%, transparent)` }}>
        {rows.map((row, i) => (
          <div key={i} className="grid grid-cols-2 border-b last:border-b-0" style={{ borderColor: `color-mix(in srgb, ${ink} 7%, transparent)` }}>
            <div className="p-6 md:p-8 opacity-60 line-through decoration-1" style={{ background: sand }}>
              {row.li}
            </div>
            <div className="p-6 md:p-8 font-medium" style={{ background: "#fff", color: ink }}>
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ background: clay }} />
                {row.ri}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* -------- TEAM NOTE -------- */
function TeamNoteSection() {
  return (
    <section style={{ background: ink, color: cream }} className="py-24">
      <div className="mx-auto max-w-5xl px-6 grid md:grid-cols-3 gap-10 items-start">
        <div className="md:col-span-1">
          <Users className="h-8 w-8" style={{ color: clay }} />
          <div className="mt-4 text-xs uppercase tracking-[0.3em] opacity-70">الفريق</div>
        </div>
        <div className="md:col-span-2">
          <h2 className="text-xl md:text-3xl leading-[1.5]" style={{ fontFamily: "'Tajawal','Cairo','DM Serif Display', sans-serif", fontWeight: 800, letterSpacing: '-0.02em' }}>
            بُنيت BMK بواسطة محاسبين قبل أن يبنيها مبرمجون.
          </h2>
          <p className="mt-6 text-lg opacity-80 leading-relaxed">
            كل معيار تراه، كل قيد يُولَّد، كل شاشة ERP، مرّت على يد محاسبين قانونيين خليجيين
            (SOCPA · CPA) واستشاريي SAP و Oracle عملوا في أرامكو، إعمار، أدنوك، والقابضة
            قبل أن يلمسها مهندس واحد. لهذا BMK يُشبه العمل الخليجي — لأنه بُني من داخله.
          </p>

        </div>
      </div>
    </section>
  );
}

/* -------- CLOSE CTA -------- */
function CtaClose() {
  return (
    <section className="mx-auto max-w-5xl px-6 py-28 text-center">
      <Rocket className="mx-auto h-8 w-8" style={{ color: clay }} />
      <h2 className="mt-6 text-3xl md:text-6xl leading-[1.25]" style={{ fontFamily: "'Tajawal','Cairo','DM Serif Display', sans-serif", fontWeight: 800, letterSpacing: '-0.02em' }}>
        جاهز <span style={{ color: clay }}>للدوام</span>؟
      </h2>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <Link to="/auth" className="inline-flex items-center gap-3 rounded-full px-8 py-4 font-semibold" style={{ background: ink, color: cream }}>
          ابدأ الآن مجاناً <ArrowUpLeft className="h-5 w-5" />
        </Link>
        <Link to="/contact" className="inline-flex items-center gap-2 rounded-full border px-7 py-4" style={{ borderColor: `color-mix(in srgb, ${ink} 20%, transparent)` }}>
          تحدّث معنا
        </Link>
      </div>
    </section>
  );
}
