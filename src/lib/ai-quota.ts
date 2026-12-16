// BMK AI quota model: per-user monthly AI credits bundled in subscription.
// 1 credit = 1 standard tutor message (~2k in / 500 out tokens on cheap tier).
// Premium reasoning / long document = 5 credits. Voice minute = 3. Image = 2.
export type AiTier = "free_launch" | "starter" | "professional" | "premium" | "institutional";
export interface AiPlan { tier: AiTier; monthlyCredits: number; dailyFairUse: number; priceUsdMonthly: number; topUpUsdPer1000: number; }
export const AI_PLANS: AiPlan[] = [
  { tier: "free_launch", monthlyCredits: 100, dailyFairUse: 20, priceUsdMonthly: 0, topUpUsdPer1000: 0 },
  { tier: "starter", monthlyCredits: 500, dailyFairUse: 60, priceUsdMonthly: 9, topUpUsdPer1000: 3 },
  { tier: "professional", monthlyCredits: 2000, dailyFairUse: 200, priceUsdMonthly: 19, topUpUsdPer1000: 2.5 },
  { tier: "premium", monthlyCredits: 6000, dailyFairUse: 500, priceUsdMonthly: 39, topUpUsdPer1000: 2 },
  { tier: "institutional", monthlyCredits: 2000, dailyFairUse: 200, priceUsdMonthly: 12, topUpUsdPer1000: 1.5 },
];
export const CREDIT_COST = { standardMessage: 1, premiumReasoning: 5, voiceMinute: 3, image: 2, documentReview: 10 } as const;
// Provider routing: free tiers first, then contracted cheap, premium last.
export const PROVIDER_ROUTING = ["gemini_free","groq_free","openrouter_free","cerebras_free","gemini_flash_lite_paid","llama_hosted_paid","premium_paid"] as const;
// Cost model USD per credit at contracted cheap tier (~$0.15-0.40/1M blended, 2.5k tokens/msg)
export const COST_PER_CREDIT_USD = 0.001;
export function planFor(tier: AiTier): AiPlan { return AI_PLANS.find(p=>p.tier===tier)!; }
export function monthlyAiCostUsd(tier: AiTier, utilisation=0.5): number {
  return +(planFor(tier).monthlyCredits * utilisation * COST_PER_CREDIT_USD).toFixed(3);
}
export function canSpend(usedThisMonth:number, usedToday:number, tier:AiTier, cost:number, topUpBalance=0): boolean {
  const p = planFor(tier);
  return usedToday + cost <= p.dailyFairUse && usedThisMonth + cost <= p.monthlyCredits + topUpBalance;
}
// Institutional pool: seats * per-seat credits, shared, admin cap per user optional.
export function institutionalPool(seats:number, perSeat=2000): number { return seats * perSeat; }
// Trademark guardrail: never claim Powered by Meta AI without written Meta agreement.
export const AI_BRANDING = {
  forbiddenWithoutAgreement: ["Powered by Meta AI","Meta AI partner","Official Meta AI platform"],
  safeWordingAr: "مدعوم بنماذج ذكاء اصطناعي متقدمة",
  safeWordingEn: "Powered by advanced AI models",
} as const;
