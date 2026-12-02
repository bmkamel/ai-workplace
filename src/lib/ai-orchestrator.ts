/**
 * AI Orchestrator — multi-step planning and agent routing for complex requests.
 * Routes requests to domain-specific handlers (accounting, HR, general) and
 * coordinates multi-step tasks by decomposing them into sub-tasks.
 */

export type AgentDomain = "accounting" | "hr" | "erp" | "general";

export type SubTask = {
  id: number;
  domain: AgentDomain;
  description: string;
  dependsOn: number[];
  status: "pending" | "running" | "done" | "failed";
  result?: string;
};

export type OrchestrationPlan = {
  intent: string;
  domain: AgentDomain;
  subTasks: SubTask[];
  requiresMultiStep: boolean;
};

const DOMAIN_KEYWORDS: Record<AgentDomain, string[]> = {
  accounting: [
    "journal", "ledger", "trial balance", "financial statement", "invoice",
    "debit", "credit", "posting", "reconciliation", "depreciation",
    "asset", "liability", "equity", "revenue", "expense", "tax", "vat",
    "ifrs", "ipsas", "gaap", "coa", "chart of accounts", "closing",
    "قيد", "ميزان", "دفتر", "فاتورة", "مدين", "دائن", "ترحيل",
    "إهلاك", "أصول", "التزامات", "إيرادات", "مصروفات", "ضريبة",
  ],
  hr: [
    "employee", "salary", "payroll", "performance", "review", "hire",
    "interview", "cv", "resume", "promotion", "competency", "onboarding",
    "موظف", "راتب", "أداء", "تقييم", "توظيف", "مقابلة", "سيرة ذاتية",
    "ترقية", "كفاءة",
  ],
  erp: [
    "sap", "oracle", "dynamics", "netsuite", "odoo", "quickbooks",
    "workday", "sage", "fb60", "fb70", "migo", "me21n",
  ],
  general: [],
};

export function classifyDomain(text: string): AgentDomain {
  const lower = text.toLowerCase();
  const scores: Record<AgentDomain, number> = { accounting: 0, hr: 0, erp: 0, general: 0 };
  for (const [domain, keywords] of Object.entries(DOMAIN_KEYWORDS) as [AgentDomain, string[]][]) {
    for (const kw of keywords) {
      if (lower.includes(kw)) scores[domain] += kw.length;
    }
  }
  const best = (Object.entries(scores) as [AgentDomain, number][])
    .filter(([d]) => d !== "general")
    .sort((a, b) => b[1] - a[1])[0];
  return best && best[1] > 0 ? best[0] : "general";
}

export function estimateComplexity(text: string): "simple" | "moderate" | "complex" {
  const wordCount = text.split(/\s+/).length;
  const hasMultipleQuestions = (text.match(/[?؟]/g) ?? []).length > 1;
  const hasComparison = /compar|مقارن|versus|vs\b|بين/i.test(text);
  const hasAnalysis = /analyz|تحليل|assess|تقييم|evaluat|review|مراجع/i.test(text);

  if (wordCount > 100 || (hasMultipleQuestions && hasAnalysis)) return "complex";
  if (hasComparison || hasAnalysis || wordCount > 40) return "moderate";
  return "simple";
}

export function buildPlan(request: string): OrchestrationPlan {
  const domain = classifyDomain(request);
  const complexity = estimateComplexity(request);

  if (complexity === "simple") {
    return {
      intent: request.slice(0, 200),
      domain,
      requiresMultiStep: false,
      subTasks: [{ id: 1, domain, description: request, dependsOn: [], status: "pending" }],
    };
  }

  const subTasks: SubTask[] = [
    { id: 1, domain, description: "Analyze the request and gather context", dependsOn: [], status: "pending" },
    { id: 2, domain, description: "Execute the primary task", dependsOn: [1], status: "pending" },
    { id: 3, domain, description: "Validate and format the response", dependsOn: [2], status: "pending" },
  ];

  return { intent: request.slice(0, 200), domain, requiresMultiStep: true, subTasks };
}

export function selectModelForComplexity(complexity: "simple" | "moderate" | "complex"): { tier: "fast" | "balanced" | "capable"; reason: string } {
  switch (complexity) {
    case "simple": return { tier: "fast", reason: "Simple classification or lookup" };
    case "moderate": return { tier: "balanced", reason: "Moderate analysis required" };
    case "complex": return { tier: "capable", reason: "Complex multi-step analysis" };
  }
}
