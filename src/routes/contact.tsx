import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Send, Check, Loader2, Mail, Phone, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/i18n/LanguageProvider";
import { PageHeader, Section } from "@/components/site/Section";
import { submitContact } from "@/lib/contact.functions";
import {
  CONTACT_EMAIL,
  CONTACT_PHONE,
  CONTACT_PHONE_DISPLAY,
  CONTACT_WHATSAPP_URL,
} from "@/lib/contact-notify";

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
  const send = useServerFn(submitContact);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy || sent) return;
    const fd = new FormData(e.currentTarget);
    setBusy(true);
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
      toast.success(ar ? "تم استلام رسالتك بنجاح." : "Your message was received.");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title={t.contact.title} subtitle={t.contact.subtitle} />
      <Section>
        <div className="card-elevated p-6 max-w-2xl mx-auto mb-6 space-y-3">
          <div className="flex items-center gap-3">
            <Mail className="h-5 w-5 text-gold shrink-0" />
            <p className="text-sm text-cream/80">
              {ar ? "يمكنك مراسلتنا مباشرة على " : "You can also email us directly at "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-gold hover:underline" dir="ltr">
                {CONTACT_EMAIL}
              </a>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="h-5 w-5 text-gold shrink-0" />
            <p className="text-sm text-cream/80">
              {ar ? "رقم التواصل: " : "Phone: "}
              <a href={`tel:${CONTACT_PHONE}`} className="text-gold hover:underline" dir="ltr">
                {CONTACT_PHONE_DISPLAY}
              </a>
              {" · "}
              <a
                href={CONTACT_WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-gold hover:underline"
              >
                <MessageCircle className="h-4 w-4" />
                {ar ? "واتساب" : "WhatsApp"}
              </a>
            </p>
          </div>
        </div>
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
                  ? "تم الإرسال"
                  : "Received"
                : t.contact.send}
          </button>

          {sent && (
            <p className="text-sm text-gold">
              {ar ? "شكرًا لك، تم استلام رسالتك وسيتواصل معك فريقنا قريبًا." : "Thank you — your message was received and our team will get back to you shortly."}
            </p>
          )}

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
