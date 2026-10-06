import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageProvider";
import { getArticle, type Block, type LibraryArticle } from "@/data/library";

export const Route = createFileRoute("/library/$slug")({
  loader: ({ params }) => {
    const article = getArticle(params.slug);
    if (!article) throw notFound();
    return { article };
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Not found — BMK" }, { name: "robots", content: "noindex" }] };
    }
    const a = loaderData.article;
    const url = `https://careersimulation.org/library/${params.slug}`;
    const title = `${a.title.en} | BMK`;
    return {
      meta: [
        { title },
        { name: "description", content: a.description.en },
        { property: "og:title", content: title },
        { property: "og:description", content: a.description.en },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: a.title.en,
            description: a.description.en,
            inLanguage: ["ar", "en"],
            dateModified: a.updated,
            mainEntityOfPage: url,
            author: { "@type": "Organization", name: "BMK" },
            publisher: { "@type": "Organization", name: "BMK" },
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Library", item: "https://careersimulation.org/library" },
              { "@type": "ListItem", position: 2, name: a.title.en, item: url },
            ],
          }),
        },
      ],
    };
  },
  notFoundComponent: ArticleNotFound,
  component: ArticlePage,
});

function ArticleNotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center text-cream/70">
      <p>هذه الصفحة غير متاحة. / This page is not available.</p>
      <Link to="/library" className="mt-4 inline-block text-gold underline">
        المكتبة المعرفية / Knowledge Library
      </Link>
    </div>
  );
}

function BlockView({ block }: { block: Block }) {
  return (
    <section className="mt-8">
      <h2 className="font-display text-xl text-cream">{block.h}</h2>
      {"p" in block &&
        block.p.map((para, i) => (
          <p key={i} className="mt-3 text-cream/80 leading-relaxed">
            {para}
          </p>
        ))}
      {"list" in block && (
        <ul className="mt-3 space-y-2">
          {block.list.map((li, i) => (
            <li key={i} className="text-cream/80 leading-relaxed flex gap-2">
              <span className="text-gold">•</span>
              <span>{li}</span>
            </li>
          ))}
        </ul>
      )}
      {"table" in block && (
        <div className="mt-4 overflow-x-auto rounded-xl border border-border/50">
          <table className="w-full text-sm">
            <thead className="bg-navy-deep/60">
              <tr>
                {block.table.head.map((h) => (
                  <th key={h} className="px-3 py-2 text-start text-gold font-semibold whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {block.table.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j} className="px-3 py-2 text-cream/80 align-top">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function ArticlePage() {
  const { article } = Route.useLoaderData() as { article: LibraryArticle };
  const { lang } = useLang();
  const ar = lang === "ar";
  const blocks = ar ? article.blocks.ar : article.blocks.en;
  const faq = ar ? article.faq.ar : article.faq.en;

  return (
    <article className="mx-auto max-w-3xl px-4 lg:px-8 py-12" dir={ar ? "rtl" : "ltr"}>
      <nav className="text-xs text-cream/50">
        <Link to="/library" className="hover:text-gold">
          {ar ? "المكتبة المعرفية" : "Knowledge Library"}
        </Link>
        <span className="mx-2">/</span>
        <span>{ar ? article.category.ar : article.category.en}</span>
      </nav>

      <h1 className="font-display text-3xl md:text-4xl text-cream mt-3">{ar ? article.title.ar : article.title.en}</h1>
      <p className="mt-4 text-cream/75 leading-relaxed">{ar ? article.intro.ar : article.intro.en}</p>

      {blocks.map((b, i) => (
        <BlockView key={i} block={b} />
      ))}

      <section className="mt-10">
        <h2 className="font-display text-xl text-cream">{ar ? "أسئلة شائعة" : "Frequently asked questions"}</h2>
        <div className="mt-3 space-y-4">
          {faq.map((f) => (
            <div key={f.q} className="rounded-xl border border-border/50 p-4">
              <h3 className="text-cream font-semibold text-sm">{f.q}</h3>
              <p className="mt-2 text-sm text-cream/75 leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-10 rounded-2xl border border-gold/30 p-6 text-center">
        <p className="text-cream/80 text-sm">
          {ar
            ? "طبّق هذا الموضوع عمليًا داخل بيئة عمل افتراضية كاملة."
            : "Practise this topic inside a complete virtual work environment."}
        </p>
        {article.practice ? (
          <Link
            to="/practice/$slug"
            params={{ slug: article.practice }}
            className="inline-block mt-4 rounded-xl bg-gold px-5 py-2.5 text-sm font-semibold text-navy-deep"
          >
            {ar ? article.cta.ar : article.cta.en}
          </Link>
        ) : (
          <Link
            to={article.cta.to}
            className="inline-block mt-4 rounded-xl bg-gold px-5 py-2.5 text-sm font-semibold text-navy-deep"
          >
            {ar ? article.cta.ar : article.cta.en}
          </Link>
        )}
      </div>

      <section className="mt-10">
        <h2 className="font-display text-lg text-cream">{ar ? "مواضيع ذات صلة" : "Related guides"}</h2>
        <ul className="mt-3 space-y-2">
          {article.related.map((slug) => {
            const r = getArticle(slug);
            if (!r) return null;
            return (
              <li key={slug}>
                <Link to="/library/$slug" params={{ slug }} className="text-gold hover:underline text-sm">
                  {ar ? r.title.ar : r.title.en}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </article>
  );
}
