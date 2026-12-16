import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles } from "lucide-react";
import { getAiQuotaStatus } from "@/lib/ai-quota.functions";
import { AI_QUOTA_SURFACES, AI_QUOTA_SURFACE_LABELS, type AiQuotaStatus } from "@/lib/ai-quota-status";

/**
 * Remaining AI allowance for the signed-in learner. `refreshKey` re-reads it
 * after an AI call; `forceLimit` shows the limit-reached state when the
 * server has just refused a call.
 */
export function AiQuotaBadge({ ar, refreshKey = 0, forceLimit = false, detailed = false }: {
  ar: boolean; refreshKey?: number; forceLimit?: boolean; detailed?: boolean;
}) {
  const fetchStatus = useServerFn(getAiQuotaStatus);
  const [status, setStatus] = useState<AiQuotaStatus | null>(null);
  const [failed, setFailed] = useState(false);
  const load = useCallback(() => {
    fetchStatus().then((s) => { setStatus(s); setFailed(false); }).catch(() => setFailed(true));
  }, [fetchStatus]);
  useEffect(load, [load, refreshKey]);

  const limitReached = forceLimit || !!status?.limitReached;
  return (
    <div className="text-xs" data-testid="ai-quota">
      <div className={`inline-flex flex-wrap items-center gap-1.5 rounded-full border px-3 py-1 ${limitReached ? "border-destructive/50 text-destructive" : "border-border text-muted-foreground"}`}>
        <Sparkles className="h-3.5 w-3.5 shrink-0" />
        {status
          ? <span>{ar ? `المتبقي اليوم: ${limitReached ? 0 : status.remainingToday} من ${status.dailyLimit} طلب ذكاء اصطناعي` : `AI requests left today: ${limitReached ? 0 : status.remainingToday} of ${status.dailyLimit}`}</span>
          : <span>{failed ? (ar ? "تعذّر قراءة رصيد الذكاء الاصطناعي الآن" : "AI allowance unavailable right now") : (ar ? "جارٍ قراءة رصيد الذكاء الاصطناعي…" : "Reading AI allowance…")}</span>}
        <span className="opacity-70">· {ar ? "مدعوم بالذكاء الاصطناعي" : "Powered by AI"}</span>
      </div>
      {limitReached && (
        <div role="alert" className="mt-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 leading-relaxed text-foreground">
          <p className="font-medium">{ar ? "وصلت إلى حد اليوم من طلبات الذكاء الاصطناعي." : "You have reached today's AI request limit."}</p>
          <p className="mt-1 text-muted-foreground">
            {ar
              ? "يتجدد الحد غداً. حتى ذلك الحين تعمل كل التدريبات غير المعتمدة على الذكاء الاصطناعي (مهام Excel والبريد، مهام الدول، المحاكيات، الاجتماعات). الخطط المدفوعة ذات الحدود الأعلى لم تُفتح بعد، ولا يُطلب منك أي دفع الآن."
              : "The limit resets tomorrow. Until then every non-AI practice still works (Excel and email tasks, country tasks, simulators, meetings). Paid plans with higher limits are not open yet, and no payment is requested now."}
          </p>
          <p className="mt-2 flex flex-wrap gap-3">
            <Link to="/office-skills" className="underline">{ar ? "تدريبات بلا ذكاء اصطناعي" : "Practice without AI"}</Link>
            <Link to="/pricing" className="underline">{ar ? "الخطط القادمة" : "Upcoming plans"}</Link>
          </p>
        </div>
      )}
      {detailed && status && (
        <div className="mt-2 text-muted-foreground">
          <p>{ar ? "استخدام اليوم حسب الأداة: " : "Today's use by tool: "}
            {AI_QUOTA_SURFACES.filter((s) => s !== "other" || status.bySurface.other > 0)
              .map((s) => `${ar ? AI_QUOTA_SURFACE_LABELS[s].ar : AI_QUOTA_SURFACE_LABELS[s].en} ${status.bySurface[s]}`).join(" · ")}
          </p>
          <p className="mt-1">
            {ar
              ? `هذا الشهر: ${status.usedThisMonth} طلباً. خطة الإطلاق مجانية؛ الرصيد الشهري المخطط (${status.plannedMonthlyCredits}) غير مفعّل حتى إطلاق الاشتراكات.`
              : `This month: ${status.usedThisMonth} requests. The launch plan is free; the planned monthly allowance (${status.plannedMonthlyCredits}) is not enforced until subscriptions launch.`}
          </p>
        </div>
      )}
    </div>
  );
}
