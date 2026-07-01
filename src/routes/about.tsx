import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Compass,
  Target,
  Sparkles,
  Heart,
  Eye,
  Users,
  ShieldCheck,
  Layers,
  BookOpen,
  Trophy,
  Building2,
} from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "قصتنا — BMK" },
      {
        name: "description",
        content:
          "لماذا وُلدت BMK؟ منصة عربية تسدّ الفجوة بين التعليم الأكاديمي وسوق العمل المالي — بمحاكاة حقيقية وأنظمة ERP فعلية وذكاء اصطناعي متخصص.",
      },
      { property: "og:title", content: "قصة BMK — من التعلم إلى الخبرة المهنية" },
      { property: "og:description", content: "الرؤية والرسالة والقيم التي تصنع الفارق." },
      { property: "og:url", content: "/about" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: AboutPage,
});

const FONT_SERIF = "'Amiri', 'Libre Baskerville', 'Playfair Display', serif";
const FONT_SANS = "'IBM Plex Sans Arabic', 'Cairo', sans-serif";

const BEIGE = "#F5EFE4";
const NAVY = "#14213D";
const PINK = "#E8A5B8";
const GRAY = "#D9D9D9";

function AboutPage() {
  return (
    <div dir="rtl" style={{ background: BEIGE, color: NAVY, fontFamily: FONT_SANS }}>
      {/* ============= EDITORIAL HERO ============= */}
      <section className="mx-auto max-w-7xl px-4 md:px-8 pt-10 md:pt-16 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6">
          <div
            className="md:col-span-8 rounded-[2rem] md:rounded-[2.5rem] p-8 md:p-14 flex flex-col justify-between min-h-[400px] md:min-h-[500px] relative overflow-hidden"
            style={{ background: NAVY, color: BEIGE }}
          >
            <span
              className="italic text-base md:text-lg"
              style={{ color: PINK, fontFamily: FONT_SERIF, lineHeight: 1.5 }}
            >
              قصتنا · Since Day One
            </span>
            <h1
              className="text-4xl md:text-6xl lg:text-7xl font-bold mt-4"
              style={{ fontFamily: FONT_SERIF, lineHeight: 1.35 }}
            >
              <span className="block">وُلدنا من إحباط <span style={{ color: PINK }}>حقيقي</span> —</span>
              <span className="block">وأصبحنا حلاً <span style={{ color: PINK }}>عملياً</span>.</span>
            </h1>
            <p className="mt-6 text-base md:text-xl max-w-2xl leading-relaxed opacity-90" style={{ color: GRAY }}>
              كل خريج محاسبة في العالم العربي يواجه السؤال نفسه في أول مقابلة:
              <em> "هل لديك خبرة عملية؟"</em> — وBMK هي إجابتنا الجماعية على هذا السؤال.
            </p>
            <div
              className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full blur-[100px] opacity-25"
              style={{ background: PINK }}
              aria-hidden
            />
          </div>

          <div
            className="md:col-span-4 rounded-[2rem] md:rounded-[2.5rem] p-8 flex flex-col justify-between"
            style={{ background: PINK, color: NAVY }}
          >
            <Sparkles className="h-8 w-8" />
            <div>
              <div
                className="text-5xl md:text-6xl font-bold mb-2"
                style={{ fontFamily: FONT_SERIF, lineHeight: 1.5 }}
              >
                2024
              </div>
              <p className="font-semibold">سنة التأسيس</p>
              <p className="text-sm mt-3 opacity-85">
                من فريق محاسبين ومهندسي برمجيات ومختصي ذكاء اصطناعي جمعتهم قناعة واحدة:
                التعلم بلا ممارسة = وهم.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============= VISION / MISSION BENTO ============= */}
      <section className="mx-auto max-w-7xl px-4 md:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6">
          <div
            className="md:col-span-6 rounded-3xl p-8 md:p-10 min-h-[280px] flex flex-col justify-between"
            style={{ background: "white", border: `1px solid ${GRAY}` }}
          >
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center"
              style={{ background: `${PINK}30` }}
            >
              <Eye className="h-6 w-6" style={{ color: NAVY }} />
            </div>
            <div>
              <span
                className="italic text-sm mb-1 block"
                style={{ color: PINK, fontFamily: FONT_SERIF, lineHeight: 1.5 }}
              >
                رؤيتنا
              </span>
              <h2
                className="text-2xl md:text-4xl font-bold mb-3"
                style={{ color: NAVY, fontFamily: FONT_SERIF, lineHeight: 1.5 }}
              >
                أن يصبح كل محاسب عربي جاهزاً لسوق العمل يوم تخرّجه.
              </h2>
              <p className="text-sm md:text-base opacity-75">
                لا نريد خريجاً ينتظر شهراً حتى يفهم كيف يُنشئ فاتورة، ولا شركةً تصرف
                ميزانية تدريب داخلي لسد ثغرات كان يجب سدّها في الجامعة.
              </p>
            </div>
          </div>

          <div
            className="md:col-span-6 rounded-3xl p-8 md:p-10 min-h-[280px] flex flex-col justify-between"
            style={{ background: NAVY, color: BEIGE }}
          >
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center"
              style={{ background: PINK }}
            >
              <Target className="h-6 w-6" style={{ color: NAVY }} />
            </div>
            <div>
              <span
                className="italic text-sm mb-1 block"
                style={{ color: PINK, fontFamily: FONT_SERIF, lineHeight: 1.5 }}
              >
                رسالتنا
              </span>
              <h2
                className="text-2xl md:text-4xl font-bold mb-3"
                style={{ fontFamily: FONT_SERIF, lineHeight: 1.5 }}
              >
                نصنع خبرة قابلة للقياس — قبل الوظيفة الأولى.
              </h2>
              <p className="text-sm md:text-base opacity-80">
                من خلال محاكاة واقعية 100% لأنظمة ERP، وذكاء اصطناعي يقيّم كل قرار،
                ومنهج قائم على المعايير الدولية IFRS و IPSAS.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============= LARGE QUOTE ============= */}
      <section className="mx-auto max-w-7xl px-4 md:px-8 py-16 md:py-24">
        <div
          className="rounded-[2rem] md:rounded-[3rem] p-10 md:p-20 text-center relative overflow-hidden"
          style={{ background: `${GRAY}40` }}
        >
          <span
            className="absolute top-8 right-10 text-9xl leading-none opacity-20 select-none"
            style={{ color: NAVY, fontFamily: FONT_SERIF, lineHeight: 1.5 }}
            aria-hidden
          >
            "
          </span>
          <p
            className="text-2xl md:text-4xl lg:text-5xl leading-[1.4] max-w-4xl mx-auto italic font-bold"
            style={{ color: NAVY, fontFamily: FONT_SERIF, lineHeight: 1.5 }}
          >
            التعليم أخبرك <span style={{ color: PINK }}>ماذا</span> تفعل.
            <br />
            نحن نُريك <span style={{ color: PINK }}>كيف</span> تفعله فعلياً.
          </p>
          <p className="mt-8 text-sm md:text-base opacity-70" style={{ color: NAVY }}>
            — فلسفة BMK التعليمية
          </p>
        </div>
      </section>

      {/* ============= WHAT MAKES US DIFFERENT (BENTO) ============= */}
      <section className="mx-auto max-w-7xl px-4 md:px-8 py-12 md:py-16">
        <div className="mb-10 max-w-3xl">
          <span
            className="italic text-lg mb-2 block"
            style={{ color: PINK, fontFamily: FONT_SERIF, lineHeight: 1.5 }}
          >
            ما يميّزنا
          </span>
          <h2
            className="text-3xl md:text-5xl font-bold leading-tight"
            style={{ color: NAVY, fontFamily: FONT_SERIF, lineHeight: 1.5 }}
          >
            أربع قناعات تصنع الفرق بيننا وبين أي منصة تعليم أخرى.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6">
          {[
            {
              icon: Layers,
              title: "محاكاة، لا شرائح",
              desc: "شاشات هي ذاتها التي يستخدمها المحترفون في SAP و Oracle و Odoo. تدخل، تنشئ فاتورة، ترحّل قيداً، وتخرج بتقرير.",
              span: "md:col-span-7",
              bg: "white",
              color: NAVY,
              border: true,
            },
            {
              icon: Sparkles,
              title: "AI متخصص، ليس عام",
              desc: "24 وكيلاً بأدوار محاسبية دقيقة: مدير، مقيّم، زميل، مرشد. يفهمون IFRS و IPSAS وأخطاءك الشائعة.",
              span: "md:col-span-5",
              bg: PINK,
              color: NAVY,
            },
            {
              icon: BookOpen,
              title: "منهج يقوده المعيار",
              desc: "أكثر من 40 معياراً محاسبياً دولياً، شرح عميق مع تمارين تطبيقية، لا حفظ سطحي.",
              span: "md:col-span-5",
              bg: NAVY,
              color: BEIGE,
            },
            {
              icon: Trophy,
              title: "خبرة موثّقة",
              desc: "شهادات قابلة للتحقق ببصمة رقمية وسجل كفاءات كامل قابل للمشاركة مع أي صاحب عمل.",
              span: "md:col-span-7",
              bg: `${GRAY}55`,
              color: NAVY,
            },
          ].map((f) => (
            <div
              key={f.title}
              className={`${f.span} rounded-3xl p-8 md:p-10 min-h-[220px] flex flex-col justify-between`}
              style={{
                background: f.bg,
                color: f.color,
                border: f.border ? `1px solid ${GRAY}` : undefined,
              }}
            >
              <f.icon className="h-8 w-8" style={{ color: f.bg === NAVY ? PINK : NAVY }} />
              <div className="mt-6">
                <h3 className="text-xl md:text-2xl font-bold mb-2" style={{ fontFamily: FONT_SERIF, lineHeight: 1.5 }}>
                  {f.title}
                </h3>
                <p className="text-sm md:text-base opacity-85">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ============= VALUES ============= */}
      <section className="mx-auto max-w-7xl px-4 md:px-8 py-16 md:py-24">
        <div className="mb-10 max-w-3xl">
          <span
            className="italic text-lg mb-2 block"
            style={{ color: PINK, fontFamily: FONT_SERIF, lineHeight: 1.5 }}
          >
            قيمنا
          </span>
          <h2
            className="text-3xl md:text-5xl font-bold leading-tight"
            style={{ color: NAVY, fontFamily: FONT_SERIF, lineHeight: 1.5 }}
          >
            ثلاث قيم لا نتنازل عنها.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          {[
            {
              icon: Heart,
              title: "الاحترام للمهنة",
              desc: "المحاسبة ليست عمل روتيني — بل حراسة على شفافية المال العام والخاص. ندرّب على هذا الوعي.",
            },
            {
              icon: ShieldCheck,
              title: "الأمانة في التقييم",
              desc: "لا شهادة بلا استحقاق. أدوات الغش مغلقة، والتقييم مؤتمت وشفاف.",
            },
            {
              icon: Users,
              title: "الوصول للجميع",
              desc: "المستوى الأساسي مجاني تماماً. لا نريد التكلفة أن تحرم أحداً من فرصة الاحتراف.",
            },
          ].map((v) => (
            <div
              key={v.title}
              className="rounded-3xl p-8 min-h-[240px] flex flex-col justify-between"
              style={{ background: "white", border: `1px solid ${GRAY}`, color: NAVY }}
            >
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center"
                style={{ background: `${PINK}30` }}
              >
                <v.icon className="h-6 w-6" style={{ color: NAVY }} />
              </div>
              <div>
                <h3
                  className="text-xl md:text-2xl font-bold mb-2"
                  style={{ fontFamily: FONT_SERIF, lineHeight: 1.5 }}
                >
                  {v.title}
                </h3>
                <p className="text-sm opacity-75">{v.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ============= FINAL CTA ============= */}
      <section className="mx-auto max-w-7xl px-4 md:px-8 pb-20 md:pb-28">
        <div
          className="rounded-[2rem] md:rounded-[3rem] p-10 md:p-16 relative overflow-hidden grid grid-cols-1 md:grid-cols-12 gap-8 items-center"
          style={{ background: NAVY, color: BEIGE }}
        >
          <div className="md:col-span-8 relative z-10">
            <h2
              className="text-3xl md:text-5xl font-bold leading-tight mb-4"
              style={{ fontFamily: FONT_SERIF, lineHeight: 1.5 }}
            >
              جاهز أن تنضم إلى <span style={{ color: PINK }}>الرحلة</span>؟
            </h2>
            <p className="text-base md:text-lg opacity-85 max-w-xl">
              الحساب المجاني يفتح لك المسارات الأساسية، مقابلة AI، ومكتبك الافتراضي. جرّب اليوم.
            </p>
          </div>
          <div className="md:col-span-4 flex flex-wrap gap-3 md:justify-end relative z-10">
            <Link
              to="/auth"
              className="inline-flex items-center gap-2 px-6 py-4 rounded-full font-bold text-base md:text-lg transition-transform hover:scale-105"
              style={{ background: PINK, color: NAVY }}
            >
              ابدأ الآن
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-6 py-4 rounded-full font-bold text-base md:text-lg border"
              style={{ borderColor: "rgba(245,239,228,0.3)", color: BEIGE }}
            >
              تحدّث معنا
            </Link>
          </div>
          <div
            className="absolute -top-20 -right-20 w-80 h-80 rounded-full blur-[100px] opacity-25"
            style={{ background: PINK }}
            aria-hidden
          />
        </div>
      </section>
    </div>
  );
}
