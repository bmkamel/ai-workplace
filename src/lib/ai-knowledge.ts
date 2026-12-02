/**
 * AI Knowledge Engine — professional standards lookup and suggestion.
 * Queries standards_registry for IFRS/IPSAS standards and matches
 * accounting scenarios to applicable standards.
 */

export type StandardInfo = {
  id: string;
  standard_code: string;
  framework: string;
  name_en: string;
  name_ar: string;
  status: string;
  description_en: string | null;
  description_ar: string | null;
  effective_date: string | null;
  url: string | null;
};

type LooseClient = {
  from: (table: string) => {
    select: (cols: string) => {
      eq: (col: string, val: string) => PromiseLike<{ data: unknown[]; error: unknown }>;
      ilike: (col: string, val: string) => PromiseLike<{ data: unknown[]; error: unknown }>;
      or: (filter: string) => PromiseLike<{ data: unknown[]; error: unknown }>;
    };
  };
};

export async function lookupStandard(
  supabase: LooseClient,
  standardCode: string,
): Promise<StandardInfo | null> {
  const { data, error } = await supabase
    .from("standards_registry")
    .select("id, standard_code, framework, name_en, name_ar, status, description_en, description_ar, effective_date, url")
    .eq("standard_code", standardCode.toUpperCase());
  if (error || !data?.length) return null;
  return data[0] as StandardInfo;
}

const SCENARIO_KEYWORDS: Record<string, string[]> = {
  "IFRS 15": ["revenue", "recognition", "contract", "performance obligation", "إيراد", "عقد"],
  "IFRS 16": ["lease", "right-of-use", "إيجار", "حق استخدام"],
  "IFRS 9": ["financial instrument", "impairment", "hedge", "أداة مالية", "انخفاض قيمة", "تحوط"],
  "IAS 16": ["property", "plant", "equipment", "depreciation", "أصول ثابتة", "إهلاك", "معدات"],
  "IAS 2": ["inventory", "cost", "net realizable", "مخزون", "تكلفة", "صافي القيمة"],
  "IAS 36": ["impairment", "recoverable", "انخفاض", "القيمة القابلة للاسترداد"],
  "IAS 37": ["provision", "contingent", "مخصص", "التزام محتمل"],
  "IAS 19": ["employee benefit", "pension", "منافع الموظفين", "تقاعد", "معاش"],
  "IAS 12": ["income tax", "deferred tax", "ضريبة دخل", "ضريبة مؤجلة"],
  "IPSAS 1": ["presentation", "financial statement", "عرض", "قوائم مالية"],
  "IPSAS 23": ["non-exchange", "transfer", "عملية غير تبادلية", "تحويل"],
  "IPSAS 17": ["property plant equipment", "أصول ثابتة حكومية"],
  "IPSAS 12": ["inventory", "public sector", "مخزون حكومي"],
};

export function suggestStandards(context: string): string[] {
  const lower = context.toLowerCase();
  const matches: { code: string; score: number }[] = [];
  for (const [code, keywords] of Object.entries(SCENARIO_KEYWORDS)) {
    let score = 0;
    for (const kw of keywords) {
      if (lower.includes(kw.toLowerCase())) score += kw.length;
    }
    if (score > 0) matches.push({ code, score });
  }
  return matches.sort((a, b) => b.score - a.score).map((m) => m.code);
}

export async function getStandardsForScenario(
  supabase: LooseClient,
  scenario: string,
): Promise<StandardInfo[]> {
  const codes = suggestStandards(scenario);
  if (codes.length === 0) return [];
  const results: StandardInfo[] = [];
  for (const code of codes.slice(0, 5)) {
    const info = await lookupStandard(supabase, code);
    if (info) results.push(info);
  }
  return results;
}
