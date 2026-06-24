import { createFileRoute } from "@tanstack/react-router";
import { Target, Compass, Sparkles } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { PageHeader, Section, FeatureCard } from "@/components/site/Section";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "عن ACCOUNTECH — الرؤية والرسالة" },
      {
        name: "description",
        content:
          "تعرّف على رؤية ورسالة منصة ACCOUNTECH وقيمتها المضافة في تأهيل المحاسبين والماليين للسوق.",
      },
      { property: "og:title", content: "عن ACCOUNTECH" },
      { property: "og:description", content: "الرؤية، الرسالة، والقيمة المضافة." },
      { property: "og:url", content: "/about" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { t } = useLang();
  return (
    <>
      <PageHeader title={t.about.title} subtitle={t.about.intro} />
      <Section>
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <FeatureCard title={t.about.vision} icon={<Compass className="h-5 w-5" />}>
            {t.about.visionText}
          </FeatureCard>
          <FeatureCard title={t.about.mission} icon={<Target className="h-5 w-5" />}>
            {t.about.missionText}
          </FeatureCard>
        </div>
        <FeatureCard title={t.about.valueTitle} icon={<Sparkles className="h-5 w-5" />}>
          {t.about.valueText}
        </FeatureCard>
      </Section>
    </>
  );
}
