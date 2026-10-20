import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Mail } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import {
  listContactSubmissions,
  setContactSubmissionStatus,
  type ContactSubmission,
} from "@/lib/contact-admin.functions";
import { verifyEmailProvider } from "@/lib/contact.functions";

export const Route = createFileRoute("/_authenticated/admin/contact-submissions")({
  head: () => ({
    meta: [
      { title: "طلبات التواصل — BMK" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ContactSubmissionsPage,
});

function ContactSubmissionsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const listFn = useServerFn(listContactSubmissions);
  const statusFn = useServerFn(setContactSubmissionStatus);

  const [rows, setRows] = useState<ContactSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [denied, setDenied] = useState(false);
  const [status, setStatus] = useState("");
  const [planCode, setPlanCode] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listFn({
        data: {
          status: status || null,
          planCode: planCode || null,
          from: from || null,
          to: to || null,
        },
      });
      setRows(data);
    } catch (e) {
      setDenied(true);
      toast.error(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, [listFn, status, planCode, from, to]);

  useEffect(() => {
    void load();
  }, [load]);

  async function toggle(row: ContactSubmission) {
    const next = row.status === "handled" ? "new" : "handled";
    try {
      await statusFn({ data: { id: row.id, status: next } });
      toast.success(ar ? "تم التحديث" : "Updated");
      void load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : String(e));
    }
  }

  if (denied && !rows.length && !loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-cream/70">
        {ar ? "هذه الصفحة متاحة للمشرفين فقط." : "This page is available to administrators only."}
      </div>
    );
  }

  const inputCls =
    "rounded bg-background border border-border/60 px-3 py-2 text-sm text-cream";

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-2">
        <Mail className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">
          {ar ? "طلبات التواصل" : "Contact Submissions"}
        </h1>
      </div>
      <p className="text-cream/60 text-sm mb-6">
        {ar
          ? "العملاء المحتملون الواردون من نموذج التواصل، مع إمكانية التصفية ووضع علامة \"تمت المعالجة\"."
          : "Inbound leads from the contact form, filterable and markable as handled."}
      </p>
      <EmailStatusPanel ar={ar} />

      <div className="flex flex-wrap items-end gap-3 mb-5">
        <label className="flex flex-col gap-1 text-xs text-cream/60">
          {ar ? "الحالة" : "Status"}
          <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">{ar ? "الكل" : "All"}</option>
            <option value="new">{ar ? "جديد" : "New"}</option>
            <option value="handled">{ar ? "تمت المعالجة" : "Handled"}</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-cream/60">
          {ar ? "الخطة" : "Plan"}
          <input
            className={inputCls}
            value={planCode}
            placeholder="enterprise"
            onChange={(e) => setPlanCode(e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-cream/60">
          {ar ? "من تاريخ" : "From"}
          <input type="date" className={inputCls} value={from} onChange={(e) => setFrom(e.target.value)} />
        </label>
        <label className="flex flex-col gap-1 text-xs text-cream/60">
          {ar ? "إلى تاريخ" : "To"}
          <input type="date" className={inputCls} value={to} onChange={(e) => setTo(e.target.value)} />
        </label>
        <button
          onClick={() => {
            setStatus("");
            setPlanCode("");
            setFrom("");
            setTo("");
          }}
          className="rounded border border-border/60 px-3 py-2 text-sm text-cream/80 hover:bg-card/60"
        >
          {ar ? "مسح الفلاتر" : "Clear filters"}
        </button>
      </div>

      <div className="rounded-xl border border-border/40 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-card/60 text-cream/70">
            <tr>
              <th className="p-2 text-start">{ar ? "التاريخ" : "Date"}</th>
              <th className="p-2 text-start">{ar ? "الاسم" : "Name"}</th>
              <th className="p-2 text-start">{ar ? "البريد" : "Email"}</th>
              <th className="p-2 text-start">{ar ? "الجهة" : "Organization"}</th>
              <th className="p-2 text-start">{ar ? "الخطة" : "Plan"}</th>
              <th className="p-2 text-start">{ar ? "الرسالة" : "Message"}</th>
              <th className="p-2 text-start">{ar ? "الحالة" : "Status"}</th>
              <th className="p-2 text-start" />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-border/30 text-cream align-top">
                <td className="p-2 text-cream/60 text-xs whitespace-nowrap">
                  {new Date(r.created_at).toLocaleString()}
                </td>
                <td className="p-2">{r.name}</td>
                <td className="p-2 text-cream/80">
                  <a className="hover:text-gold" href={`mailto:${r.email}`}>{r.email}</a>
                </td>
                <td className="p-2 text-cream/70">{r.organization ?? "—"}</td>
                <td className="p-2">
                  {r.plan_code ? (
                    <span className="rounded bg-gold/20 text-gold px-2 py-0.5 text-xs">{r.plan_code}</span>
                  ) : (
                    <span className="text-cream/40">—</span>
                  )}
                </td>
                <td className="p-2 text-cream/70 text-xs max-w-sm">{r.message}</td>
                <td className="p-2">
                  <span
                    className={
                      r.status === "handled"
                        ? "rounded bg-emerald-500/15 text-emerald-400 px-2 py-0.5 text-xs"
                        : "rounded bg-sky-500/15 text-sky-400 px-2 py-0.5 text-xs"
                    }
                  >
                    {r.status === "handled" ? (ar ? "تمت المعالجة" : "Handled") : ar ? "جديد" : "New"}
                  </span>
                </td>
                <td className="p-2">
                  <button
                    onClick={() => toggle(r)}
                    className="rounded border border-border/60 px-2 py-1 text-xs text-cream/80 hover:bg-card/60 whitespace-nowrap"
                  >
                    {r.status === "handled"
                      ? ar
                        ? "إعادة فتح"
                        : "Reopen"
                      : ar
                        ? "تعليم كمعالج"
                        : "Mark handled"}
                  </button>
                </td>
              </tr>
            ))}
            {!loading && rows.length === 0 && (
              <tr>
                <td colSpan={8} className="p-6 text-center text-cream/50">
                  {ar ? "لا توجد طلبات" : "No submissions"}
                </td>
              </tr>
            )}
            {loading && (
              <tr>
                <td colSpan={8} className="p-6 text-center text-cream/50">
                  {ar ? "جارٍ التحميل..." : "Loading…"}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Shows whether contact-form email alerts can actually be delivered. */
function EmailStatusPanel({ ar }: { ar: boolean }) {
  const verifyFn = useServerFn(verifyEmailProvider);
  const [state, setState] = useState<"idle" | "checking" | "ok" | "fail">("idle");
  const [detail, setDetail] = useState<string | null>(null);

  async function check() {
    setState("checking");
    setDetail(null);
    try {
      const r = await verifyFn();
      if (r.ok) setState("ok");
      else {
        setState("fail");
        setDetail(r.error);
      }
    } catch (e) {
      setState("fail");
      setDetail((e as Error).message);
    }
  }

  return (
    <div className="mb-6 rounded-xl border border-border/60 bg-card/60 p-4 text-sm" role="status">
      <p className="font-semibold text-cream">{ar ? "حالة تنبيهات البريد" : "Email alert status"}</p>
      <p className="mt-1 text-cream/70">
        {ar
          ? "تُحفظ كل رسالة هنا دائمًا حتى لو فشل البريد. لإرسال التنبيهات لأي صندوق بريد يجب توثيق نطاق careersimulation.org لدى مزوّد البريد وضبط عنوان المرسل (RESEND_FROM_EMAIL)؛ بدون ذلك قد لا تصل الرسائل."
          : "Every message is always saved here, even if email fails. To deliver alerts to any inbox, verify careersimulation.org with the email provider and set the sender address (RESEND_FROM_EMAIL); until then alerts may not arrive."}
      </p>
      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          onClick={check}
          disabled={state === "checking"}
          className="rounded-md border border-border/60 px-3 py-1.5 text-xs font-medium text-cream hover:bg-muted/40 disabled:opacity-60"
        >
          {state === "checking" ? (ar ? "جارٍ الفحص…" : "Checking…") : ar ? "فحص الاتصال بمزوّد البريد" : "Check email provider"}
        </button>
        {state === "ok" && <span className="text-xs text-cream/80">{ar ? "بيانات المزوّد سليمة ✓" : "Provider credentials OK ✓"}</span>}
        {state === "fail" && (
          <span className="text-xs text-destructive">
            {ar ? "غير جاهز: " : "Not ready: "}
            {detail}
          </span>
        )}
      </div>
    </div>
  );
}
