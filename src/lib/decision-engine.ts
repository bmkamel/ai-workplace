/**
 * G5 S05-10 — Decision impact engine: evaluates learner decisions and
 * calculates their effect on virtual company KPIs.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type KpiName = "revenue" | "profit_margin" | "cash_flow" | "employee_satisfaction" | "audit_score" | "compliance_rating";

export interface KpiChange {
  kpi: KpiName;
  delta: number;
  previous: number;
  current: number;
}

export interface DecisionResult {
  kpiChanges: KpiChange[];
  narrative_en: string;
  narrative_ar: string;
  risk_level: "low" | "medium" | "high";
}

type DecisionType =
  | "approve_expense"
  | "reject_expense"
  | "hire_employee"
  | "defer_payment"
  | "accept_discount"
  | "invest_training"
  | "cut_budget"
  | "expand_operations"
  | "early_payment"
  | "delay_audit_response";

interface DecisionRule {
  effects: Partial<Record<KpiName, number>>;
  risk: "low" | "medium" | "high";
  narrative_en: string;
  narrative_ar: string;
}

const RULES: Record<DecisionType, DecisionRule> = {
  approve_expense: { effects: { cash_flow: -3, revenue: 1, employee_satisfaction: 2 }, risk: "low", narrative_en: "Approving the expense improved morale but reduced short-term cash flow.", narrative_ar: "الموافقة على المصروف حسّنت الروح المعنوية لكنها قللت التدفق النقدي قصير الأجل." },
  reject_expense: { effects: { cash_flow: 2, employee_satisfaction: -4 }, risk: "low", narrative_en: "Rejecting the expense preserved cash but hurt team satisfaction.", narrative_ar: "رفض المصروف حافظ على النقد لكنه أثّر سلباً على رضا الفريق." },
  hire_employee: { effects: { revenue: 5, cash_flow: -8, employee_satisfaction: 3, profit_margin: -2 }, risk: "medium", narrative_en: "New hire will boost capacity but increases fixed costs.", narrative_ar: "التوظيف الجديد سيزيد الطاقة الإنتاجية لكنه يرفع التكاليف الثابتة." },
  defer_payment: { effects: { cash_flow: 5, audit_score: -3, compliance_rating: -2 }, risk: "medium", narrative_en: "Deferring payment improved liquidity but raised audit concerns.", narrative_ar: "تأجيل الدفع حسّن السيولة لكن أثار مخاوف التدقيق." },
  accept_discount: { effects: { profit_margin: 3, cash_flow: -5, revenue: 2 }, risk: "low", narrative_en: "Taking the early payment discount improved margins.", narrative_ar: "الاستفادة من خصم الدفع المبكر حسّنت الهوامش." },
  invest_training: { effects: { employee_satisfaction: 8, cash_flow: -4, audit_score: 2 }, risk: "low", narrative_en: "Training investment raised competency and compliance readiness.", narrative_ar: "الاستثمار في التدريب رفع الكفاءة والجاهزية للامتثال." },
  cut_budget: { effects: { profit_margin: 5, employee_satisfaction: -6, revenue: -3 }, risk: "high", narrative_en: "Budget cuts improved margins but risk long-term revenue decline.", narrative_ar: "تخفيض الميزانية حسّن الهوامش لكنه يهدد الإيرادات طويلة الأجل." },
  expand_operations: { effects: { revenue: 10, cash_flow: -12, profit_margin: -3, employee_satisfaction: 4 }, risk: "high", narrative_en: "Expansion opens new revenue streams but strains cash reserves.", narrative_ar: "التوسع يفتح مصادر إيرادات جديدة لكنه يضغط على الاحتياطيات النقدية." },
  early_payment: { effects: { cash_flow: -4, audit_score: 3, compliance_rating: 2, profit_margin: 1 }, risk: "low", narrative_en: "Paying early captured the discount and strengthened supplier relationships.", narrative_ar: "الدفع المبكر استفاد من الخصم وعزز العلاقة مع الموردين." },
  delay_audit_response: { effects: { audit_score: -8, compliance_rating: -5 }, risk: "high", narrative_en: "Delaying audit response significantly increased compliance risk.", narrative_ar: "تأخير الاستجابة للتدقيق زاد مخاطر الامتثال بشكل كبير." },
};

const DEFAULT_KPIS: Record<KpiName, number> = {
  revenue: 50, profit_margin: 50, cash_flow: 50,
  employee_satisfaction: 50, audit_score: 50, compliance_rating: 50,
};

function clamp(v: number): number { return Math.max(0, Math.min(100, v)); }

export const evaluateDecision = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    sessionId: z.string().uuid(),
    decisionType: z.string(),
    context: z.string().max(2000).optional(),
  }).parse(d))
  .handler(async ({ data, context: ctx }) => {
    const { supabase, userId } = ctx;

    const { data: session } = await supabase
      .from("workspace_sessions")
      .select("id, metadata")
      .eq("id", data.sessionId)
      .eq("user_id", userId)
      .single();
    if (!session) throw new Error("Session not found");

    const meta = (session.metadata ?? {}) as Record<string, unknown>;
    const currentKpis = (meta.kpis ?? DEFAULT_KPIS) as Record<KpiName, number>;
    const rule = RULES[data.decisionType as DecisionType];
    if (!rule) throw new Error("Unknown decision type");

    const changes: KpiChange[] = [];
    const newKpis = { ...currentKpis };
    for (const [kpi, delta] of Object.entries(rule.effects)) {
      const k = kpi as KpiName;
      const prev = currentKpis[k] ?? 50;
      const cur = clamp(prev + delta);
      newKpis[k] = cur;
      changes.push({ kpi: k, delta, previous: prev, current: cur });
    }

    await supabase.from("workspace_sessions")
      .update({ metadata: { ...meta, kpis: newKpis } })
      .eq("id", session.id);

    return {
      kpiChanges: changes,
      narrative_en: rule.narrative_en,
      narrative_ar: rule.narrative_ar,
      risk_level: rule.risk,
    } satisfies DecisionResult;
  });
