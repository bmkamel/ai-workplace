import { Link } from "@tanstack/react-router";
import { PageHeader, Section } from "@/components/site/Section";
import { useLang } from "@/i18n/LanguageProvider";
import { LEGAL_DOCS, LEGAL_EFFECTIVE, LEGAL_VERSION, type LegalDoc } from "@/data/legal";

export function LegalPage({ slug }: { slug: LegalDoc["slug"] }) {
  const { lang } = useLang();
  const doc = LEGAL_DOCS[slug];
  const ar = lang === "ar";
  return (
    <>
      <PageHeader title={doc.title[lang]} subtitle={doc.subtitle[lang]} />
      <Section>
        <div className="mx-auto max-w-4xl space-y-8">
          <p className="text-sm text-cream/60">
            {ar
              ? `النسخة ${LEGAL_VERSION} · سارية من ${LEGAL_EFFECTIVE}`
              : `Version ${LEGAL_VERSION} · Effective ${LEGAL_EFFECTIVE}`}
          </p>
          {doc.sections[lang].map((s) => (
            <div key={s.h} className="card-elevated p-6 md:p-8">
              <h2 className="font-display text-xl font-bold text-cream md:text-2xl">{s.h}</h2>
              {s.body.map((p, i) => (
                <p key={i} className="mt-3 leading-relaxed text-cream/75">{p}</p>
              ))}
            </div>
          ))}
          <nav className="flex flex-wrap gap-4 text-sm">
            <Link to="/terms" className="text-gold hover:underline">{ar ? "الشروط والأحكام" : "Terms"}</Link>
            <Link to="/privacy" className="text-gold hover:underline">{ar ? "سياسة الخصوصية" : "Privacy"}</Link>
            <Link to="/refund-policy" className="text-gold hover:underline">{ar ? "سياسة عدم الاسترداد" : "No-Refund Policy"}</Link>
            <Link to="/intellectual-property" className="text-gold hover:underline">{ar ? "الملكية الفكرية" : "Intellectual Property"}</Link>
          </nav>
        </div>
      </Section>
    </>
  );
}
