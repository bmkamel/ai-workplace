/**
 * G11 S11-01/02/03/04 — Launch configuration: free launch, free tier,
 * pro plans, and institutional licenses.
 * Runtime config for pricing tiers — no actual payment processing.
 */

export type PlanTier = "free" | "pro" | "institution";

export interface PlanConfig {
  tier: PlanTier;
  name_en: string;
  name_ar: string;
  price_monthly_usd: number;
  features_en: string[];
  features_ar: string[];
  limits: {
    ai_calls_per_day: number;
    workspace_sessions: number;
    academy_access: "basic" | "full";
    certificates: boolean;
    custom_company: boolean;
    priority_support: boolean;
  };
}

export const PLANS: PlanConfig[] = [
  {
    tier: "free",
    name_en: "Free",
    name_ar: "مجاني",
    price_monthly_usd: 0,
    features_en: [
      "Basic academy access (IFRS & IPSAS foundations)",
      "5 AI interactions per day",
      "Virtual workplace sessions",
      "Basic certificates",
    ],
    features_ar: [
      "وصول أساسي للأكاديمية (أساسيات IFRS و IPSAS)",
      "5 تفاعلات ذكاء اصطناعي يومياً",
      "جلسات مكتب افتراضي",
      "شهادات أساسية",
    ],
    limits: {
      ai_calls_per_day: 5,
      workspace_sessions: 3,
      academy_access: "basic",
      certificates: true,
      custom_company: false,
      priority_support: false,
    },
  },
  {
    tier: "pro",
    name_en: "Professional",
    name_ar: "احترافي",
    price_monthly_usd: 29,
    features_en: [
      "Full academy access (all ANFA levels)",
      "Unlimited AI interactions",
      "Custom virtual companies",
      "Advanced certificates with verification",
      "Financial analysis tools",
      "Priority support",
    ],
    features_ar: [
      "وصول كامل للأكاديمية (جميع مستويات ANFA)",
      "تفاعلات ذكاء اصطناعي غير محدودة",
      "شركات افتراضية مخصصة",
      "شهادات متقدمة مع التحقق",
      "أدوات التحليل المالي",
      "دعم أولوية",
    ],
    limits: {
      ai_calls_per_day: 999,
      workspace_sessions: 999,
      academy_access: "full",
      certificates: true,
      custom_company: true,
      priority_support: true,
    },
  },
  {
    tier: "institution",
    name_en: "Institution",
    name_ar: "مؤسسي",
    price_monthly_usd: 0, // custom pricing
    features_en: [
      "Everything in Professional",
      "Bulk enrollment",
      "Custom curricula",
      "Impact reporting",
      "Dedicated support",
      "API access",
    ],
    features_ar: [
      "كل مميزات الاحترافي",
      "تسجيل جماعي",
      "مناهج مخصصة",
      "تقارير الأثر",
      "دعم مخصص",
      "واجهة برمجة",
    ],
    limits: {
      ai_calls_per_day: 999,
      workspace_sessions: 999,
      academy_access: "full",
      certificates: true,
      custom_company: true,
      priority_support: true,
    },
  },
];

export function getPlan(tier: PlanTier): PlanConfig {
  return PLANS.find((p) => p.tier === tier) ?? PLANS[0];
}

export function isFeatureAvailable(tier: PlanTier, feature: keyof PlanConfig["limits"]): boolean {
  const plan = getPlan(tier);
  const val = plan.limits[feature];
  if (typeof val === "boolean") return val;
  if (typeof val === "number") return val > 0;
  return val === "full";
}

export function getUserTier(_metadata: Record<string, unknown>): PlanTier {
  const tier = _metadata?.plan_tier;
  if (tier === "pro" || tier === "institution") return tier;
  return "free";
}
