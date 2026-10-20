import { useLang } from "@/i18n/LanguageProvider";
import { CRITERIA } from "@/constants/criteria";

export const CriteriaList = () => {
  const { lang } = useLang();
  const currentLang = lang === "en" ? "en" : "ar";

  return (
    <div className="grid gap-4 p-4" dir={currentLang === "ar" ? "rtl" : "ltr"}>
      {CRITERIA.map((criterion) => (
        <div key={criterion.id} className="rounded-lg border border-border bg-card p-4 shadow-sm">
          <h3 className="text-lg font-bold">{criterion.label[currentLang]}</h3>
        </div>
      ))}
    </div>
  );
};
