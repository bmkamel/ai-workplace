import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Briefcase } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { PageHeader, Section } from "@/components/site/Section";

export const Route = createFileRoute("/career-paths")({
  head: () => ({
    meta: [
      { title: "المسارات المهنية — ACCOUNTECH" },
      {
        name: "description",
        content:
          "أكثر من 18 مساراً مهنياً في المحاسبة والمالية: من محاسب مبتدئ إلى مدير مالي تنفيذي CFO.",
      },
      { property: "og:title", content: "المسارات المهنية في ACCOUNTECH" },
      {
        property: "og:description",
        content: "اختر مسارك المهني وامضِ خطوة بخطوة حتى الاحتراف.",
      },
      { property: "og:url", content: "/career-paths" },
    ],
    links: [{ rel: "canonical", href: "/career-paths" }],
  }),
  component: PathsPage,
});

function PathsPage() {
  const { t } = useLang();
  const [tab, setTab] = useState<"acc" | "fin">("acc");
  const list = tab === "acc" ? t.paths.accounting : t.paths.financial;

  return (
    <>
      <PageHeader title={t.paths.title} subtitle={t.paths.subtitle} />
      <Section>
        <div className="inline-flex rounded-md border border-border/60 bg-navy-deep/40 p-1 mb-8">
          <button
            onClick={() => setTab("acc")}
            className={`px-5 py-2 rounded text-sm font-medium transition-colors ${
              tab === "acc" ? "bg-gold text-navy-deep" : "text-cream/70 hover:text-cream"
            }`}
          >
            {t.paths.accountingTitle}
          </button>
          <button
            onClick={() => setTab("fin")}
            className={`px-5 py-2 rounded text-sm font-medium transition-colors ${
              tab === "fin" ? "bg-gold text-navy-deep" : "text-cream/70 hover:text-cream"
            }`}
          >
            {t.paths.financialTitle}
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {list.map((p) => (
            <div
              key={p.name}
              className="card-elevated p-5 flex items-start gap-4 hover:border-gold/60 transition-colors"
            >
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-gold/15 text-gold">
                <Briefcase className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-display font-semibold text-cream">{p.name}</h3>
                <span className="mt-1 inline-block rounded-full bg-gold/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold">
                  {p.level}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
