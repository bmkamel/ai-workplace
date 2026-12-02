import { useLang } from "@/i18n/LanguageProvider";
import { Progress } from "@/components/ui/progress";
import { Link } from "@tanstack/react-router";
import { UserCircle } from "lucide-react";

type Props = {
  profile: {
    full_name: string | null;
    avatar_url: string | null;
    professional_title: string | null;
    country: string | null;
  } | null;
  onboardingDone: boolean | null;
};

const FIELDS = [
  { key: "full_name",          ar: "الاسم الكامل",    en: "Full name" },
  { key: "professional_title", ar: "المسمى المهني",    en: "Professional title" },
  { key: "country",            ar: "الدولة",           en: "Country" },
  { key: "avatar_url",         ar: "صورة الملف الشخصي", en: "Profile photo" },
] as const;

export function ProfileCompletionBar({ profile, onboardingDone }: Props) {
  const { lang } = useLang();
  const ar = lang === "ar";

  if (!profile) return null;

  const checks = [
    ...FIELDS.map((f) => ({
      done: !!profile[f.key],
      label: ar ? f.ar : f.en,
    })),
    { done: !!onboardingDone, label: ar ? "الإعداد الأولي" : "Onboarding" },
  ];

  const done = checks.filter((c) => c.done).length;
  const total = checks.length;
  const pct = Math.round((done / total) * 100);

  if (pct >= 100) return null;

  const missing = checks.filter((c) => !c.done).map((c) => c.label);

  return (
    <div className="mb-8 rounded-xl border border-gold/20 bg-card/40 p-4" dir={ar ? "rtl" : "ltr"}>
      <div className="flex items-center gap-3 mb-2">
        <UserCircle className="h-5 w-5 text-gold shrink-0" />
        <span className="text-sm font-semibold text-cream">
          {ar ? "اكتمال الملف الشخصي" : "Profile completion"} — {pct}%
        </span>
      </div>
      <Progress value={pct} className="h-2 mb-2" />
      <p className="text-xs text-cream/60">
        {ar ? "ينقصك: " : "Missing: "}
        {missing.join(ar ? "، " : ", ")}
      </p>
    </div>
  );
}
