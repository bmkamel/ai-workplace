import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Compass,
  Search,
  MessagesSquare,
  BookOpen,
  FileSignature,
  Monitor,
  BadgeCheck,
  ShieldCheck,
  Database,
  Sparkles,
  Trophy,
  Users,
  Building2,
  ArrowUpLeft,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BMK — من التعلم إلى الخبرة المهنية" },
      {
        name: "description",
        content:
          "أول منصة عربية للمحاكاة المهنية للمحاسبين والماليين. اعمل داخل شركات افتراضية على أنظمة SAP و Oracle و Odoo، واكتسب خبرة قابلة للقياس قبل وظيفتك الأولى.",
      },
      { property: "og:title", content: "BMK — المنصة العربية الأولى للمحاكاة المهنية" },
      {
        property: "og:description",
        content: "لا تدرس المحاسبة — عِشها. تدرّب داخل شركات افتراضية بأنظمة ERP حقيقية.",
      },
      { property: "og:url", content: "/" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: HomePage,
});

const FONT_SERIF = "'Amiri', 'Libre Baskerville', 'Playfair Display', serif";
const FONT_SANS = "'IBM Plex Sans Arabic', 'Cairo', sans-serif";

// Brand palette
const BEIGE = "#F5EFE4";
const NAVY = "#14213D";
const PINK = "#E8A5B8";
const GRAY = "#D9D9D9";

function HomePage() {
  return (
    <div dir="rtl" style={{ background: BEIGE, color: NAVY, fontFamily: FONT_SANS }}>
      {/* ============= HERO BENTO ============= */}
      <section className="mx-auto max-w-7xl px-4 md:px-8 pt-10 md:pt-16 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6">
          {/* Main hero tile */}
          <div
            className="md:col-span-8 rounded-[2rem] md:rounded-[2.5rem] p-8 md:p-14 flex flex-col justify-between overflow-hidden relative min-h-[420px] md:min-h-[520px]"
            style={{ background: NAVY, color: BEIGE }}
          >
            <div className="relative z-10">
              <span
                className="inline-block text-sm md:text-base italic mb-4"
                style={{ color: PINK, fontFamily: FONT_SERIF, lineHeight: 1.5 }}
              >
                BMK — From Learning to Professional Experience
              </span>
              <h1
                className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6"
                style={{ fontFamily: FONT_SERIF, lineHeight: 1.35 }}
              >
                <span className="block">لا تَدرُس المحاسبة،</span>
                <span className="block" style={{ color: PINK }}>عِش تفاصيلها</span>
                <span className="block">كأنك في قلب العمل.</span>
              </h1>
              <p
                className="text-base md:text-xl leading-relaxed max-w-2xl opacity-90"
                style={{ color: GRAY }}
              >
                أول منصة عربية تنقلك من مقاعد الدراسة إلى مكاتب الشركات الافتراضية.
                تعمل على أنظمة SAP و Oracle و Odoo، تُنشئ قيوداً حقيقية، وتخرج بشهادة خبرة
                موثّقة قبل وظيفتك الأولى.
              </p>
            </div>
            <div className="mt-10 flex flex-wrap gap-3 md:gap-4 relative z-10">
              <Link
                to="/auth"
                className="inline-flex items-center gap-2 px-6 md:px-8 py-3 md:py-4 rounded-full font-bold text-base md:text-lg transition-transform hover:scale-[1.03]"
                style={{ background: PINK, color: NAVY }}
              >
                ابدأ رحلتك مجاناً
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-6 md:px-8 py-3 md:py-4 rounded-full font-bold text-base md:text-lg border transition-colors"
                style={{ borderColor: "rgba(245,239,228,0.3)", color: BEIGE }}
              >
                تعرّف على المنصة
              </Link>
            </div>
            <div
              className="absolute -bottom-16 -left-16 w-72 h-72 rounded-full blur-[90px] opacity-25"
              style={{ background: PINK }}
              aria-hidden
            />
          </div>

          {/* Stat tile */}
          <div
            className="md:col-span-4 rounded-[2rem] md:rounded-[2.5rem] p-8 flex flex-col justify-center items-center text-center border"
            style={{ background: "white", borderColor: GRAY }}
          >
            <div
              className="text-6xl md:text-7xl font-bold mb-2"
              style={{ fontFamily: FONT_SERIF, color: NAVY }}
            >
              +50
            </div>
            <div className="text-lg md:text-xl font-semibold" style={{ color: NAVY }}>
              سيناريو محاكاة واقعية
            </div>
            <p className="mt-4 text-sm opacity-70" style={{ color: NAVY }}>
              من المراجعة والتدقيق إلى التخطيط المالي وإعداد القوائم
            </p>
            <div className="mt-6 flex items-center gap-2 text-xs" style={{ color: NAVY }}>
              <ShieldCheck className="h-4 w-4" style={{ color: PINK }} />
              <span>معتمدة على IFRS و IPSAS</span>
            </div>
          </div>

          {/* Feature — safe environment */}
          <div
            className="md:col-span-4 rounded-[2rem] md:rounded-[2.5rem] p-8 flex flex-col justify-between transition-colors"
            style={{ background: `${GRAY}55` }}
          >
            <div
              className="w-12 h-12 rounded-2xl mb-6 flex items-center justify-center"
              style={{ background: NAVY }}
            >
              <ShieldCheck className="h-6 w-6" style={{ color: PINK }} />
            </div>
            <div>
              <h3 className="text-xl md:text-2xl font-bold mb-2" style={{ color: NAVY }}>
                بيئة خالية من المخاطر
              </h3>
              <p className="text-sm opacity-80" style={{ color: NAVY }}>
                أخطئ، تَعلَّم، وأعد المحاولة داخل شركات افتراضية دون أن تخسر عميلاً حقيقياً
                أو تعرّض سمعتك المهنية للمساءلة.
              </p>
            </div>
          </div>

          {/* Feature — story CTA */}
          <div
            className="md:col-span-8 rounded-[2rem] md:rounded-[2.5rem] p-8 md:p-10 flex flex-col md:flex-row items-start md:items-center gap-6 md:gap-8 relative overflow-hidden"
            style={{ background: PINK }}
          >
            <div className="flex-1 relative z-10">
              <h3
                className="text-2xl md:text-3xl font-bold mb-3"
                style={{ color: NAVY, fontFamily: FONT_SERIF, lineHeight: 1.5 }}
              >
                قصة نجاحك تبدأ بمحاكاة واحدة.
              </h3>
              <p className="text-base md:text-lg" style={{ color: NAVY, opacity: 0.85 }}>
                نحن لا نقدّم دورات — نمنحك <strong>خبرة عملية موثقة</strong> على أنظمة تُستخدم
                فعلياً في السوق، مع ذكاء اصطناعي يوجّهك خطوة بخطوة.
              </p>
            </div>
            <Link
              to="/auth"
              className="shrink-0 inline-flex items-center gap-2 px-6 py-3 rounded-full font-bold transition-transform hover:scale-105"
              style={{ background: NAVY, color: PINK }}
            >
              انضم الآن
              <ArrowUpLeft className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ============= JOURNEY ============= */}
      <section className="mx-auto max-w-7xl px-4 md:px-8 py-16 md:py-24">
        <div className="mb-10 md:mb-14 max-w-3xl">
          <span
            className="italic text-lg mb-2 block"
            style={{ color: PINK, fontFamily: FONT_SERIF, lineHeight: 1.5 }}
          >
            رحلتك في سبع محطات
          </span>
          <h2
            className="text-3xl md:text-5xl font-bold leading-tight"
            style={{ color: NAVY, fontFamily: FONT_SERIF, lineHeight: 1.5 }}
          >
            من أول سيرة ذاتية إلى شهادة خبرة موثّقة.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6">
          {[
            { icon: Compass, num: "01", title: "اكتشف نفسك", desc: "الذكاء الاصطناعي يحلّل سيرتك ويرشّح المسار الأنسب لك." },
            { icon: Search, num: "02", title: "تقدّم للوظائف", desc: "وظائف افتراضية بشروط ومتطلبات مطابقة لسوق العمل." },
            { icon: MessagesSquare, num: "03", title: "مقابلة ذكية", desc: "مقابلة بالصوت أو الفيديو أو الكتابة مع مقيّم AI." },
            { icon: BookOpen, num: "04", title: "خطة تدريب", desc: "منهج مخصّص يولّده الذكاء الاصطناعي حسب فجواتك." },
            { icon: FileSignature, num: "05", title: "عقد العمل", desc: "توقيع رقمي وشروط عمل واضحة وبدء التجربة المهنية." },
            { icon: Monitor, num: "06", title: "بيئة العمل", desc: "مكتب افتراضي، مهام يومية، وأنظمة ERP حقيقية." },
            { icon: BadgeCheck, num: "07", title: "شهادة موثّقة", desc: "شهادة قابلة للتحقق ببصمة رقمية وسجل خبرات." },
          ].map((s, i) => {
            const spans = [
              "md:col-span-5",
              "md:col-span-4",
              "md:col-span-3",
              "md:col-span-4",
              "md:col-span-4",
              "md:col-span-4",
              "md:col-span-12",
            ];
            const isCta = i === 6;
            return (
              <div
                key={s.num}
                className={`${spans[i]} rounded-3xl p-6 md:p-8 flex flex-col justify-between min-h-[200px] transition-transform hover:-translate-y-1`}
                style={{
                  background: isCta ? NAVY : "white",
                  color: isCta ? BEIGE : NAVY,
                  border: isCta ? "none" : `1px solid ${GRAY}`,
                }}
              >
                <div className="flex items-start justify-between">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center"
                    style={{
                      background: isCta ? PINK : `${GRAY}66`,
                      color: isCta ? NAVY : NAVY,
                    }}
                  >
                    <s.icon className="h-5 w-5" />
                  </div>
                  <span
                    className="text-xs tracking-widest opacity-60"
                    style={{ fontFamily: FONT_SERIF, lineHeight: 1.5 }}
                  >
                    {s.num}
                  </span>
                </div>
                <div className="mt-6">
                  <h3
                    className="text-xl md:text-2xl font-bold mb-2"
                    style={{ fontFamily: FONT_SERIF, lineHeight: 1.5 }}
                  >
                    {s.title}
                  </h3>
                  <p className="text-sm md:text-base opacity-80">{s.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ============= ERP SIMULATORS ============= */}
      <section
        className="py-16 md:py-24"
        style={{ background: NAVY, color: BEIGE }}
      >
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-end mb-10">
            <div className="md:col-span-7">
              <span
                className="italic text-lg mb-2 block"
                style={{ color: PINK, fontFamily: FONT_SERIF, lineHeight: 1.5 }}
              >
                محاكيات ERP حقيقية
              </span>
              <h2
                className="text-3xl md:text-5xl font-bold leading-tight"
                style={{ fontFamily: FONT_SERIF, lineHeight: 1.5 }}
              >
                لا شرائح ولا شروحات نظرية — بل شاشات هي ذاتها التي يستخدمها المحترفون.
              </h2>
            </div>
            <p className="md:col-span-5 text-base md:text-lg opacity-80">
              نغطي أشهر أنظمة ERP في السوق. ادخل بحساب افتراضي، أنشئ فاتورة، رحّل قيداً، أقفل
              الفترة المالية، واستخرج التقارير — تماماً كأنك موظف حقيقي في قسم المالية.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            {[
              { name: "SAP S/4HANA", to: "/erp-sap" },
              { name: "Oracle Fusion", to: "/erp-oracle" },
              { name: "Microsoft Dynamics 365", to: "/erp-dynamics" },
              { name: "Odoo", to: "/erp-odoo" },
              { name: "QuickBooks", to: "/erp-qb" },
              { name: "Workday", to: "/erp-workday" },
              { name: "NetSuite", to: "/erp-netsuite" },
              { name: "Sage X3", to: "/erp-sage" },
            ].map((sim) => (
              <Link
                key={sim.name}
                to={sim.to as string}
                className="rounded-2xl p-5 md:p-6 border transition-all hover:border-pink group flex flex-col justify-between min-h-[110px]"
                style={{ borderColor: "rgba(245,239,228,0.15)" }}
              >
                <Database className="h-5 w-5" style={{ color: PINK }} />
                <span className="text-sm md:text-base font-semibold mt-3 block">
                  {sim.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============= WHY BMK (BENTO) ============= */}
      <section className="mx-auto max-w-7xl px-4 md:px-8 py-16 md:py-24">
        <div className="mb-10 max-w-3xl">
          <span
            className="italic text-lg mb-2 block"
            style={{ color: PINK, fontFamily: FONT_SERIF, lineHeight: 1.5 }}
          >
            لماذا BMK؟
          </span>
          <h2
            className="text-3xl md:text-5xl font-bold leading-tight"
            style={{ color: NAVY, fontFamily: FONT_SERIF, lineHeight: 1.5 }}
          >
            الفجوة الحقيقية ليست في المعرفة — بل في التجربة.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6">
          <div
            className="md:col-span-6 rounded-3xl p-8 md:p-10"
            style={{ background: "white", border: `1px solid ${GRAY}` }}
          >
            <Sparkles className="h-8 w-8 mb-4" style={{ color: PINK }} />
            <h3
              className="text-2xl md:text-3xl font-bold mb-3"
              style={{ color: NAVY, fontFamily: FONT_SERIF, lineHeight: 1.5 }}
            >
              ذكاء اصطناعي يفهم مسارك
            </h3>
            <p style={{ color: NAVY, opacity: 0.8 }}>
              أكثر من 100 مهارة و 24 وكيل ذكاء اصطناعي متخصص يعملون معك: مدرّب، مقيّم، مدير،
              زميل. يعطونك ملاحظات فورية على كل قيد، كل تقرير، وكل قرار مالي تتخذه.
            </p>
          </div>

          <div
            className="md:col-span-6 rounded-3xl p-8 md:p-10 flex flex-col justify-between"
            style={{ background: PINK }}
          >
            <div>
              <Trophy className="h-8 w-8 mb-4" style={{ color: NAVY }} />
              <h3
                className="text-2xl md:text-3xl font-bold mb-3"
                style={{ color: NAVY, fontFamily: FONT_SERIF, lineHeight: 1.5 }}
              >
                خبرة تُقاس بالنتائج
              </h3>
              <p style={{ color: NAVY, opacity: 0.85 }}>
                لا شهادة حضور — بل ملف كفاءات كامل يوثّق كل مهمة أنجزتها، كل تقرير سلّمته،
                وكل معيار محاسبي طبّقته. شارك رابط الملف مع أي صاحب عمل.
              </p>
            </div>
          </div>

          <div
            className="md:col-span-4 rounded-3xl p-8"
            style={{ background: NAVY, color: BEIGE }}
          >
            <div className="text-5xl font-bold mb-2" style={{ fontFamily: FONT_SERIF, color: PINK }}>
              8
            </div>
            <div className="font-semibold">أنظمة ERP</div>
            <p className="text-sm opacity-70 mt-2">
              SAP، Oracle، Dynamics، Odoo، QuickBooks، Workday، NetSuite، Sage
            </p>
          </div>

          <div
            className="md:col-span-4 rounded-3xl p-8"
            style={{ background: `${GRAY}55` }}
          >
            <div className="text-5xl font-bold mb-2" style={{ fontFamily: FONT_SERIF, color: NAVY }}>
              +40
            </div>
            <div className="font-semibold" style={{ color: NAVY }}>معيار IFRS/IPSAS</div>
            <p className="text-sm mt-2" style={{ color: NAVY, opacity: 0.7 }}>
              شرح عميق مع تمارين تطبيقية على كل معيار محاسبي دولي.
            </p>
          </div>

          <div
            className="md:col-span-4 rounded-3xl p-8"
            style={{ background: "white", border: `1px solid ${GRAY}` }}
          >
            <div className="text-5xl font-bold mb-2" style={{ fontFamily: FONT_SERIF, color: NAVY }}>
              24/7
            </div>
            <div className="font-semibold" style={{ color: NAVY }}>مرشد AI متاح</div>
            <p className="text-sm mt-2" style={{ color: NAVY, opacity: 0.7 }}>
              مدير افتراضي وزملاء عمل يجيبون على أسئلتك أثناء التدريب.
            </p>
          </div>
        </div>
      </section>

      {/* ============= AUDIENCE ============= */}
      <section
        className="mx-auto max-w-7xl px-4 md:px-8 py-16 md:py-24"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6">
          <div
            className="md:col-span-4 rounded-3xl p-8 md:p-10 flex flex-col justify-between min-h-[300px]"
            style={{ background: NAVY, color: BEIGE }}
          >
            <Users className="h-8 w-8" style={{ color: PINK }} />
            <div>
              <h3
                className="text-2xl font-bold mb-2"
                style={{ fontFamily: FONT_SERIF, lineHeight: 1.5 }}
              >
                للطلاب والخريجين
              </h3>
              <p className="text-sm opacity-80">
                اسبق زملاءك بخبرة عملية موثقة قبل أول مقابلة توظيف.
              </p>
              <Link
                to="/career-paths"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold"
                style={{ color: PINK }}
              >
                استكشف المسارات
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div
            className="md:col-span-4 rounded-3xl p-8 md:p-10 flex flex-col justify-between min-h-[300px]"
            style={{ background: "white", border: `1px solid ${GRAY}`, color: NAVY }}
          >
            <Building2 className="h-8 w-8" style={{ color: PINK }} />
            <div>
              <h3
                className="text-2xl font-bold mb-2"
                style={{ fontFamily: FONT_SERIF, lineHeight: 1.5 }}
              >
                للمحاسبين المحترفين
              </h3>
              <p className="text-sm opacity-80">
                أتقن نظام ERP جديد أو معياراً محاسبياً في أسابيع، بدون مخاطر على عملك.
              </p>
              <Link
                to="/academies"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold"
                style={{ color: NAVY }}
              >
                زُر الأكاديميات
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div
            className="md:col-span-4 rounded-3xl p-8 md:p-10 flex flex-col justify-between min-h-[300px]"
            style={{ background: PINK, color: NAVY }}
          >
            <Trophy className="h-8 w-8" style={{ color: NAVY }} />
            <div>
              <h3
                className="text-2xl font-bold mb-2"
                style={{ fontFamily: FONT_SERIF, lineHeight: 1.5 }}
              >
                للشركات والجامعات
              </h3>
              <p className="text-sm opacity-85">
                برنامج تأهيل جماعي مع لوحات متابعة أداء لمنسوبيك أو طلابك.
              </p>
              <Link
                to="/for-organizations"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold"
                style={{ color: NAVY }}
              >
                تواصل معنا
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============= FINAL CTA ============= */}
      <section className="mx-auto max-w-7xl px-4 md:px-8 pb-20 md:pb-28">
        <div
          className="rounded-[2rem] md:rounded-[3rem] p-10 md:p-16 text-center relative overflow-hidden"
          style={{ background: NAVY, color: BEIGE }}
        >
          <div
            className="absolute -top-20 -right-20 w-80 h-80 rounded-full blur-[100px] opacity-30"
            style={{ background: PINK }}
            aria-hidden
          />
          <div className="relative z-10 max-w-3xl mx-auto">
            <h2
              className="text-3xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6"
              style={{ fontFamily: FONT_SERIF, lineHeight: 1.5 }}
            >
              خطوة واحدة تفصلك عن أول <span style={{ color: PINK }}>خبرة مهنية</span> حقيقية.
            </h2>
            <p className="text-base md:text-lg opacity-85 mb-10 max-w-2xl mx-auto">
              التسجيل مجاني تماماً. ابدأ الآن، أنجز أول مهمة اليوم، واستلم أول تقييم AI خلال دقائق.
            </p>
            <div className="flex flex-wrap justify-center gap-3 md:gap-4">
              <Link
                to="/auth"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full font-bold text-lg transition-transform hover:scale-105"
                style={{ background: PINK, color: NAVY }}
              >
                ابدأ رحلتك مجاناً
                <ArrowLeft className="h-5 w-5" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full font-bold text-lg border"
                style={{ borderColor: "rgba(245,239,228,0.3)", color: BEIGE }}
              >
                تحدّث مع الفريق
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
