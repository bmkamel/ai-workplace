import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Briefcase, ArrowRight } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { PageHeader, Section } from "@/components/site/Section";
import { careerPaths, careerLevelLabel } from "@/data/career-paths";

export const Route = createFileRoute("/career-paths/")({
  head: () => ({
    meta: [
      { title: "مسارات مهنية في المحاسبة والمالية: من محاسب إلى CFO | BMK" },
      {
        name: "description",
        content:
          "اختر من أكثر من 18 مسارًا مهنيًا في المحاسبة والمالية والتدقيق والضرائب، وتدرّج بمهام عملية من محاسب مبتدئ حتى مدير مالي CFO.",
      },
      { property: "og:title", content: "مسارات مهنية في المحاسبة والمالية: من محاسب إلى CFO | BMK" },
      {
        property: "og:description",
        content: "اختر مسارك المهني وامضِ خطوة بخطوة حتى الاحتراف.",
      },
      { property: "og:url", content: "https://careersimulation.org/career-paths" },
    ],
    links: [{ rel: "canonical", href: "https://careersimulation.org/career-paths" }],
  }),
  component: PathsPage,
});

function PathsPage() {
  const { t, lang } = useLang();
  const isAr = lang === "ar";
  const [tab, setTab] = useState<"accounting" | "financial">("accounting");
  const list = careerPaths.filter((p) => p.category === tab);

  return (
    <>
      <PageHeader title={t.paths.title} subtitle={t.paths.subtitle} />
      <Section>
        <div className="inline-flex rounded-md border border-border/60 bg-navy-deep/40 p-1 mb-8">
          <button
            onClick={() => setTab("accounting")}
            className={`px-5 py-2 rounded text-sm font-medium transition-colors ${
              tab === "accounting" ? "bg-gold text-navy-deep" : "text-cream/70 hover:text-cream"
            }`}
          >
            {t.paths.accountingTitle}
          </button>
          <button
            onClick={() => setTab("financial")}
            className={`px-5 py-2 rounded text-sm font-medium transition-colors ${
              tab === "financial" ? "bg-gold text-navy-deep" : "text-cream/70 hover:text-cream"
            }`}
          >
            {t.paths.financialTitle}
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {list.map((p) => (
            <Link
              key={p.slug}
              to="/career-paths/$slug"
              params={{ slug: p.slug }}
              className="card-elevated p-5 flex flex-col gap-3 hover:border-gold/60 hover:translate-y-[-2px] transition-all group"
            >
              <div className="flex items-start gap-4">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-gold/15 text-gold">
                  <Briefcase className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-display font-semibold text-cream group-hover:text-gold transition-colors">
                    {isAr ? p.name.ar : p.name.en}
                  </h3>
                  <span className="mt-1 inline-block rounded-full bg-gold/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold">
                    {careerLevelLabel(p.level, isAr)}
                  </span>
                </div>
              </div>
              <p className="text-sm text-cream/70 leading-relaxed line-clamp-3">
                {isAr ? p.summary.ar : p.summary.en}
              </p>
              <div className="flex items-center justify-between mt-auto pt-2 border-t border-border/30">
                <span className="text-xs text-cream/60">
                  {isAr ? p.duration.ar : p.duration.en}
                </span>
                <ArrowRight className={`h-4 w-4 text-gold ${isAr ? "rotate-180" : ""}`} />
              </div>
            </Link>
          ))}
        </div>
      </Section>
    </>
  );
}
