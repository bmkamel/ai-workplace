import { createFileRoute } from "@tanstack/react-router";
import {
  Calculator,
  Database,
  BarChart3,
  Receipt,
  ShieldCheck,
  MessagesSquare,
  Building2,
} from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { PageHeader, Section, SectionHeading, BulletList } from "@/components/site/Section";

export const Route = createFileRoute("/simulation")({
  head: () => ({
    meta: [
      { title: "بيئات المحاكاة العملية — BMK" },
      {
        name: "description",
        content:
          "تدرّب داخل شركات افتراضية وأنظمة محاسبية، Excel و Power BI، الضرائب، التدقيق، ومقابلات بالذكاء الاصطناعي.",
      },
      { property: "og:title", content: "بيئات المحاكاة في BMK" },
      {
        property: "og:description",
        content: "محاكاة واقعية لجميع العمليات المحاسبية والمالية.",
      },
      { property: "og:url", content: "/simulation" },
    ],
    links: [{ rel: "canonical", href: "https://careersimulation.org/simulation" }],
  }),
  component: SimulationPage,
});

function SimulationPage() {
  const { t } = useLang();
  const icons = [
    <Calculator key="c" className="h-5 w-5" />,
    <Database key="d" className="h-5 w-5" />,
    <BarChart3 key="b" className="h-5 w-5" />,
    <Receipt key="r" className="h-5 w-5" />,
    <ShieldCheck key="s" className="h-5 w-5" />,
    <MessagesSquare key="m" className="h-5 w-5" />,
  ];

  return (
    <>
      <PageHeader title={t.simulation.title} subtitle={t.simulation.subtitle} />

      <Section>
        <SectionHeading title={t.simulation.sectorsTitle} />
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
          {t.simulation.sectors.map((s) => (
            <div
              key={s}
              className="card-elevated p-5 flex items-center gap-3 hover:border-gold/60 transition-colors"
            >
              <Building2 className="h-5 w-5 text-gold shrink-0" />
              <span className="text-cream font-medium">{s}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading title={t.simulation.title} />
        <div className="grid md:grid-cols-2 gap-6">
          {t.simulation.labs.map((lab, i) => (
            <div key={lab.title} className="card-elevated p-7">
              <div className="flex items-center gap-3 mb-4">
                <div className="grid h-11 w-11 place-items-center rounded-md bg-gold/15 text-gold">
                  {icons[i]}
                </div>
                <h3 className="font-display text-xl font-semibold text-cream">
                  {lab.title}
                </h3>
              </div>
              <BulletList items={lab.items} />
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
