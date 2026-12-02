/**
 * G9 S09-04..S09-11 — Financial analysis modules: pricing/profitability,
 * liquidity, investment decisions, risk management, growth strategy,
 * executive simulation, board meetings, and financial leadership.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { aiChat, type AIMessage } from "@/lib/ai-gateway.server";

export interface PricingAnalysis {
  unit_cost: number;
  suggested_price: number;
  margin_pct: number;
  break_even_units: number;
  sensitivity: Array<{ price: number; margin: number; volume_needed: number }>;
}

export interface LiquidityRatios {
  current_ratio: number;
  quick_ratio: number;
  cash_ratio: number;
  working_capital: number;
  days_cash_on_hand: number;
  assessment: string;
}

export interface InvestmentDecision {
  npv: number;
  irr: number;
  payback_months: number;
  recommendation: "accept" | "reject" | "conditional";
  rationale: string;
}

export interface RiskAssessment {
  category: string;
  likelihood: "low" | "medium" | "high";
  impact: "low" | "medium" | "high";
  score: number;
  mitigation: string;
}

export function calculatePricing(
  unitCost: number,
  fixedCosts: number,
  targetMargin: number,
  estimatedVolume: number,
): PricingAnalysis {
  const marginFactor = 1 + targetMargin / 100;
  const suggestedPrice = Math.round(unitCost * marginFactor * 100) / 100;
  const breakEvenUnits = fixedCosts > 0
    ? Math.ceil(fixedCosts / (suggestedPrice - unitCost))
    : 0;

  const sensitivity = [-20, -10, 0, 10, 20].map((delta) => {
    const price = Math.round(suggestedPrice * (1 + delta / 100) * 100) / 100;
    const margin = price > 0 ? Math.round(((price - unitCost) / price) * 10000) / 100 : 0;
    const volumeNeeded = price > unitCost ? Math.ceil(fixedCosts / (price - unitCost)) : Infinity;
    return { price, margin, volume_needed: isFinite(volumeNeeded) ? volumeNeeded : -1 };
  });

  return {
    unit_cost: unitCost,
    suggested_price: suggestedPrice,
    margin_pct: targetMargin,
    break_even_units: breakEvenUnits,
    sensitivity,
  };
}

export function calculateLiquidity(
  currentAssets: number,
  inventory: number,
  cash: number,
  currentLiabilities: number,
  dailyExpenses: number,
): LiquidityRatios {
  const cl = currentLiabilities || 1;
  const currentRatio = Math.round((currentAssets / cl) * 100) / 100;
  const quickRatio = Math.round(((currentAssets - inventory) / cl) * 100) / 100;
  const cashRatio = Math.round((cash / cl) * 100) / 100;
  const workingCapital = currentAssets - currentLiabilities;
  const daysOnHand = dailyExpenses > 0 ? Math.round(cash / dailyExpenses) : 999;

  let assessment = "Healthy";
  if (currentRatio < 1) assessment = "Critical — current liabilities exceed current assets";
  else if (currentRatio < 1.5) assessment = "Adequate but tight — monitor cash flow closely";
  else if (currentRatio > 3) assessment = "Excess liquidity — consider investment opportunities";

  return { current_ratio: currentRatio, quick_ratio: quickRatio, cash_ratio: cashRatio, working_capital: workingCapital, days_cash_on_hand: daysOnHand, assessment };
}

export function evaluateInvestment(
  initialCost: number,
  annualCashFlows: number[],
  discountRate: number,
): InvestmentDecision {
  let npv = -initialCost;
  for (let i = 0; i < annualCashFlows.length; i++) {
    npv += annualCashFlows[i] / Math.pow(1 + discountRate / 100, i + 1);
  }
  npv = Math.round(npv * 100) / 100;

  let cumulative = -initialCost;
  let paybackMonths = -1;
  for (let i = 0; i < annualCashFlows.length; i++) {
    cumulative += annualCashFlows[i];
    if (cumulative >= 0 && paybackMonths < 0) {
      const fraction = annualCashFlows[i] > 0
        ? (cumulative - annualCashFlows[i] + initialCost) / annualCashFlows[i]
        : 0;
      paybackMonths = Math.round((i + 1 - (cumulative - 0) / annualCashFlows[i]) * 12);
      break;
    }
  }
  if (paybackMonths < 0) paybackMonths = annualCashFlows.length * 12 + 1;

  // IRR approximation via bisection
  let lo = -50, hi = 200, irr = 0;
  for (let iter = 0; iter < 100; iter++) {
    const mid = (lo + hi) / 2;
    let testNpv = -initialCost;
    for (let i = 0; i < annualCashFlows.length; i++) {
      testNpv += annualCashFlows[i] / Math.pow(1 + mid / 100, i + 1);
    }
    if (testNpv > 0) lo = mid; else hi = mid;
    irr = mid;
  }
  irr = Math.round(irr * 100) / 100;

  const recommendation = npv > 0 ? "accept" : npv > -initialCost * 0.1 ? "conditional" : "reject";
  const rationale = npv > 0
    ? `Positive NPV of ${npv.toLocaleString()} suggests value creation at ${discountRate}% discount rate`
    : `Negative NPV of ${npv.toLocaleString()} indicates insufficient returns at ${discountRate}% discount rate`;

  return { npv, irr, payback_months: paybackMonths, recommendation, rationale };
}

export function assessRisks(items: Array<{
  category: string;
  likelihood: "low" | "medium" | "high";
  impact: "low" | "medium" | "high";
  mitigation: string;
}>): RiskAssessment[] {
  const scoreMap = { low: 1, medium: 2, high: 3 };
  return items.map((r) => ({
    ...r,
    score: scoreMap[r.likelihood] * scoreMap[r.impact],
  })).sort((a, b) => b.score - a.score);
}

export const generateExecutiveScenario = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    industry: z.string().min(2).max(100),
    role: z.enum(["ceo", "cfo", "coo", "cto"]),
    complexity: z.enum(["beginner", "intermediate", "advanced"]).default("intermediate"),
    lang: z.enum(["ar", "en"]).default("ar"),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const ar = data.lang === "ar";
    const messages: AIMessage[] = [
      {
        role: "system",
        content: ar
          ? `أنت محاكي أعمال. أنشئ سيناريو تنفيذي واقعي لدور ${data.role.toUpperCase()} في قطاع ${data.industry}. مستوى التعقيد: ${data.complexity}. أعد JSON يحتوي على: scenario (وصف الموقف), decisions (مصفوفة من 3 خيارات [{option, consequences, risk_level}]), metrics_to_watch (مصفوفة من 3 مؤشرات), time_pressure (ساعات المتاحة).`
          : `You are a business simulator. Create a realistic executive scenario for a ${data.role.toUpperCase()} in the ${data.industry} sector. Complexity: ${data.complexity}. Return JSON with: scenario (situation description), decisions (array of 3 options [{option, consequences, risk_level}]), metrics_to_watch (array of 3 KPIs), time_pressure (hours available).`,
      },
      { role: "user", content: `Generate the scenario now.` },
    ];
    const result = await aiChat({ messages, jsonMode: true, userId, operation: "executive_scenario" });
    return JSON.parse(result.content.match(/\{[\s\S]*\}/)?.[0] ?? "{}");
  });

export const simulateBoardMeeting = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    agenda_items: z.array(z.string().min(2).max(500)).min(1).max(10),
    company_context: z.string().min(10).max(2000),
    lang: z.enum(["ar", "en"]).default("ar"),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const ar = data.lang === "ar";
    const messages: AIMessage[] = [
      {
        role: "system",
        content: ar
          ? "أنت محاكي اجتماع مجلس إدارة. أعد محضر اجتماع مختصر بصيغة JSON يحتوي على: attendees (قائمة أعضاء), discussions (لكل بند: topic, key_points, dissenting_views, resolution), action_items (مصفوفة [{item, responsible, deadline}]), next_meeting (التاريخ المقترح)."
          : "You are a board meeting simulator. Create concise meeting minutes as JSON with: attendees (list), discussions (for each item: topic, key_points, dissenting_views, resolution), action_items (array [{item, responsible, deadline}]), next_meeting (proposed date).",
      },
      {
        role: "user",
        content: `Company: ${data.company_context}\n\nAgenda:\n${data.agenda_items.map((a, i) => `${i + 1}. ${a}`).join("\n")}`,
      },
    ];
    const result = await aiChat({ messages, jsonMode: true, userId, operation: "board_meeting" });
    return JSON.parse(result.content.match(/\{[\s\S]*\}/)?.[0] ?? "{}");
  });
