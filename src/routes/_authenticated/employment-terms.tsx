import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { FileText, Clock, MinusCircle, ShoppingBag, TrendingUp } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { listShopItems } from "@/lib/points-shop.functions";

export const Route = createFileRoute("/_authenticated/employment-terms")({
  head: () => ({ meta: [{ title: "قانون العمل — BMK" }] }),
  component: EmploymentTermsPage,
});

const DEDUCTIONS = [
  { reason: "absence_deduction", amount: 50, label_ar: "غياب يوم عمل كامل", label_en: "Full-day absence" },
  { reason: "incomplete_task_deduction", amount: 20, label_ar: "عدم إكمال مهمة ضمن الوقت المحدد", label_en: "Task not completed on time" },
  { reason: "meeting_absence_deduction", amount: 15, label_ar: "التغيّب عن اجتماع/ورشة", label_en: "Missing a scheduled meeting/workshop" },
];

const PROMOTION = [
  { level_ar: "مبتدئ", level_en: "Junior", need_ar: "500 نقطة + 5 مهام مقبولة", need_en: "500 pts + 5 approved tasks" },
  { level_ar: "متوسط", level_en: "Mid", need_ar: "2000 نقطة + 20 مهمة + شهادة أكاديمية واحدة", need_en: "2000 pts + 20 tasks + 1 academy cert" },
  { level_ar: "أول", level_en: "Senior", need_ar: "5000 نقطة + 50 مهمة + شهادتان + متوسط أداء 80+", need_en: "5000 pts + 50 tasks + 2 certs + avg score 80+" },
];

type Item = { id: string; name_ar: string; name_en: string; cost_points: number };

function EmploymentTermsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const listFn = useServerFn(listShopItems);
  const [shopItems, setShopItems] = useState<Item[]>([]);
  useEffect(() => { void (async () => setShopItems((await listFn({})) as Item[]))(); }, [listFn]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="flex items-center gap-3 mb-6">
        <FileText className="h-7 w-7 text-gold" />
        <div>
          <h1 className="font-display text-2xl text-cream">{ar ? "قانون العمل والالتزامات" : "Employment Terms"}</h1>
          <p className="text-cream/60 text-sm">{ar ? "شفافية كاملة لالتزاماتك وحقوقك داخل المكتب الافتراضي." : "Full transparency on your obligations and rights inside the virtual workplace."}</p>
        </div>
      </div>

      <section className="rounded-xl border border-border/40 bg-card/40 p-5 mb-4">
        <h2 className="font-display text-lg text-cream inline-flex items-center gap-2 mb-3"><Clock className="h-5 w-5 text-gold" /> {ar ? "ساعات الالتزام اليومية" : "Daily commitment"}</h2>
        <p className="text-cream/80 text-sm leading-relaxed">
          {ar ? "الحد الأدنى المتوقع: مهمة واحدة مكتملة على الأقل يومياً خلال أيام العمل (الأحد – الخميس)، بمتوسط 30–60 دقيقة تفاعل مع منصات ERP والمساعد الذكي. الحضور خلال آخر 24 ساعة يحتسب في مؤشر الالتزام."
            : "Minimum expected: at least one completed task per working day (Sun–Thu), averaging 30–60 minutes of ERP/AI-assistant interaction. Any activity in the last 24h counts toward your attendance streak."}
        </p>
      </section>

      <section className="rounded-xl border border-border/40 bg-card/40 p-5 mb-4">
        <h2 className="font-display text-lg text-cream inline-flex items-center gap-2 mb-3"><MinusCircle className="h-5 w-5 text-red-400" /> {ar ? "جدول الخصومات" : "Deduction schedule"}</h2>
        <div className="divide-y divide-border/30">
          {DEDUCTIONS.map((d) => (
            <div key={d.reason} className="flex items-center justify-between py-2 text-sm">
              <span className="text-cream/80">{ar ? d.label_ar : d.label_en}</span>
              <span className="text-red-300 font-bold">−{d.amount} {ar ? "نقطة" : "pts"}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-border/40 bg-card/40 p-5 mb-4">
        <h2 className="font-display text-lg text-cream inline-flex items-center gap-2 mb-3"><ShoppingBag className="h-5 w-5 text-gold" /> {ar ? "أسعار متجر النقاط" : "Points shop prices"}</h2>
        <div className="divide-y divide-border/30">
          {shopItems.map((it) => (
            <div key={it.id} className="flex items-center justify-between py-2 text-sm">
              <span className="text-cream/80">{ar ? it.name_ar : it.name_en}</span>
              <span className="text-gold font-bold">{it.cost_points} {ar ? "نقطة" : "pts"}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-border/40 bg-card/40 p-5">
        <h2 className="font-display text-lg text-cream inline-flex items-center gap-2 mb-3"><TrendingUp className="h-5 w-5 text-emerald-400" /> {ar ? "شروط الترقية" : "Promotion criteria"}</h2>
        <div className="divide-y divide-border/30">
          {PROMOTION.map((p) => (
            <div key={p.level_en} className="flex items-center justify-between py-2 text-sm">
              <span className="text-cream font-semibold">{ar ? p.level_ar : p.level_en}</span>
              <span className="text-cream/70 text-xs">{ar ? p.need_ar : p.need_en}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
