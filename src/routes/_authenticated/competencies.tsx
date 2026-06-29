import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";

export const Route = createFileRoute("/_authenticated/competencies")({
  component: CompetenciesPage,
});

type Row = {
  id: string;
  competency_id: string;
  current_level: number;
  evidence_count: number;
  accuracy_score: number | null;
  competencies: { code: string; name_en: string; name_ar: string; category: string } | null;
};

function CompetenciesPage() {
  const { lang } = useLang(); const ar = lang === "ar";
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { (async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { data } = await supabase
      .from("user_competency_scores")
      .select("id,competency_id,current_level,evidence_count,accuracy_score, competencies(code,name_en,name_ar,category)")
      .eq("user_id", u.user.id);
    setRows((data ?? []) as unknown as Row[]);
    setLoading(false);
  })(); }, []);

  const radar = useMemo(() => buildRadar(rows), [rows]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl text-cream mb-1">{ar ? "ملف الكفاءات" : "Competency Profile"}</h1>
      <p className="text-cream/60 text-sm mb-6">{ar ? "قياس مستوياتك المهنية مدعوماً بالأدلة من المهام والتقييمات." : "Your evidence-based competency levels across all professional domains."}</p>

      {loading ? <div className="text-cream/50 text-sm">…</div> : rows.length === 0 ? (
        <div className="rounded-xl border border-border/40 bg-card/40 p-8 text-center text-cream/60">
          {ar ? "لا توجد كفاءات مسجلة بعد. أكمل المهام والمقابلات لبناء ملفك." : "No competencies recorded yet. Complete tasks and interviews to build your profile."}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          <RadarChart data={radar} ar={ar} />
          <div className="rounded-xl border border-gold/30 bg-card/40 p-5">
            <h2 className="font-display text-cream mb-3">{ar ? "تفاصيل" : "Details"}</h2>
            <ul className="space-y-2 text-sm">
              {rows.map((r) => (
                <li key={r.id} className="flex justify-between items-center border-b border-border/20 pb-2">
                  <div>
                    <div className="text-cream">{ar ? r.competencies?.name_ar : r.competencies?.name_en}</div>
                    <div className="text-cream/50 text-xs">{r.competencies?.category} · {r.evidence_count} {ar ? "دليل" : "evidence"}</div>
                  </div>
                  <div className="text-gold font-mono">L{r.current_level}/5</div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

type RadarPoint = { label: string; value: number };
function buildRadar(rows: Row[]): RadarPoint[] {
  const groups = new Map<string, number[]>();
  rows.forEach((r) => {
    const cat = r.competencies?.category || "General";
    if (!groups.has(cat)) groups.set(cat, []);
    groups.get(cat)!.push(r.current_level || 0);
  });
  return Array.from(groups.entries()).map(([k, v]) => ({ label: k, value: v.reduce((s, x) => s + x, 0) / v.length }));
}

function RadarChart({ data, ar }: { data: RadarPoint[]; ar: boolean }) {
  const size = 320; const cx = size / 2; const cy = size / 2; const r = 120;
  const n = Math.max(data.length, 3);
  const points = data.map((d, i) => {
    const ang = (Math.PI * 2 * i) / n - Math.PI / 2;
    const v = Math.min(5, Math.max(0, d.value)) / 5;
    return { x: cx + Math.cos(ang) * r * v, y: cy + Math.sin(ang) * r * v, lx: cx + Math.cos(ang) * (r + 20), ly: cy + Math.sin(ang) * (r + 20), label: d.label };
  });
  const poly = points.map((p) => `${p.x},${p.y}`).join(" ");
  return (
    <div className="rounded-xl border border-gold/30 bg-card/40 p-5">
      <h2 className="font-display text-cream mb-3">{ar ? "خريطة الكفاءات" : "Competency Radar"}</h2>
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-auto">
        {[0.2, 0.4, 0.6, 0.8, 1].map((f) => <circle key={f} cx={cx} cy={cy} r={r * f} fill="none" stroke="rgba(212,175,55,0.15)" />)}
        <polygon points={poly} fill="rgba(212,175,55,0.25)" stroke="rgb(212,175,55)" strokeWidth="2" />
        {points.map((p, i) => (<g key={i}>
          <circle cx={p.x} cy={p.y} r="3" fill="rgb(212,175,55)" />
          <text x={p.lx} y={p.ly} textAnchor="middle" className="fill-cream/80" fontSize="10">{p.label}</text>
        </g>))}
      </svg>
    </div>
  );
}
