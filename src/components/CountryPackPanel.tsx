import { Globe2 } from "lucide-react";
import { COUNTRY_PACK_DISCLAIMER, getCountryPackMeta } from "@/data/country-pack-meta";
import { getCountryPackContent } from "@/lib/country-packs.functions";
import { useLang } from "@/i18n/LanguageProvider";
import { Lock } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { countryAccess, countryAccessLabel, countryLocaleDefaults, entitlementFromPrimary, type CountryEntitlement } from "@/lib/country-entitlement";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getCountryPackTraining } from "@/lib/practice-evidence.functions";

/**
 * `entitlement` defaults to "this pack is the learner's primary country"
 * (the onboarding choice). Pass the learner's real entitlement elsewhere so
 * a non-entitled pack shows the locked state instead of its content.
 */
export function CountryPackPanel({ code, entitlement: given }: { code: string; entitlement?: CountryEntitlement }) {
  const meta = getCountryPackMeta(code);
  const { lang } = useLang();
  const ar = lang === "ar";
  const L = (b: { ar: string; en: string }) => (ar ? b.ar : b.en);
  const entitlement = given ?? entitlementFromPrimary(code);
  const allowed = countryAccess(entitlement, code).allowed;
  const fetchPack = useServerFn(getCountryPackContent);
  const { data: packData, isLoading: packLoading } = useQuery({
    queryKey: ["country-pack-content", code],
    queryFn: () => fetchPack({ data: { countryCode: code } }),
    enabled: allowed,
  });
  const pack = packData?.pack ?? null;
  const fetchTraining = useServerFn(getCountryPackTraining);
  const { data: training } = useQuery({
    queryKey: ["country-pack-training", code],
    queryFn: () => fetchTraining({ data: { countryCode: code } }),
    enabled: allowed,
  });
  const countryTasks = training?.tasks ?? [];
  const videoPlans = training?.videoPlans ?? [];
  const videoStatusNote = training?.videoStatusNote;
  if (!allowed) {
    return (
      <section className="mt-4 rounded-2xl border border-border/50 bg-card/30 p-5 text-start" data-testid="country-pack-locked">
        <div className="flex items-center gap-2 text-cream mb-2">
          <Lock className="h-5 w-5 text-gold" />
          <h3 className="font-display text-lg">{ar ? `حزمة ${meta?.name.ar ?? code} غير مضمّنة في اشتراكك` : `The ${meta?.name.en ?? code} pack is not included in your plan`}</h3>
        </div>
        <p className="text-sm text-cream/70 leading-relaxed">
          {ar
            ? "اشتراكك يتضمن دولتك الأساسية. الدول الإضافية تُضاف لاحقاً كإضافة مدفوعة؛ شراء الإضافات لم يُفتح بعد ولن يُسجَّل أي دفع من هنا."
            : "Your plan includes your primary country. Extra countries are a paid add-on later; add-on purchase is not open yet and no payment is taken from here."}
        </p>
        <Link to="/pricing" className="mt-3 inline-block text-sm text-gold underline">{ar ? "تفاصيل الخطط" : "Plan details"}</Link>
      </section>
    );
  }
  if (!pack) {
    return (
      <section className="mt-4 rounded-2xl border border-border/50 bg-card/30 p-5 text-start">
        <p className="text-sm text-cream/70">{packLoading ? (ar ? "جارٍ تحميل حزمة الدولة…" : "Loading country pack…") : (ar ? "تعذر تحميل حزمة الدولة. حدّث الصفحة للمحاولة مجدداً." : "Could not load the country pack. Refresh to retry.")}</p>
      </section>
    );
  }
  return (
    <section className="mt-4 rounded-2xl border border-gold/40 bg-gold/5 p-5 text-start">
      <div className="flex items-center gap-2 text-gold mb-1">
        <Globe2 className="h-5 w-5" />
        <h3 className="font-display text-lg text-cream">
          {ar ? `حزمة دولة: ${meta?.name.ar ?? code}` : `Country pack: ${meta?.name.en ?? code}`}
        </h3>
      </div>
      <p className="text-xs text-cream/60 mb-4">
        {pack.currency.code} {pack.currency.symbol} · {L(pack.workWeek)} · {ar ? "آخر مراجعة" : "Reviewed"} {pack.reviewedAt} · {L(countryAccessLabel(entitlement, pack.code))}{countryLocaleDefaults(pack.code) ? ` · ${ar ? "اللهجة" : "Dialect"}: ${L(countryLocaleDefaults(pack.code)!.dialect)}` : ""}
      </p>
      <div className="grid gap-4 md:grid-cols-3">
        {pack.sections.map((s) => (
          <div key={s.id} className="rounded-xl border border-border/40 bg-card/40 p-4">
            <h4 className="text-sm font-semibold text-gold mb-2">{L(s.title)}</h4>
            <ul className="space-y-1.5 text-xs text-cream/75 leading-relaxed list-disc ps-4">
              {s.points.map((p, i) => <li key={i}>{L(p)}</li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-border/40 bg-card/40 p-4">
          <h4 className="text-sm font-semibold text-gold mb-2">{ar ? "دليل الحسابات" : "Chart of accounts"}</h4>
          <ul className="space-y-1.5 text-xs text-cream/75 leading-relaxed list-disc ps-4">
            {pack.coaNotes.map((p, i) => <li key={i}>{L(p)}</li>)}
          </ul>
        </div>
        <div className="rounded-xl border border-border/40 bg-card/40 p-4">
          <h4 className="text-sm font-semibold text-gold mb-2">{ar ? "تقويم الإقرارات" : "Filing calendar"}</h4>
          <ul className="space-y-1.5 text-xs text-cream/75 leading-relaxed">
            {pack.filingCalendar.map((f, i) => (
              <li key={i}><strong className="text-cream">{L(f.item)}</strong> — {L(f.cadence)} · {L(f.note)}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mt-4 rounded-xl border border-gold/30 bg-gold/5 p-4">
        <h4 className="text-sm font-semibold text-gold mb-2">
          {ar ? "مهام محاكاة خاصة بهذه الدولة" : "Simulation tasks unique to this country"}
        </h4>
        <ul className="space-y-1.5 text-xs text-cream/75 leading-relaxed list-disc ps-4">
          {countryTasks.map((t) => (
            <li key={t.id}>
              <strong className="text-cream">{L(t.title)}</strong> — {L(t.scenario)} ({t.xp} XP)
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[11px] text-cream/50">
          {ar
            ? "تظهر في التحديات المصغرة بنقاط خبرة وحفظ محاولات، وتعود للمراجعة بعد 1 و3 و7 و21 يوماً حتى لا تُنسى القاعدة المحلية."
            : "Playable in mini-challenges with XP and saved attempts, resurfacing for review after 1, 3, 7 and 21 days so the local rule sticks."}
        </p>
      </div>
      <div className="mt-4 rounded-xl border border-border/40 bg-card/40 p-4">
        <h4 className="text-sm font-semibold text-gold mb-2">
          {ar ? "خطة دروس الفيديو لكل قسم" : "Video lesson plan per section"}
        </h4>
        <ul className="space-y-1.5 text-xs text-cream/75 leading-relaxed list-disc ps-4">
          {videoPlans.map((v) => (
            <li key={v.id}>
              <strong className="text-cream">{L(v.title)}</strong> — {v.targetDurationMinutes} {ar ? "دقيقة مستهدفة" : "target minutes"} · {ar ? "مخطط، غير منشور بعد" : "planned, not yet published"} ·{" "}
              {v.closingTaskIds.length > 0
                ? `${ar ? "مهمة ختامية مقيّمة" : "graded closing task"}: ${countryTasks.filter((t) => v.closingTaskIds.includes(t.id)).map((t) => L(t.title)).join("، ")}`
                : ar
                  ? "المهمة الختامية قيد الإعداد"
                  : "closing task in preparation"}
            </li>
          ))}
        </ul>
        {videoStatusNote && <p className="mt-2 text-[11px] text-cream/50">{L(videoStatusNote)}</p>}
      </div>
      <p className="mt-3 text-[11px] text-cream/50">
        {L(COUNTRY_PACK_DISCLAIMER)}{" "}
        {pack.sources.map((s) => (
          <a key={s.url} href={s.url} target="_blank" rel="noreferrer" className="text-gold underline me-2">{s.label}</a>
        ))}
      </p>
    </section>
  );
}
