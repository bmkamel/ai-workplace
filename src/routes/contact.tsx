import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Send, Check } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { PageHeader, Section } from "@/components/site/Section";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "تواصل معنا — ACCOUNTECH" },
      {
        name: "description",
        content: "تواصل مع فريق ACCOUNTECH للاستفسارات وطلبات التعاون.",
      },
      { property: "og:title", content: "تواصل مع ACCOUNTECH" },
      { property: "og:description", content: "نسعد بتلقي استفساراتك وطلبات التعاون." },
      { property: "og:url", content: "/contact" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: ContactPage,
});

function ContactPage() {
  const { t } = useLang();
  const [sent, setSent] = useState(false);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <>
      <PageHeader title={t.contact.title} subtitle={t.contact.subtitle} />
      <Section>
        <form
          onSubmit={onSubmit}
          className="card-elevated p-8 max-w-2xl mx-auto space-y-5"
        >
          <Field label={t.contact.name}>
            <input
              required
              className="w-full rounded-md bg-navy-deep/60 border border-border/60 px-4 py-2.5 text-cream focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
            />
          </Field>
          <Field label={t.contact.email}>
            <input
              type="email"
              required
              className="w-full rounded-md bg-navy-deep/60 border border-border/60 px-4 py-2.5 text-cream focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
            />
          </Field>
          <Field label={t.contact.organization}>
            <input className="w-full rounded-md bg-navy-deep/60 border border-border/60 px-4 py-2.5 text-cream focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold" />
          </Field>
          <Field label={t.contact.message}>
            <textarea
              required
              rows={5}
              className="w-full rounded-md bg-navy-deep/60 border border-border/60 px-4 py-2.5 text-cream focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold resize-y"
            />
          </Field>

          <button
            type="submit"
            disabled={sent}
            className="inline-flex items-center gap-2 rounded-md bg-gold px-6 py-2.5 font-semibold text-navy-deep hover:bg-gold-soft transition-colors disabled:opacity-70"
          >
            {sent ? <Check className="h-4 w-4" /> : <Send className="h-4 w-4" />}
            {sent ? "✓" : t.contact.send}
          </button>

          <p className="text-xs text-cream/50 italic">{t.contact.note}</p>
        </form>
      </Section>
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-cream/80 mb-1.5">{label}</span>
      {children}
    </label>
  );
}
