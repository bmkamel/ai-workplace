import { createFileRoute, Link } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageProvider";
import { LIBRARY } from "@/data/library";

const TITLE_EN = "Accounting Knowledge Library — IFRS, IPSAS & ERP Guides | BMK";
const DESC_EN =
  "Practical bilingual guides for accountants: IFRS 16 and IFRS 15 worked examples, IPSAS government accounting, SAP FICO basics, chart of accounts templates and interview questions.";

export const Route = createFileRoute("/library/")({
  head: () => ({
    meta: [
      { title: TITLE_EN },
      { name: "description", content: DESC_EN },
      { property: "og:title", content: TITLE_EN },
      { property: "og:description", content: DESC_EN },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://careersimulation.org/library" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://careersimulation.org/library" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: TITLE_EN,
          description: DESC_EN,
          url: "https://careersimulation.org/library",
          hasPart: LIBRARY.map((a) => ({
            "@type": "Article",
            headline: a.title.en,
            url: `https://careersimulation.org/library/${a.slug}`,
          })),
        }),
      },
    ],
  }),
  component: LibraryIndex,
});

function LibraryIndex() {
  const { lang } = useLang();
  const ar = lang === "ar";

  return (
    <div className="mx-auto max-w-5xl px-4 lg:px-8 py-12" dir={ar ? "rtl" : "ltr"}>
      <p className="text-xs uppercase tracking-widest text-gold">{ar ? "المكتبة المعرفية" : "Knowledge Library"}</p>
      <h1 className="font-display text-3xl md:text-4xl text-cream mt-2">
        {ar ? "أدلة عملية في المحاسبة والمعايير وأنظمة ERP" : "Practical guides on accounting, standards and ERP systems"}
      </h1>
      <p className="mt-4 text-cream/70 leading-relaxed max-w-3xl">
        {ar
          ? "شروحات مبنية على قيود وأمثلة حقيقية من مادة التدريب داخل المنصة — IFRS و IPSAS و SAP ودليل الحسابات وأسئلة المقابلات. متاحة بالعربية والإنجليزية."
          : "Explanations built on real entries and examples from the platform's own training material — IFRS, IPSAS, SAP, charts of accounts and interview preparation. Available in Arabic and English."}
      </p>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {LIBRARY.map((a) => (
          <Link
            key={a.slug}
            to="/library/$slug"
            params={{ slug: a.slug }}
            className="rounded-2xl border border-border/50 p-5 hover:border-gold/60 transition-colors block"
          >
            <span className="text-[11px] uppercase tracking-wider text-gold">{ar ? a.category.ar : a.category.en}</span>
            <h2 className="font-display text-lg text-cream mt-2">{ar ? a.title.ar : a.title.en}</h2>
            <p className="mt-2 text-sm text-cream/70 leading-relaxed">{ar ? a.description.ar : a.description.en}</p>
          </Link>
        ))}
      </div>

      <div className="mt-12 rounded-2xl border border-gold/30 p-6 text-center">
        <h2 className="font-display text-xl text-cream">
          {ar ? "من القراءة إلى الخبرة العملية" : "From reading to real experience"}
        </h2>
        <p className="mt-2 text-sm text-cream/70">
          {ar
            ? "طبّق ما قرأته داخل شركة افتراضية كاملة: قيود، دورات عمل، وتقارير مالية."
            : "Apply what you read inside a full virtual company: journal entries, work cycles and financial reports."}
        </p>
        <Link
          to="/assessment"
          className="inline-block mt-4 rounded-xl bg-gold px-5 py-2.5 text-sm font-semibold text-navy-deep"
        >
          {ar ? "ابدأ التقييم المجاني" : "Start the free assessment"}
        </Link>
      </div>
    </div>
  );
}
