import { COUNTRY_PACK_DISCLAIMER, type CountryPack } from "@/data/country-packs";

/** Read-only preview of a country pack: key rules, filing calendar, account notes and official sources. */
export function CountryPackPreview({ pack, ar }: { pack: CountryPack; ar: boolean }) {
  const tr = (b: { ar: string; en: string }) => (ar ? b.ar : b.en);
  return (
    <section data-testid="country-pack-preview" dir={ar ? "rtl" : "ltr"} className="mb-6 rounded-2xl border border-gold/40 bg-card/40 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg text-cream">
          {ar ? "حزمة الدولة: " : "Country pack: "}{tr(pack.name)} · {pack.currency.code}
        </h2>
        <span className="text-xs text-cream/60">{ar ? "آخر مراجعة: " : "Last reviewed: "}<span dir="ltr">{pack.asOf}</span></span>
      </div>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        {pack.facts.map((f) => (
          <div key={f.key} className="rounded-lg border border-border/40 bg-background/40 p-3">
            <dt className="text-xs font-semibold text-gold">{tr(f.label)}</dt>
            <dd className="mt-1 text-sm text-cream">{tr(f.value)}</dd>
            {f.note && <dd className="mt-1 text-xs text-cream/60">{tr(f.note)}</dd>}
          </div>
        ))}
      </dl>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm font-semibold text-cream">{ar ? "تقويم الإقرارات وربط الحسابات والمصادر" : "Filing calendar, account mapping and sources"}</summary>
        <h3 className="mt-3 text-xs font-semibold text-gold">{ar ? "تقويم الإقرارات" : "Filing calendar"}</h3>
        <ul className="mt-1 grid gap-1 text-sm text-cream/85">
          {pack.calendar.map((c) => <li key={c.what.en}><span className="font-semibold">{tr(c.what)}:</span> {tr(c.when)}</li>)}
        </ul>
        <h3 className="mt-3 text-xs font-semibold text-gold">{ar ? "ربط دليل الحسابات" : "Chart-of-accounts mapping"}</h3>
        <ul className="mt-1 grid gap-1 text-sm text-cream/85">
          {pack.coaNotes.map((n) => <li key={n.account}><span className="font-mono text-gold">{n.account}</span> — {tr(n.note)}</li>)}
        </ul>
        <h3 className="mt-3 text-xs font-semibold text-gold">{ar ? "المصادر الرسمية" : "Official sources"}</h3>
        <ul className="mt-1 grid gap-1 text-sm">
          {pack.sources.map((s) => (
            <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer noopener" className="text-gold underline">{tr(s.body)} — {tr(s.topic)}</a></li>
          ))}
        </ul>
      </details>
      <p className="mt-4 text-xs leading-relaxed text-cream/60">{tr(COUNTRY_PACK_DISCLAIMER)}</p>
    </section>
  );
}
