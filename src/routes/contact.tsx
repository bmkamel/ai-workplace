import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Send, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/i18n/LanguageProvider";
import { PageHeader, Section } from "@/components/site/Section";
import { submitContact } from "@/lib/contact.functions";
import { contactReceivedMessage } from "@/lib/contact-notify";

export const Route = createFileRoute("/contact")({
  validateSearch: (search: Record<string, unknown>): { plan?: string } =>
    typeof search.plan === "string" && search.plan ? { plan: search.plan } : {},
  head: () => ({
    meta: [
      { title: "تواصل معنا — BMK" },
      {
        name: "description",
        content: "تواصل مع فريق BMK للاستفسارات وطلبات التعاون.",
      },
      { property: "og:title", content: "تواصل مع BMK" },
      { property: "og:description", content: "نسعد بتلقي استفساراتك وطلبات التعاون." },
      { property: "og:url", content: "/contact" },
    ],
    links: [{ rel: "canonical", href: "https://careersimulation.org/contact" }],
  }),
  component: ContactPage,
});

function ContactPage() {
  const { t, lang } = useLang();
  const ar = lang === "ar";
  const { plan } = Route.useSearch();
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const send = useServerFn(submitContact);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy || sent) return;
    const fd = new FormData(e.currentTarget);
    setBusy(true); setFormError(null);
    try {
      await send({
        data: {
          name: String(fd.get("name") ?? ""),
          email: String(fd.get("email") ?? ""),
          organization: String(fd.get("organization") ?? "") || null,
          message: String(fd.get("message") ?? ""),
          planCode: plan ?? null,
          locale: ar ? "ar" : "en",
          sourcePath: typeof window !== "undefined" ? window.location.pathname + window.location.search : "/contact",
          website: String(fd.get("website") ?? ""),
        },
      });
      setSent(true);
      toast.success(contactReceivedMessage(ar));
    } catch (err) {
      const m = (err as Error).message;
      setFormError(ar ? `تعذر حفظ رسالتك. ${m}` : `Your message could not be saved. ${m}`);
      toast.error(m);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title={t.contact.title} subtitle={t.contact.subtitle} />
      <Section>
        <form
          onSubmit={onSubmit}
          className="card-elevated p-8 max-w-2xl mx-auto space-y-5"
        >
          {plan && (
            <div className="rounded-md border border-gold/40 bg-gold/10 px-4 py-2.5 text-sm text-cream">
              {ar ? `طلب خاص بالخطة: ${plan}` : `Request regarding plan: ${plan}`}
            </div>
          )}
          <Field label={t.contact.name}>
            <input
              name="name"
              required
              minLength={2}
              maxLength={120}
              className="w-full rounded-md bg-navy-deep/60 border border-border/60 px-4 py-2.5 text-cream focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
            />
          </Field>
          <Field label={t.contact.email}>
            <input
              name="email"
              type="email"
              required
              maxLength={255}
              className="w-full rounded-md bg-navy-deep/60 border border-border/60 px-4 py-2.5 text-cream focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
            />
          </Field>
          <Field label={t.contact.organization}>
            <input
              name="organization"
              maxLength={200}
              className="w-full rounded-md bg-navy-deep/60 border border-border/60 px-4 py-2.5 text-cream focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
            />
          </Field>
          <Field label={t.contact.message}>
            <textarea
              name="message"
              required
              minLength={10}
              maxLength={4000}
              rows={5}
              className="w-full rounded-md bg-navy-deep/60 border border-border/60 px-4 py-2.5 text-cream focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold resize-y"
            />
          </Field>

          {/* Honeypot — hidden from humans */}
          <input
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />

          <button
            type="submit"
            disabled={sent || busy}
            className="inline-flex items-center gap-2 rounded-md bg-gold px-6 py-2.5 font-semibold text-navy-deep hover:bg-gold-soft transition-colors disabled:opacity-70"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : sent ? (
              <Check className="h-4 w-4" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            {busy
              ? ar
                ? "جارٍ الإرسال…"
                : "Sending…"
              : sent
                ? ar
                  ? "تم الاستلام"
                  : "Received"
                : t.contact.send}
          </button>

          {sent && (
            <p className="text-sm text-gold" role="status">{contactReceivedMessage(ar)}</p>
          )}
          {formError && <p className="text-sm text-red-300" role="alert">{formError}</p>}

          <p className="text-xs text-cream/50 italic">{t.contact.note}</p>
        </form>
        <p className="mx-auto mt-6 max-w-2xl text-center text-sm text-cream/75">
          {ar ? "أو راسلنا مباشرة على: " : "Or email us directly at: "}
          <a href="mailto:info@careersimulation.org" dir="ltr" className="text-gold underline">info@careersimulation.org</a>
        </p>
        <p className="mx-auto mt-2 max-w-2xl text-center text-sm text-cream/75">
          {ar ? "الهاتف: " : "Phone: "}
          <a href="tel:+971559276944" dir="ltr" className="text-gold underline">+971 55 927 6944</a>
          <span className="mx-2" aria-hidden="true">·</span>
          <a href="https://wa.me/971559276944" target="_blank" rel="noreferrer noopener" className="text-gold underline">{ar ? "واتساب" : "WhatsApp"}</a>
        </p>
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
