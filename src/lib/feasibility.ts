/**
 * G9 S09-02/03 — Feasibility study and business plan generators.
 * AI-assisted structured output for entrepreneurship simulation.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { aiChat, type AIMessage } from "@/lib/ai-gateway.server";

export interface FeasibilityStudy {
  businessName: string;
  sector: string;
  marketAnalysis: { size_estimate: string; growth_rate: string; competitors: string; opportunity: string };
  financialProjections: { startup_costs: string; monthly_expenses: string; break_even_months: string; year1_revenue: string; year1_profit: string };
  riskAssessment: { risks: Array<{ risk: string; likelihood: string; mitigation: string }> };
  recommendation: { viable: boolean; score: number; summary_en: string; summary_ar: string };
}

export interface BusinessPlan {
  executiveSummary: string;
  marketAnalysis: string;
  operationsPlan: string;
  financialPlan: string;
  fundingStrategy: string;
  milestones: Array<{ month: number; milestone: string }>;
}

export const generateFeasibilityStudy = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    businessName: z.string().trim().min(2).max(200),
    sector: z.string().trim().min(2).max(100),
    investment: z.number().min(1000).max(100000000),
    targetMarket: z.string().trim().min(2).max(500),
    lang: z.enum(["ar", "en"]).default("ar"),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const ar = data.lang === "ar";

    const messages: AIMessage[] = [
      {
        role: "system",
        content: ar
          ? "أنت مستشار أعمال متخصص في دراسات الجدوى. أعد دراسة جدوى مختصرة بصيغة JSON تتضمن: marketAnalysis (size_estimate, growth_rate, competitors, opportunity), financialProjections (startup_costs, monthly_expenses, break_even_months, year1_revenue, year1_profit), riskAssessment (risks: [{risk, likelihood, mitigation}]), recommendation (viable: bool, score: 0-100, summary_ar). استخدم أرقاماً واقعية للقطاع. أجب بالعربية."
          : "You are a business consultant specialized in feasibility studies. Create a concise feasibility study as JSON with: marketAnalysis (size_estimate, growth_rate, competitors, opportunity), financialProjections (startup_costs, monthly_expenses, break_even_months, year1_revenue, year1_profit), riskAssessment (risks: [{risk, likelihood, mitigation}]), recommendation (viable: bool, score: 0-100, summary_en). Use realistic numbers for the sector.",
      },
      {
        role: "user",
        content: `Business: ${data.businessName}\nSector: ${data.sector}\nInvestment: $${data.investment.toLocaleString()}\nTarget Market: ${data.targetMarket}`,
      },
    ];

    const result = await aiChat({ messages, jsonMode: true, userId, operation: "feasibility_study" });
    const parsed = JSON.parse(result.content.match(/\{[\s\S]*\}/)?.[0] ?? "{}");

    return {
      businessName: data.businessName,
      sector: data.sector,
      ...parsed,
    } as FeasibilityStudy;
  });

export const generateBusinessPlan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    businessName: z.string().trim().min(2).max(200),
    sector: z.string().trim().min(2).max(100),
    investment: z.number().min(1000).max(100000000),
    targetMarket: z.string().trim().min(2).max(500),
    teamSize: z.number().min(1).max(10000).default(5),
    lang: z.enum(["ar", "en"]).default("ar"),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const ar = data.lang === "ar";

    const messages: AIMessage[] = [
      {
        role: "system",
        content: ar
          ? "أنت مستشار استراتيجي. أعد خطة عمل مختصرة بصيغة JSON تتضمن: executiveSummary, marketAnalysis, operationsPlan, financialPlan, fundingStrategy (كل منها نص مختصر 2-3 فقرات), milestones (مصفوفة [{month, milestone}] لأهم 6 مراحل في السنة الأولى). أجب بالعربية."
          : "You are a strategy consultant. Create a concise business plan as JSON with: executiveSummary, marketAnalysis, operationsPlan, financialPlan, fundingStrategy (each 2-3 paragraphs), milestones (array [{month, milestone}] for the top 6 milestones in year 1).",
      },
      {
        role: "user",
        content: `Business: ${data.businessName}\nSector: ${data.sector}\nInvestment: $${data.investment.toLocaleString()}\nTarget Market: ${data.targetMarket}\nTeam Size: ${data.teamSize}`,
      },
    ];

    const result = await aiChat({ messages, jsonMode: true, userId, operation: "business_plan" });
    return JSON.parse(result.content.match(/\{[\s\S]*\}/)?.[0] ?? "{}") as BusinessPlan;
  });
