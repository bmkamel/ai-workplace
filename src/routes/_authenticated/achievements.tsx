import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { Trophy } from "lucide-react";

export const Route = createFileRoute("/_authenticated/achievements")({
  head: () => ({ meta: [{ title: "إنجازاتي — BMK" }] }),
  component: AchievementsPage,
});

type AchType = { code: string; name_en: string; name_ar: string; category: string; unit: string };
type AchRow = { achievement_code: string; amount: number };

function AchievementsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [types, setTypes] = useState<AchType[]>([]);
  const [totals, setTotals] = useState<Record<string, number>>({});

  useEffect(() => {
    (async () => {
      const { data: t } = await supabase.from("achievement_types").select("*").order("category");
      setTypes((t ?? []) as AchType[]);
      const { data: rows } = await supabase.from("user_achievements").select("achievement_code, amount");
      const sums: Record<string, number> = {};
      ((rows ?? []) as AchRow[]).forEach((r) => { sums[r.achievement_code] = (sums[r.achievement_code] ?? 0) + Number(r.amount); });
      setTotals(sums);
    })();
  }, []);

  const byCategory = types.reduce<Record<string, AchType[]>>((acc, t) => {
    (acc[t.category] ??= []).push(t); return acc;
  }, {});

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Trophy className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "إنجازاتي القائمة على الأدلة" : "Evidence-Based Achievements"}</h1>
      </div>
      <p className="text-cream/70 text-sm mb-8">
        {ar ? "كل إنجاز موثق ببيانات حقيقية من نشاطك داخل المنصة — لا شهادات تقليدية." : "Every achievement is backed by real activity in BMK — no traditional certificates."}
      </p>

      {Object.entries(byCategory).map(([cat, list]) => (
        <div key={cat} className="mb-8">
          <h2 className="text-sm uppercase tracking-wider text-gold mb-3">{cat}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {list.map((t) => {
              const v = totals[t.code] ?? 0;
              return (
                <div key={t.code} className="rounded-xl border border-border/40 bg-card/40 p-4">
                  <div className="text-sm text-cream/70">{ar ? t.name_ar : t.name_en}</div>
                  <div className="font-display text-3xl text-gold mt-1">{v}</div>
                  <div className="text-xs text-cream/50">{t.unit}</div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
