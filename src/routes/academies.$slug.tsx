import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, BookOpen, Clock, ListChecks, Award, FileSpreadsheet, ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import { useLang } from "@/i18n/LanguageProvider";
import { PageHeader, Section, BulletList } from "@/components/site/Section";
import { getAcademyBySlug, type StandardItem } from "@/data/academies";
import { supabase } from "@/integrations/supabase/client";
import { TemplateCard } from "@/components/coa/TemplateCard";
import type { IndustryAccount, IndustryTemplate } from "@/lib/coa-templates";
import { PracticeLab } from "@/components/academy/PracticeLab";
import { TTSReader } from "@/components/tts/TTSReader";
import { StandardVideos } from "@/components/academy/StandardVideos";


export const Route = createFileRoute("/academies/$slug")({
  loader: ({ params }) => {
    const academy = getAcademyBySlug(params.slug);
    if (!academy) throw notFound();
    return { academy };
  },
  head: ({ loaderData }) => {
    const a = loaderData?.academy;
    const title = a ? `${a.name.ar} — BMK` : "BMK";
    const desc = a?.tagline.ar ?? "";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
      ],
    };
  },
  notFoundComponent: () => (
    <Section>
      <h1 className="font-display text-3xl text-cream">الأكاديمية غير موجودة / Academy not found</h1>
      <Link to="/academies" className="text-gold hover:underline mt-4 inline-block">
        ← Back to academies
      </Link>
    </Section>
  ),
  errorComponent: ({ error }) => (
    <Section>
      <p className="text-cream/80">{(error as Error).message}</p>
    </Section>
  ),
  component: AcademyDetailPage,
});

function AcademyDetailPage() {
  const { academy } = Route.useLoaderData();
  const { lang } = useLang();
  const isAr = lang === "ar";

  const L = {
    back: isAr ? "العودة إلى الأكاديميات" : "Back to academies",
    duration: isAr ? "المدة" : "Duration",
    overview: isAr ? "نظرة عامة" : "Overview",
    modules: isAr ? "وحدات البرنامج" : "Program modules",
    standards: isAr ? "المعايير المغطاة" : "Standards covered",
    deliverables: isAr ? "ما الذي ستحصل عليه" : "What you'll receive",
    enroll: isAr ? "سجّل في الأكاديمية" : "Enrol in academy",
  };

  return (
    <>
      <PageHeader
        eyebrow={isAr ? academy.tagline.ar : academy.tagline.en}
        title={isAr ? academy.name.ar : academy.name.en}
      />
      <Section>
        <Link
          to="/academies"
          className="inline-flex items-center gap-2 text-sm text-gold hover:underline mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          {L.back}
        </Link>

        <div className="grid md:grid-cols-3 gap-4 mb-10">
          <div className="card-elevated p-4 flex items-center gap-3 md:col-span-1">
            <Clock className="h-5 w-5 text-gold" />
            <div>
              <div className="text-xs uppercase tracking-wider text-cream/60">{L.duration}</div>
              <div className="font-semibold text-cream">
                {isAr ? academy.duration.ar : academy.duration.en}
              </div>
            </div>
          </div>
          <div className="card-elevated p-4 md:col-span-2">
            <p className="text-cream/80 leading-relaxed text-sm">
              {isAr ? academy.overview.ar : academy.overview.en}
            </p>
          </div>
        </div>

        <SectionTitle icon={<BookOpen className="h-5 w-5" />} title={L.modules} />
        <div className="grid md:grid-cols-2 gap-5 mb-14">
          {academy.modules.map((m: typeof academy.modules[number], i: number) => (
            <div key={i} className="card-elevated p-6">
              <div className="flex items-center gap-3 mb-3">
                <span className="grid h-8 w-8 place-items-center rounded-md bg-gold text-navy-deep font-bold text-sm">
                  {i + 1}
                </span>
                <h3 className="font-display text-lg font-semibold text-cream">
                  {isAr ? m.title.ar : m.title.en}
                </h3>
              </div>
              <BulletList items={isAr ? m.topics.ar : m.topics.en} />
            </div>
          ))}
        </div>

        <SectionTitle icon={<ListChecks className="h-5 w-5" />} title={L.standards} />
        <p className="text-sm text-cream/70 -mt-3 mb-5">
          {isAr
            ? `${academy.standards.length} مدخلاً تعليمياً — اضغط على أي معيار لقراءة شرحه التطبيقي (يختلف العمق بحسب المعيار: النطاق، الإثبات، القياس، الإفصاح، أمثلة، أخطاء شائعة حيثما توفرت). المعايير المستبدَلة موسومة وتُعرض للمرجع.`
            : `${academy.standards.length} learning entries — click any standard for its applied explanation (depth varies by standard: scope, recognition, measurement, disclosure, examples and pitfalls where available). Superseded standards are labelled and shown for reference.`}
        </p>
        <div className="grid gap-3 mb-14">
          {academy.standards.map((s: StandardItem) => (
            <StandardAccordion key={s.code} item={s} isAr={isAr} academySlug={academy.slug} />
          ))}
        </div>

        <PracticeLab standards={academy.standards} isAr={isAr} />



        <SectionTitle icon={<Award className="h-5 w-5" />} title={L.deliverables} />
        <div className="card-elevated p-6 mb-10">
          <BulletList items={isAr ? academy.deliverables.ar : academy.deliverables.en} />
        </div>

        <IndustryTemplatesSection slug={academy.slug} isAr={isAr} />

        <div className="mt-12 card-elevated p-8 text-center">
          <Link
            to="/academy/$slug"
            params={{ slug: academy.slug }}
            className="inline-block bg-gold text-navy-deep px-8 py-3 rounded-md font-semibold hover:bg-gold/90 transition-colors"
          >
            {L.enroll}
          </Link>
          <p className="mt-3 text-xs text-cream/60">
            {isAr ? "سجّل الدخول لفتح المنهج التفاعلي والاختبارات" : "Sign in to unlock the interactive curriculum & quizzes"}
          </p>
        </div>

      </Section>
    </>
  );
}

function SectionTitle({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-3 mb-6">
      <div className="grid h-10 w-10 place-items-center rounded-md bg-gold/15 text-gold">
        {icon}
      </div>
      <h2 className="font-display text-2xl font-bold text-cream">{title}</h2>
    </div>
  );
}

function IndustryTemplatesSection({ slug, isAr }: { slug: string; isAr: boolean }) {
  const [templates, setTemplates] = useState<IndustryTemplate[]>([]);
  const [accountsByIndustry, setAccountsByIndustry] = useState<Record<string, IndustryAccount[]>>({});

  useEffect(() => {
    (async () => {
      const linkRes = await supabase
        .from("training_industry_links")
        .select("industry_code")
        .eq("academy_slug", slug)
        .order("priority");
      const industries = (linkRes.data ?? []).map((l) => l.industry_code as string);
      if (industries.length === 0) return;
      const [tplRes, accRes] = await Promise.all([
        supabase
          .from("industry_je_templates")
          .select("*")
          .in("industry_code", industries)
          .order("industry_code")
          .order("template_code"),
        supabase
          .from("industry_coa_templates")
          .select("industry_code,account_code,account_name_en,account_name_ar,account_type")
          .in("industry_code", industries),
      ]);
      setTemplates((tplRes.data ?? []) as unknown as IndustryTemplate[]);
      const grouped: Record<string, IndustryAccount[]> = {};
      (accRes.data ?? []).forEach((a) => {
        const k = a.industry_code as string;
        (grouped[k] ||= []).push({
          account_code: a.account_code as string,
          account_name_en: a.account_name_en as string,
          account_name_ar: a.account_name_ar as string,
          account_type: a.account_type as string,
        });
      });
      setAccountsByIndustry(grouped);
    })();
  }, [slug]);

  if (templates.length === 0) return null;

  return (
    <>
      <SectionTitle icon={<FileSpreadsheet className="h-5 w-5" />} title={isAr ? "قوالب قيود تطبيقية حسب القطاع" : "Industry-specific journal templates"} />
      <p className="text-sm text-cream/70 -mt-3 mb-5">
        {isAr
          ? "قوالب جاهزة مرتبطة بشجرة الحسابات الخاصة بكل قطاع، مع تحقق فوري وفق المعايير."
          : "Ready-to-post entries tied to each industry's CoA, validated live against the standards."}
      </p>
      <div className="grid md:grid-cols-2 gap-4 mb-12">
        {templates.map((t) => (
          <TemplateCard key={t.id} tpl={t} accounts={accountsByIndustry[t.industry_code] ?? []} />
        ))}
      </div>
    </>
  );
}

function StandardAccordion({ item, isAr, academySlug }: { item: StandardItem; isAr: boolean; academySlug: string }) {
  const [open, setOpen] = useState(false);
  const sections: { label: string; body?: string; bullets?: string[] }[] = [
    { label: isAr ? "النطاق" : "Scope", body: isAr ? item.scope?.ar : item.scope?.en },
    { label: isAr ? "الإثبات" : "Recognition", body: isAr ? item.recognition?.ar : item.recognition?.en },
    { label: isAr ? "القياس" : "Measurement", body: isAr ? item.measurement?.ar : item.measurement?.en },
    { label: isAr ? "الإفصاح" : "Disclosure", body: isAr ? item.disclosure?.ar : item.disclosure?.en },
    { label: isAr ? "مثال عملي" : "Worked example", body: isAr ? item.example?.ar : item.example?.en },
    { label: isAr ? "أخطاء شائعة" : "Common pitfalls", bullets: isAr ? item.pitfalls?.ar : item.pitfalls?.en },
  ].filter((s) => s.body || (s.bullets && s.bullets.length));

  const hasDeep = sections.length > 0;

  return (
    <div className="card-elevated overflow-hidden">
      <button
        type="button"
        onClick={() => hasDeep && setOpen((o) => !o)}
        className={`w-full text-start p-5 flex items-start gap-3 ${hasDeep ? "hover:bg-cream/[0.02] cursor-pointer" : "cursor-default"}`}
        aria-expanded={open}
      >
        <span className="inline-block rounded bg-gold/15 px-2 py-1 text-xs font-bold tracking-wider text-gold whitespace-nowrap">
          {item.code}
        </span>
        <div className="flex-1 min-w-0">
          <h4 className="font-display font-semibold text-cream">
            {isAr ? item.title.ar : item.title.en}
          </h4>
          <p className="mt-1 text-sm text-cream/70 leading-relaxed">
            {isAr ? item.summary.ar : item.summary.en}
          </p>
          {item.effective && (
            <p className="mt-1 text-[11px] text-cream/50">
              {isAr ? "نافذ: " : "Effective: "}{item.effective}
            </p>
          )}
        </div>
        {hasDeep && (
          <ChevronDown
            className={`h-5 w-5 text-gold transition-transform shrink-0 mt-1 ${open ? "rotate-180" : ""}`}
          />
        )}
      </button>

      {open && hasDeep && (
        <div className="border-t border-border/40 bg-background/40 px-5 py-4 space-y-4">
          <div className="flex justify-end">
            <TTSReader
              variant="inline"
              text={[
                `${item.code} — ${isAr ? item.title.ar : item.title.en}.`,
                isAr ? item.summary.ar : item.summary.en,
                ...sections.map((s) => `${s.label}: ${s.body ?? (s.bullets ?? []).join("، ")}`),
              ].join("\n")}
              language={isAr ? "ar" : "en"}
              label={isAr ? "استمع للشرح الكامل" : "Listen to full explanation"}
            />
          </div>
          {sections.map((s) => (
            <div key={s.label}>
              <h5 className="text-xs font-bold uppercase tracking-wider text-gold mb-1.5">
                {s.label}
              </h5>
              {s.body && (
                <p className="text-sm text-cream/85 leading-relaxed whitespace-pre-line">
                  {s.body}
                </p>
              )}
              {s.bullets && (
                <ul className="text-sm text-cream/85 list-disc ps-5 space-y-1">
                  {s.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          {item.related && item.related.length > 0 && (
            <div className="pt-2 border-t border-border/30">
              <span className="text-xs text-cream/60">
                {isAr ? "معايير ذات صلة: " : "Related: "}
                <span className="text-gold/90 font-mono">{item.related.join(" · ")}</span>
              </span>
            </div>
          )}
          <StandardVideos academySlug={academySlug} standardCode={item.code} isAr={isAr} />
        </div>
      )}
    </div>
  );
}

