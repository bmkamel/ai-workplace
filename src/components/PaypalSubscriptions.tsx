import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useLang } from "@/i18n/LanguageProvider";
import { listMyPaypal, reconcileMyPaypal } from "@/lib/paypal.functions";

export function PaypalSubscriptions() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const list = useServerFn(listMyPaypal);
  const reconcile = useServerFn(reconcileMyPaypal);
  const [rows, setRows] = useState<Awaited<ReturnType<typeof listMyPaypal>>>([]);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  async function load() { try { setRows(await list()); setError(false); } catch { setError(true); } }
  useEffect(() => { void load(); }, [list]);
  async function manage(id: string, cancel: boolean) {
    if (cancel && !window.confirm(ar ? "إلغاء التجديد التلقائي؟ يبقى الوصول حتى نهاية الفترة المدفوعة." : "Cancel automatic renewal? Access remains until the paid period ends.")) return;
    setBusy(true);
    try {
      const r = await reconcile({ data: { consentId: id, cancel } });
      toast.info(r.result === "cancel_requested" ? (ar ? "أُرسل إلغاء التجديد إلى PayPal؛ ننتظر إشعار التأكيد." : "Cancellation sent to PayPal; awaiting confirmation.") : (ar ? "تم فحص PayPal؛ تحديث الاشتراك يعتمد على إشعار الدفع المؤكد." : "PayPal checked; subscription updates require a verified payment notification."));
      await load();
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  }
  if (!rows.length && !error) return null;
  return <section className="mt-10 border-t border-border pt-6">
    <h2 className="mb-4 text-xl font-bold">{ar ? "اشتراكات PayPal الخاصة بي" : "My PayPal subscriptions"}</h2>
    {error && <p role="alert">{ar ? "تعذر تحميل الاشتراكات." : "Could not load subscriptions."}<Button variant="link" onClick={load}>{ar ? "إعادة المحاولة" : "Retry"}</Button></p>}
    <div className="space-y-4">{rows.map((r) => <div key={r.id} className="rounded-md border border-border p-4">
      <p>{r.billing === "year" ? (ar ? "سنوي" : "Annual") : (ar ? "شهري" : "Monthly")} · {(r.price_cents / 100).toFixed(2)} {r.currency} {r.paypal_environment === "sandbox" ? (ar ? "· تجريبي، لا يمنح مزايا مدفوعة" : "· Sandbox, no paid access") : ""}</p>
      <p className="my-2 text-sm text-muted-foreground">{r.subscription ? (r.subscription.cancel_at_period_end ? (ar ? "التجديد ملغى" : "Renewal cancelled") : r.subscription.status) : (ar ? "لم يُؤكّد التفعيل بعد" : "Activation not confirmed")}{r.subscription?.current_period_end ? ` · ${new Date(r.subscription.current_period_end).toLocaleDateString(ar ? "ar" : "en")}` : ""}</p>
      <div className="flex flex-wrap gap-2"><Button variant="outline" disabled={busy} onClick={() => manage(r.id, false)}>{ar ? "التحقق من PayPal" : "Check PayPal"}</Button><Button variant="outline" disabled={busy || r.subscription?.cancel_at_period_end} onClick={() => manage(r.id, true)}>{ar ? "إلغاء التجديد" : "Cancel renewal"}</Button></div>
    </div>)}</div>
  </section>;
}