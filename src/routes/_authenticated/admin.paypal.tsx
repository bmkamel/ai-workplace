import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Save, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/i18n/LanguageProvider";
import { getPaypalAdmin, savePaypalPrices, syncPaypal, enablePaypal } from "@/lib/paypal.functions";
import { amountToCents, centsToAmount, PAYPAL_CURRENCIES } from "@/lib/paypal";

export const Route = createFileRoute("/_authenticated/admin/paypal")({
  head: () => ({ meta: [{ title: "إعداد اشتراكات PayPal — BMK Admin" }, { name: "description", content: "إدارة أسعار BMK الشهرية والسنوية وإعداد PayPal بأمان." }, { property: "og:title", content: "BMK — PayPal Administration" }, { property: "og:description", content: "Manage subscription prices and verified PayPal configuration." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex,nofollow" }] }),
  component: AdminPaypal,
});

function AdminPaypal() {
  const { lang, dir } = useLang(); const ar = lang === "ar";
  const get = useServerFn(getPaypalAdmin); const save = useServerFn(savePaypalPrices); const sync = useServerFn(syncPaypal); const enable = useServerFn(enablePaypal);
  const [data, setData] = useState<Awaited<ReturnType<typeof getPaypalAdmin>> | null>(null);
  const [month, setMonth] = useState(""); const [year, setYear] = useState(""); const [currency, setCurrency] = useState("USD"); const [environment, setEnvironment] = useState<"sandbox" | "live">("sandbox"); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  async function load() { try { const d = await get({ data: { environment } }); setData(d); if (d.plan && (d.storage === "development_draft" || d.settings?.updated_by)) { setMonth(centsToAmount(d.plan.price_month_cents)); setYear(centsToAmount(d.plan.price_year_cents)); setCurrency(d.plan.currency); } else { setMonth(""); setYear(""); } setError(""); } catch (e) { setData(null); setError((e as Error).message); } }
  useEffect(() => { void load(); }, [get, environment]);
  async function action(fn: () => Promise<unknown>) { setBusy(true); try { await fn(); toast.success(ar ? "تم حفظ التغيير" : "Change saved"); await load(); } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); } }
  return <main dir={dir} className="mx-auto max-w-3xl px-4 py-10 text-foreground">
    <h1 className="mb-6 text-2xl font-bold">{ar ? "أسعار الاشتراك وإعداد PayPal" : "Subscription prices & PayPal"}</h1>
    <label className="mb-6 grid gap-2">{ar ? "بيئة PayPal" : "PayPal environment"}<select disabled={busy} value={environment} onChange={(e) => { setData(null); setMonth(""); setYear(""); setEnvironment(e.target.value === "live" ? "live" : "sandbox"); }} className="rounded-md border border-input bg-background px-3 py-2"><option value="sandbox">{ar ? "تجريبية" : "Sandbox"}</option><option value="live">{ar ? "حية" : "Live"}</option></select></label>
    {error && <p role="alert">{error}<Button variant="link" onClick={load}>{ar ? "إعادة المحاولة" : "Retry"}</Button></p>}
    {!data && !error && <p aria-busy="true">{ar ? "جارٍ التحميل…" : "Loading…"}</p>}
    {data && <>
      <p role="status" className="mb-6 border-s-4 border-primary ps-4">{environment === "sandbox" ? (ar ? "الإعداد التجريبي معزول؛ إنشاء الخطط والدفع متوقفان." : "Sandbox settings are isolated; plan creation and checkout are blocked.") : data.reason === "ready" ? (ar ? "الإعداد مكتمل؛ الدفع الحي يحتاج اختبارًا فعليًا." : "Configured; a real payment test is still required.") : (ar ? "الدفع غير مفعّل. يلزم حفظ الأسعار، المفاتيح، المزامنة، ثم التفعيل." : "Payment disabled. Save prices, configure credentials, sync, then enable.")}</p>
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); const m = amountToCents(month); const y = amountToCents(year); if (m === null || y === null || !PAYPAL_CURRENCIES.includes(currency as typeof PAYPAL_CURRENCIES[number])) { toast.error(ar ? "أدخل أسعارًا صحيحة بحد أقصى منزلتين عشريتين." : "Enter valid prices with at most two decimal places."); return; } void action(() => save({ data: { monthCents: m, yearCents: y, currency: currency as typeof PAYPAL_CURRENCIES[number], environment } })); }}>
        <label className="grid gap-2">{ar ? "السعر الشهري" : "Monthly price"}<input required inputMode="decimal" value={month} onChange={(e) => setMonth(e.target.value)} className="rounded-md border border-input bg-background px-3 py-2" /></label>
        <label className="grid gap-2">{ar ? "السعر السنوي" : "Annual price"}<input required inputMode="decimal" value={year} onChange={(e) => setYear(e.target.value)} className="rounded-md border border-input bg-background px-3 py-2" /></label>
        <label className="grid gap-2">{ar ? "العملة" : "Currency"}<select value={currency} onChange={(e) => setCurrency(e.target.value)} className="rounded-md border border-input bg-background px-3 py-2">{PAYPAL_CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        <Button disabled={busy} type="submit" className="justify-self-start"><Save />{environment === "sandbox" ? (ar ? "حفظ المسودة التجريبية" : "Save sandbox draft") : (ar ? "حفظ الأسعار" : "Save prices")}</Button>
      </form>
      <p className="my-4 text-sm text-muted-foreground">{environment === "sandbox" ? (ar ? "مسودة خاصة بك في التطوير، تنتهي بعد ساعة أو إعادة تشغيل الخدمة؛ لا تغيّر أسعار الموقع أو إعدادات الدفع الحي. إنشاء الخطط والدفع التجريبي متوقفان حتى توفير تخزين معزول دائم." : "Private development draft, expires after one hour or service restart; site prices and Live settings stay unchanged. Plan creation and Sandbox checkout remain blocked pending durable isolated storage.") : (ar ? "حفظ الأسعار يعطّل الدفع حتى إعادة المزامنة. السعر الجديد يخص الاشتراكات الجديدة فقط؛ الاشتراكات القائمة تحتفظ بالسعر الموافق عليه." : "Saving disables checkout until resynced. New prices apply only to new subscriptions; existing subscriptions keep their agreed price.")}</p>
      <div className="flex flex-wrap gap-3"><Button variant="outline" disabled={environment === "sandbox" || busy || !data.hasCredentials || !data.settings?.updated_by} onClick={() => action(() => sync({ data: { environment } }))}><RefreshCw />{ar ? "إنشاء ومزامنة خطتي PayPal" : "Create & sync PayPal plans"}</Button><Button disabled={environment === "sandbox" || busy || (!data.settings?.enabled && (!data.hasCredentials || data.reason !== "disabled"))} onClick={() => action(() => enable({ data: { enabled: !data.settings?.enabled, environment } }))}>{data.settings?.enabled ? (ar ? "تعطيل الدفع" : "Disable checkout") : (ar ? "تفعيل الدفع" : "Enable checkout")}</Button></div>
      <section className="mt-8 border-t border-border pt-6 space-y-3">
        <h2 className="text-lg font-bold">{ar ? "متطلبات الإعداد الآمن" : "Secure setup requirements"}</h2>
        <p>{ar ? "يلزم حساب PayPal Business وتطبيق REST؛ لا نفترض دعم الاشتراكات بحساب شخصي. أضف المفاتيح في إعدادات المشروع ← Secrets، وليس هنا. لكل بيئة مفاتيحها المستقلة ولا يوجد رجوع تلقائي بينها:" : "Requires PayPal Business and a REST app; Personal subscription support is not assumed. Add credentials in Project Settings → Secrets, not here. Each environment has its own keys with no automatic fallback:"}</p>
        <ul dir="ltr" className="list-disc ps-6 text-sm"><li>Sandbox: PAYPAL_SANDBOX_CLIENT_ID, PAYPAL_SANDBOX_CLIENT_SECRET, PAYPAL_SANDBOX_WEBHOOK_ID</li><li>Live: PAYPAL_LIVE_CLIENT_ID, PAYPAL_LIVE_CLIENT_SECRET, PAYPAL_LIVE_WEBHOOK_ID</li></ul>
        <p className="break-all" dir="ltr">https://careersimulation.org/api/public/webhooks/paypal</p>
        <p>{ar ? "سجّل جميع أحداث الاشتراك وPAYMENT.SALE.COMPLETED لدى PayPal. يجب نشر نقطة استقبال الإشعارات أولاً قبل تمكين الدفع. هذه الجولة لا تنشر المشروع." : "Register all subscription events and PAYMENT.SALE.COMPLETED in PayPal. Publish the webhook endpoint before enabling checkout. This update does not publish the project."}</p>
        <p>{ar ? "المفاتيح:" : "Credentials:"} {data.hasCredentials ? (ar ? "موجودة، ليست دليلًا على نجاح الدفع." : "Present; not proof of successful payment.") : (ar ? "غير متاحة؛ الدفع معطّل." : "Unavailable; payment disabled.")}</p>
        <Button asChild variant="link"><Link to="/pricing">{ar ? "عرض صفحة الاشتراك" : "View subscriptions"}</Link></Button>
      </section>
    </>}
  </main>;
}