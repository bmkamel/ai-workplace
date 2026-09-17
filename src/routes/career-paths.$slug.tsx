import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Briefcase, Clock, Target, GraduationCap, Wrench, CheckCircle2 } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { PageHeader, Section, BulletList } from "@/components/site/Section";
import { getPathBySlug, careerPaths } from "@/data/career-paths";

export const Route = createFileRoute("/career-paths/$slug")({
  loader: ({ params }) => {
    const path = getPathBySlug(params.slug);
    if (!path) throw notFound();
    return { path };
  },
  head: ({ loaderData, params }) => {
    const p = loaderData?.path;
    const title = p ? `${p.name.ar} — BMK` : "BMK";
    const desc = p?.summary.ar ?? "";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "article" },
        { property: "og:url", content: `https://careersimulation.org/career-paths/${params.slug}` },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [
        { rel: "canonical", href: `https://careersimulation.org/career-paths/${params.slug}` },
      ],
    };
  },
  notFoundComponent: () => (
    <Section>
      <h1 className="font-display text-3xl text-cream">Path not found</h1>
      <Link to="/career-paths" className="text-gold hover:underline mt-4 inline-block">
        ← Back to career paths
      </Link>
    </Section>
  ),
  errorComponent: ({ error }) => (
    <Section>
      <p className="text-cream/80">{(error as Error).message}</p>
    </Section>
  ),
  component: PathDetailPage,
});

function PathDetailPage() {
  const { path } = Route.useLoaderData();
  const { lang } = useLang();
  const isAr = lang === "ar";

  const L = {
    back: isAr ? "العودة إلى المسارات" : "Back to career paths",
    level: isAr ? "المستوى" : "Level",
    duration: isAr ? "المدة" : "Duration",
    responsibilities: isAr ? "المسؤوليات اليومية" : "Day-to-day responsibilities",
    skills: isAr ? "المهارات المكتسبة" : "Skills you will gain",
    curriculum: isAr ? "محتوى المسار" : "Curriculum",
    tools: isAr ? "الأدوات والأنظمة" : "Tools & systems",
    outcomes: isAr ? "المخرجات المهنية" : "Career outcomes",
    enroll: isAr ? "ابدأ هذا المسار" : "Start this path",
    related: isAr ? "مسارات ذات صلة" : "Related paths",
  };

  const related = careerPaths
    .filter((p) => p.category === path.category && p.slug !== path.slug)
    .slice(0, 4);

  return (
    <>
      <PageHeader
        eyebrow={path.level}
        title={isAr ? path.name.ar : path.name.en}
        subtitle={isAr ? path.summary.ar : path.summary.en}
      />
      <Section>
        <Link
          to="/career-paths"
          className="inline-flex items-center gap-2 text-sm text-gold hover:underline mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          {L.back}
        </Link>

        <div className="grid md:grid-cols-3 gap-4 mb-10">
          <Meta icon={<Briefcase className="h-5 w-5" />} label={L.level} value={path.level} />
          <Meta
            icon={<Clock className="h-5 w-5" />}
            label={L.duration}
            value={isAr ? path.duration.ar : path.duration.en}
          />
          <Meta
            icon={<Wrench className="h-5 w-5" />}
            label={L.tools}
            value={path.tools.join(" · ")}
          />
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Block icon={<Target className="h-5 w-5" />} title={L.responsibilities}>
            <BulletList items={isAr ? path.responsibilities.ar : path.responsibilities.en} />
          </Block>
          <Block icon={<GraduationCap className="h-5 w-5" />} title={L.skills}>
            <BulletList items={isAr ? path.skills.ar : path.skills.en} />
          </Block>
          <Block icon={<GraduationCap className="h-5 w-5" />} title={L.curriculum}>
            <BulletList items={isAr ? path.curriculum.ar : path.curriculum.en} />
          </Block>
          <Block icon={<CheckCircle2 className="h-5 w-5" />} title={L.outcomes}>
            <BulletList items={isAr ? path.outcomes.ar : path.outcomes.en} />
          </Block>
        </div>

        <div className="mt-12 card-elevated p-8 text-center">
          <Link
            to="/auth"
            className="inline-block bg-gold text-navy-deep px-8 py-3 rounded-md font-semibold hover:bg-gold/90 transition-colors"
          >
            {L.enroll}
          </Link>
        </div>

        {related.length > 0 && (
          <div className="mt-16">
            <h2 className="font-display text-2xl font-bold text-cream mb-6">{L.related}</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  to="/career-paths/$slug"
                  params={{ slug: r.slug }}
                  className="card-elevated p-4 hover:border-gold/60 transition-colors"
                >
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-gold">
                    {r.level}
                  </span>
                  <h3 className="mt-1 font-display font-semibold text-cream">
                    {isAr ? r.name.ar : r.name.en}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        )}
      </Section>
    </>
  );
}

function Meta({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="card-elevated p-4 flex items-center gap-3">
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-gold/15 text-gold">
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-xs uppercase tracking-wider text-cream/60">{label}</div>
        <div className="text-sm font-semibold text-cream truncate">{value}</div>
      </div>
    </div>
  );
}

function Block({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="card-elevated p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="grid h-9 w-9 place-items-center rounded-md bg-gold/15 text-gold">
          {icon}
        </div>
        <h3 className="font-display text-lg font-bold text-cream">{title}</h3>
      </div>
      <div className="gold-divider mb-4" />
      {children}
    </div>
  );
}
