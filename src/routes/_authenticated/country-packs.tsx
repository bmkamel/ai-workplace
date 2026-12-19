import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Globe2, Lock } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { COUNTRY_PACK_META } from "@/data/country-pack-meta";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getCountryTaskCount } from "@/lib/practice-evidence.functions";
import { countryAccess, countryAccessLabel } from "@/lib/country-entitlement";
import { useCountryEntitlement } from "@/hooks/use-country-entitlement";
import { CountryPackPanel } from "@/components/CountryPackPanel";
import { CountryTasksQuiz } from "@/components/CountryTasksQuiz";

export const Route = createFileRoute("/_authenticated/country-packs")({
  head: () => ({ meta: [{ title: "حزم الدول — BMK Career Simulation" }] }),
  component: CountryPacksPage,
});

function CountryPacksPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const { entitlement } = useCountryEntitlement();
  const [code, setCode] = useState(COUNTRY_PACK_META[0].code);
  // Open on the learner's own country, unless they already picked one.
  const picked = useRef(false);
  useEffect(() => {
    if (entitlement.primaryCountryCode && !picked.current) setCode(entitlement.primaryCountryCode);
  }, [entitlement.primaryCountryCode]);
  const pack = COUNTRY_PACK_META.find((p) => p.code === code) ?? COUNTRY_PACK_META[0];
  const fetchTaskCount = useServerFn(getCountryTaskCount);
  const { data: taskCount } = useQuery({
    queryKey: ["country-task-count"],
    queryFn: () => fetchTaskCount(),
  });
  const countryTaskCount = taskCount?.count ?? 0;
  const allowed = countryAccess(entitlement, pack.code).allowed;

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-2 text-gold mb-1">
        <Globe2 className="h-6 w-6" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "حزم الدول" : "Country packs"}</h1>
      </div>
      <p className="text-cream/60 text-sm mb-6">
        {ar
          ? `${COUNTRY_PACK_META.length} دولة و${countryTaskCount} مهمة مُقيَّمة: الضرائب، الرواتب والتأمينات، العمل ونهاية الخدمة، دليل الحسابات وتقويم الإقرارات. محتوى تدريبي مرجعي مؤرَّخ — تحقق دائماً من المصدر الرسمي قبل أي تطبيق فعلي. كل الحزم متاحة مجاناً خلال الإطلاق.`
          : `${COUNTRY_PACK_META.length} countries and ${countryTaskCount} assessed tasks: tax, payroll and social insurance, labour and end-of-service, chart of accounts and filing calendar. Dated training reference — always verify against the official source before real use. Every pack is free during launch.`}
      </p>
      <div className="flex flex-wrap gap-2 mb-2" role="group" aria-label={ar ? "اختر الدولة" : "Choose a country"}>
        {COUNTRY_PACK_META.map((p) => {
          const ok = countryAccess(entitlement, p.code).allowed;
          return (
            <button key={p.code} type="button" onClick={() => { picked.current = true; setCode(p.code); }} aria-pressed={p.code === code}
              title={ar ? countryAccessLabel(entitlement, p.code).ar : countryAccessLabel(entitlement, p.code).en}
              className={`inline-flex items-center gap-1 text-xs rounded-full px-3 py-1.5 border ${p.code === code ? "bg-gold/15 border-gold/50 text-gold" : "border-border/40 text-cream/70 hover:border-gold/40"}`}>
              {!ok && <Lock className="h-3 w-3" />}
              {ar ? p.name.ar : p.name.en}
              {entitlement.primaryCountryCode === p.code ? (ar ? " · دولتك" : " · yours") : ""}
            </button>
          );
        })}
      </div>
      <CountryPackPanel code={pack.code} entitlement={entitlement} />
      {allowed && <CountryTasksQuiz countryCode={pack.code} ar={ar} />}
    </div>
  );
}
