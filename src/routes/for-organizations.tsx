import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { submitContact } from "@/lib/contact.functions";
import { CONTACT_EMAIL } from "@/lib/contact-notify";
import {
  ORG_TYPES,
  validateOrgTrial,
  buildOrgTrialMessage,
} from "@/lib/thin-routes-batch2";
import { Building2, Wallet } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { PageHeader, Section, SectionHeading, BulletList } from "@/components/site/Section";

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
  const { t, lang } = useLang();
  const ar = lang === "ar";
  const send = useServerFn(submitContact);
  const [form, setForm] = useState({
    organization: "",
    contactName: "",
    email: "",
    orgType: "company",
    seats: 10,
    goal: "",
  });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const errors = useMemo(() => validateOrgTrial(form), [form]);
  const fieldError = (field: string) => {
    const e = showErrors ? errors.find((x) => x.field === field) : undefined;
    return e ? <p className="text-xs text-red-300 mt-1">{ar ? e.message.ar : e.message.en}</p> : null;
  };
  const inputCls =
    "w-full rounded-md bg-navy-deep/60 border border-border/60 px-4 py-2.5 text-cream focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold";

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || sent) return;
    setShowErrors(true);
    if (errors.length > 0) {
      toast.error(ar ? "يُرجى تصحيح الحقول المبيّنة قبل الإرسال." : "Please correct the highlighted fields before sending.");
      return;
    }
    setBusy(true);
    try {
      await send({
        data: {
          name: form.contactName.trim(),
          email: form.email.trim(),
          organization: form.organization.trim(),
          message: buildOrgTrialMessage(form, ar),
          planCode: "org-trial",
          locale: ar ? "ar" : "en",
          sourcePath: "/for-organizations",
          website: "",
        },
      });
      setSent(true);
      toast.success(ar ? "تم استلام طلب التجربة المؤسسية بنجاح." : "Your institutional trial request was received.");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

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

      <Section>
        <SectionHeading title={ar ? "ماذا تتضمن التجربة المؤسسية؟" : "What does the institutional trial include?"} />
        <div className="grid md:grid-cols-3 gap-6">
          <div className="card-elevated p-6">
            <h3 className="font-display text-lg font-semibold text-cream mb-2">{ar ? "مقاعد للمتعلمين" : "Learner seats"}</h3>
            <p className="text-cream/70 text-sm">
              {ar
                ? "نحدد معاً عدد المقاعد والفئة المستهدفة، ويبدأ كل متعلم بمسار توظيف افتراضي كامل من التقييم إلى شهادة الخبرة."
                : "We agree the seat count and target group together; each learner starts a full virtual-employment path from assessment to experience certificate."}
            </p>
          </div>
          <div className="card-elevated p-6">
            <h3 className="font-display text-lg font-semibold text-cream mb-2">{ar ? "متابعة التقدم" : "Progress follow-up"}</h3>
            <p className="text-cream/70 text-sm">
              {ar
                ? "تتابع الجهة تقدم متعلميها عبر نتائج المهام المقيّمة وسجل الإنجاز، ونراجع معاً ما يلزم قبل أي توسع."
                : "The organization follows learner progress through assessed-task results and achievement records, and we review needs together before any expansion."}
            </p>
          </div>
          <div className="card-elevated p-6">
            <h3 className="font-display text-lg font-semibold text-cream mb-2">{ar ? "دعم مساعدك الذكي" : "Smart-assistant support"}</h3>
            <p className="text-cream/70 text-sm">
              {ar
                ? "يرافق مساعدك الذكي كل متعلم داخل المنصة بالإرشاد وتصحيح الإجابات، مع مديرين افتراضيين واجتماعات ومهام بضغط عمل واقعي."
                : "Your smart assistant guides each learner in-platform with feedback and answer checking, alongside virtual managers, meetings and realistic work pressure."}
            </p>
          </div>
        </div>
      </Section>

      <Section>
        <SectionHeading title={ar ? "عرض التجربة المؤسسية المدفوعة" : "Paid institutional pilot offer"} />
        <div className="card-elevated p-8 max-w-3xl mx-auto space-y-4 text-sm leading-relaxed text-cream/85">
          <p>{ar ? "تجربة من 8 إلى 12 أسبوعاً لدفعة من 30 إلى 50 متعلماً، بمسار محاسب عام وحزمة دولة الجهة، مع إعداد وتدريب مشرف وتقرير نتائج بمؤشرات نجاح مكتوبة قبل البدء." : "An 8–12 week pilot for a cohort of 30–50 learners, with a general-accountant path and the entity's country pack, setup, supervisor training and a results report against success indicators agreed in writing before starting."}</p>
          <p className="font-semibold text-cream">{ar ? "السعر الإرشادي: من 7,500 إلى 15,000 دولار أمريكي ثابتاً للدفعة، يُحدد نهائياً في عرض مكتوب، ويُحتسب من أول عقد سنوي عند التحويل وفق شروط العرض." : "Indicative price: a fixed USD 7,500–15,000 per cohort, finalised in a written offer and credited toward the first annual contract on conversion under the offer terms."}</p>
          <p>{ar ? "لا يُدفع أي مبلغ عبر الموقع حالياً. يبدأ التعاقد والدفع فقط بعرض مكتوب وفواتير رسمية عبر القناة القانونية المعتمدة، ولا نطلب تحويلاً إلى حساب شخصي." : "No payment is taken through the website at present. Contracting and payment begin only under a written offer and official invoicing through the approved legal channel; we never ask for transfers to a personal account."}</p>
        </div>
      </Section>

      <Section>
        <SectionHeading title={ar ? "اطلب تجربة مؤسسية" : "Request an institutional trial"} />
        {sent ? (
          <div className="card-elevated p-8 max-w-2xl mx-auto text-center">
            <p className="text-cream font-semibold">
              {ar ? "تم استلام طلبك بنجاح." : "Your request was received."}
            </p>
            <p className="text-cream/70 text-sm mt-2">
              {ar
                ? "سيتواصل معك فريق BMK على البريد الذي أدخلته لاستكمال ترتيب التجربة. يمكنك أيضاً مراسلتنا مباشرة على "
                : "The BMK team will contact you at the email you entered to arrange the trial. You can also email us directly at "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-gold hover:underline" dir="ltr">{CONTACT_EMAIL}</a>
            </p>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="card-elevated p-8 max-w-2xl mx-auto space-y-5" noValidate>
            <div>
              <label className="text-sm text-cream/80">{ar ? "اسم الجهة" : "Organization name"}</label>
              <input className={inputCls} maxLength={200} value={form.organization}
                onChange={(e) => setForm({ ...form, organization: e.target.value })} />
              {fieldError("organization")}
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-cream/80">{ar ? "نوع الجهة" : "Organization type"}</label>
                <select className={inputCls} value={form.orgType}
                  onChange={(e) => setForm({ ...form, orgType: e.target.value })}>
                  {ORG_TYPES.map((o) => (
                    <option key={o.value} value={o.value}>{ar ? o.label.ar : o.label.en}</option>
                  ))}
                </select>
                {fieldError("orgType")}
              </div>
              <div>
                <label className="text-sm text-cream/80">{ar ? "عدد المقاعد المطلوبة" : "Seats requested"}</label>
                <input type="number" min={1} max={100000} step={1} className={inputCls} value={form.seats}
                  onChange={(e) => setForm({ ...form, seats: Number(e.target.value) })} />
                {fieldError("seats")}
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-cream/80">{ar ? "اسم مسؤول التواصل" : "Contact person"}</label>
                <input className={inputCls} maxLength={120} value={form.contactName}
                  onChange={(e) => setForm({ ...form, contactName: e.target.value })} />
                {fieldError("contactName")}
              </div>
              <div>
                <label className="text-sm text-cream/80">{ar ? "بريد العمل الإلكتروني" : "Work email"}</label>
                <input type="email" dir="ltr" className={inputCls} maxLength={255} value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })} />
                {fieldError("email")}
              </div>
            </div>
            <div>
              <label className="text-sm text-cream/80">{ar ? "هدف التأهيل" : "Training goal"}</label>
              <textarea className={`${inputCls} min-h-24`} maxLength={1500} value={form.goal}
                placeholder={ar ? "مثال: تأهيل 40 خريج محاسبة لمهام القيود والضريبة وأنظمة ERP خلال ثلاثة أشهر." : "Example: prepare 40 accounting graduates for journals, tax and ERP systems within three months."}
                onChange={(e) => setForm({ ...form, goal: e.target.value })} />
              {fieldError("goal")}
            </div>
            <button type="submit" disabled={busy}
              className="inline-flex items-center rounded-md bg-gold px-6 py-3 font-semibold text-navy-deep hover:bg-gold-soft transition-colors disabled:opacity-50">
              {busy ? "…" : ar ? "إرسال طلب التجربة" : "Send trial request"}
            </button>
            <p className="text-cream/50 text-xs">
              {ar ? "يصل طلبك إلى فريق BMK، ويمكنك أيضاً مراسلتنا على " : "Your request reaches the BMK team; you can also email "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-gold hover:underline" dir="ltr">{CONTACT_EMAIL}</a>
            </p>
          </form>
        )}
      </Section>
    </>
  );
}
