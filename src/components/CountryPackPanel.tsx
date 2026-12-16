import { Globe2 } from "lucide-react";
import { COUNTRY_PACK_DISCLAIMER, type CountryPack } from "@/data/country-packs";
import { useLang } from "@/i18n/LanguageProvider";
import { countryAccessLabel, countryLocaleDefaults } from "@/lib/country-entitlement";
import { getCountryTasks } from "@/data/country-tasks";

export function CountryPackPanel({ pack }: { pack: CountryPack }) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const L = (b: { ar: string; en: string }) => (ar ? b.ar : b.en);
  return (
    <section className="mt-4 rounded-2xl border border-gold/40 bg-gold/5 p-5 text-start">
      <div className="flex items-center gap-2 text-gold mb-1">
        <Globe2 className="h-5 w-5" />
        <h3 className="font-display text-lg text-cream">
          {ar ? `حزمة دولة: ${pack.name.ar}` : `Country pack: ${pack.name.en}`}
        </h3>
      </div>
      <p className="text-xs text-cream/60 mb-4">
        {pack.currency.code} {pack.currency.symbol} · {L(pack.workWeek)} · {ar ? "آخر مراجعة" : "Reviewed"} {pack.reviewedAt} · {L(countryAccessLabel({ primaryCountryCode: pack.code, addonCountryCodes: [] }, pack.code))}{countryLocaleDefaults(pack.code) ? ` · ${ar ? "اللهجة" : "Dialect"}: ${L(countryLocaleDefaults(pack.code)!.dialect)}` : ""}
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
          {getCountryTasks(pack.code).map((t) => (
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
      <p className="mt-3 text-[11px] text-cream/50">
        {L(COUNTRY_PACK_DISCLAIMER)}{" "}
        {pack.sources.map((s) => (
          <a key={s.url} href={s.url} target="_blank" rel="noreferrer" className="text-gold underline me-2">{s.label}</a>
        ))}
      </p>
    </section>
  );
}
