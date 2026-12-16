import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, Wallet } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { PageHeader, Section, BulletList } from "@/components/site/Section";

export const Route = createFileRoute("/for-organizations")({
  head: () => ({
    meta: [
      { title: "للمؤسسات — BMK" },
      {
        name: "description",
        content:
          "حلول للشركات والجامعات والمعاهد والجهات الحكومية لتأهيل الكوادر المحاسبية والمالية.",
      },
      { property: "og:title", content: "BMK للمؤسسات" },
      {
        property: "og:description",
        content: "برامج تجريبية مؤسسية وبرامج تدريب مخصصة — المنصة مجانية خلال الإطلاق.",
      },
      { property: "og:url", content: "/for-organizations" },
    ],
    links: [{ rel: "canonical", href: "https://careersimulation.org/for-organizations" }],
  }),
  component: OrgsPage,
});

function OrgsPage() {
  const { t } = useLang();
  return (
    <>
      <PageHeader title={t.organizations.title} subtitle={t.organizations.subtitle} />
      <Section>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card-elevated p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="grid h-11 w-11 place-items-center rounded-md bg-gold/15 text-gold">
                <Building2 className="h-5 w-5" />
              </div>
              <h3 className="font-display text-xl font-semibold text-cream">
                {t.organizations.audienceTitle}
              </h3>
            </div>
            <BulletList items={t.organizations.audience} />
          </div>
          <div className="card-elevated p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="grid h-11 w-11 place-items-center rounded-md bg-gold/15 text-gold">
                <Wallet className="h-5 w-5" />
              </div>
              <h3 className="font-display text-xl font-semibold text-cream">
                {t.organizations.revenueTitle}
              </h3>
            </div>
            <BulletList items={t.organizations.revenue} />
          </div>
        </div>

        <div className="mt-10 text-center">
          <Link
            to="/contact"
            className="inline-flex items-center rounded-md bg-gold px-6 py-3 font-semibold text-navy-deep hover:bg-gold-soft transition-colors"
          >
            {t.organizations.cta}
          </Link>
        </div>
      </Section>
    </>
  );
}
