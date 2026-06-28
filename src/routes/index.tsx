import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Building2,
  GraduationCap,
  LineChart,
  Award,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Briefcase,
  Mail,
  Phone,
  MessageCircle,
} from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { Section, SectionHeading, FeatureCard, BulletList } from "@/components/site/Section";
import { VideoHero } from "@/components/VideoHero";
import heroVideo from "@/assets/hero-marketing.mp4.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BMK — من التعلم إلى الخبرة المهنية" },
      {
        name: "description",
        content:
          "منصة عربية متخصصة للمحاكاة المهنية والتدريب العملي للمحاسبين والماليين. تدرّب داخل شركات افتراضية واكتسب خبرة قابلة للقياس.",
      },
      { property: "og:title", content: "BMK — المنصة العربية الأولى للمحاكاة المهنية" },
      {
        property: "og:description",
        content: "من التعلم إلى الخبرة المهنية — شركات افتراضية، أنظمة محاسبية، IFRS و IPSAS.",
      },
      { property: "og:url", content: "/" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: HomePage,
});

function HomePage() {
  const { t, dir } = useLang();
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;

  return (
    <>
      {/* Hero */}
      <section className="hero-gradient relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 lg:px-8 py-24 md:py-32 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/5 px-3 py-1 text-xs font-medium text-gold tracking-wider uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              {t.home.heroEyebrow}
            </p>
            <h1 className="mt-6 font-display text-4xl md:text-6xl font-bold text-cream leading-[1.15]">
              {t.home.heroTitle}
            </h1>
            <p className="mt-6 text-lg text-cream/75 leading-relaxed max-w-2xl">
              {t.home.heroSubtitle}
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                to="/career-paths"
                className="inline-flex items-center gap-2 rounded-md bg-gold px-6 py-3 font-semibold text-navy-deep hover:bg-gold-soft transition-colors"
              >
                {t.home.ctaPrimary}
                <Arrow className="h-4 w-4" />
              </Link>
              <Link
                to="/simulation"
                className="inline-flex items-center gap-2 rounded-md border border-gold/50 px-6 py-3 font-semibold text-cream hover:bg-gold/10 transition-colors"
              >
                {t.home.ctaSecondary}
              </Link>
            </div>
            <p className="mt-8 text-sm italic text-gold/80 font-display">
              {t.site.taglineEn} · {t.site.tagline}
            </p>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <VideoHero
              src={heroVideo.url}
              aspect="aspect-video"
              overlay={
                <div className="absolute bottom-4 start-4 text-xs uppercase tracking-wider text-gold/90 font-display">
                  BMK · Career Simulation
                </div>
              }
            />
            <div className="card-elevated p-4 grid grid-cols-2 gap-3">
              {t.home.stats.map((s) => (
                <div
                  key={s.label}
                  className="rounded-lg border border-border/60 bg-navy-deep/40 p-4 text-center"
                >
                  <div className="font-display text-xl md:text-2xl font-bold text-gold">
                    {s.value}
                  </div>
                  <div className="mt-1 text-xs text-cream/70 leading-snug">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Problem & Solution */}
      <Section>
        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <SectionHeading title={t.home.problemTitle} subtitle={t.home.problemSubtitle} />
            <BulletList items={t.home.problems} />
          </div>
          <div className="card-elevated p-8">
            <span className="inline-block rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold text-gold tracking-wider uppercase">
              {t.home.solutionTitle}
            </span>
            <h3 className="mt-4 font-display text-2xl text-cream leading-snug">
              {t.home.solutionTitle}
            </h3>
            <p className="mt-3 text-cream/75 leading-relaxed">{t.home.solutionText}</p>
            <div className="gold-divider my-6" />
            <Link
              to="/simulation"
              className="inline-flex items-center gap-2 text-gold hover:gap-3 transition-all font-semibold"
            >
              {t.home.ctaSecondary} <Arrow className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </Section>

      {/* Pillars */}
      <Section>
        <SectionHeading title={t.home.statsTitle} align="center" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {t.home.pillars.map((p, i) => {
            const icons = [
              <Building2 key="b" className="h-5 w-5" />,
              <Briefcase key="br" className="h-5 w-5" />,
              <GraduationCap key="g" className="h-5 w-5" />,
              <LineChart key="l" className="h-5 w-5" />,
            ];
            return (
              <FeatureCard key={p.title} title={p.title} icon={icons[i]}>
                {p.text}
              </FeatureCard>
            );
          })}
        </div>
      </Section>

      {/* Audience */}
      <Section>
        <SectionHeading title={t.home.audienceTitle} align="center" />
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card-elevated p-8">
            <h3 className="font-display text-xl font-semibold text-gold">
              {t.home.individuals}
            </h3>
            <div className="gold-divider my-4 max-w-[3rem]" />
            <BulletList items={t.home.individualsList} />
          </div>
          <div className="card-elevated p-8">
            <h3 className="font-display text-xl font-semibold text-gold">
              {t.home.organizations}
            </h3>
            <div className="gold-divider my-4 max-w-[3rem]" />
            <BulletList items={t.home.organizationsList} />
          </div>
        </div>
      </Section>

      {/* Contact */}
      <Section>
        <div className="card-elevated p-8 md:p-12 text-center">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-cream">
            {t.home.contactTitle}
          </h2>
          <p className="mt-3 text-cream/70 max-w-xl mx-auto leading-relaxed">
            {t.home.contactSubtitle}
          </p>
          <div className="mt-8 grid sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
            <a
              href={`mailto:${t.home.contactEmail}`}
              className="flex items-center gap-3 rounded-lg border border-border/60 bg-navy-deep/40 px-5 py-4 text-cream hover:border-gold/60 hover:bg-gold/5 transition-colors"
            >
              <Mail className="h-5 w-5 text-gold shrink-0" />
              <div className="text-start">
                <div className="text-xs text-cream/60">{t.home.contactEmailLabel}</div>
                <div className="text-sm font-medium">{t.home.contactEmail}</div>
              </div>
            </a>
            <a
              href={`https://wa.me/${t.home.contactPhone.replace(/\+/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-lg border border-border/60 bg-navy-deep/40 px-5 py-4 text-cream hover:border-gold/60 hover:bg-gold/5 transition-colors"
            >
              <Phone className="h-5 w-5 text-gold shrink-0" />
              <div className="text-start">
                <div className="text-xs text-cream/60">{t.home.contactPhoneLabel}</div>
                <div className="text-sm font-medium">{t.home.contactPhone}</div>
              </div>
            </a>
          </div>
          <a
            href={`https://wa.me/${t.home.contactPhone.replace(/\+/g, "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-md border border-green-600/60 px-5 py-2.5 text-sm font-semibold text-green-400 hover:bg-green-600/10 transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            {t.home.contactWhatsapp}
          </a>
        </div>
      </Section>

      {/* Final CTA */}
      <Section>
        <div className="card-elevated p-10 md:p-14 text-center relative overflow-hidden">
          <Award className="absolute -top-4 -right-4 h-32 w-32 text-gold/10" />
          <h2 className="font-display text-3xl md:text-4xl font-bold text-cream max-w-3xl mx-auto leading-tight">
            {t.home.finalCtaTitle}
          </h2>
          <p className="mt-4 text-cream/75 max-w-2xl mx-auto leading-relaxed">
            {t.home.finalCtaText}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/career-paths"
              className="inline-flex items-center gap-2 rounded-md bg-gold px-6 py-3 font-semibold text-navy-deep hover:bg-gold-soft"
            >
              {t.home.ctaPrimary}
              <Arrow className="h-4 w-4" />
            </Link>
            <Link
              to="/for-organizations"
              className="inline-flex items-center gap-2 rounded-md border border-gold/50 px-6 py-3 font-semibold text-cream hover:bg-gold/10"
            >
              {t.organizations.cta}
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
}
