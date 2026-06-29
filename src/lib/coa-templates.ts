import { supabase } from "@/integrations/supabase/client";
import { validateEntry, type JournalEntry, type JournalLine } from "@/lib/standards-validator";

export type TemplateLine = {
  account_code: string;
  side: "debit" | "credit";
  amount: number;
  memo_en?: string;
  memo_ar?: string;
};

export type IndustryAccount = {
  account_code: string;
  account_name_en: string;
  account_name_ar: string;
  account_type: string;
};

export type IndustryTemplate = {
  id: string;
  industry_code: string;
  template_code: string;
  name_en: string;
  name_ar: string;
  scenario_en: string | null;
  scenario_ar: string | null;
  framework: "IFRS" | "IPSAS";
  standard_ref: string | null;
  lines: TemplateLine[];
};

export type ResolvedLine = TemplateLine & {
  account_name_en: string;
  account_name_ar: string;
  account_type: string;
  resolved: boolean;
};

/** Fetch CoA + templates for an industry. */
export async function loadIndustryBundle(industry_code: string) {
  const [accountsRes, tplRes] = await Promise.all([
    supabase
      .from("industry_coa_templates")
      .select("account_code,account_name_en,account_name_ar,account_type")
      .eq("industry_code", industry_code),
    supabase
      .from("industry_je_templates")
      .select("*")
      .eq("industry_code", industry_code)
      .order("template_code"),
  ]);
  const accounts = (accountsRes.data ?? []) as IndustryAccount[];
  const templates = (tplRes.data ?? []) as unknown as IndustryTemplate[];
  return { accounts, templates };
}

/** Templates linked to an academy via training_industry_links. */
export async function loadTemplatesForAcademy(academy_slug: string) {
  const linkRes = await supabase
    .from("training_industry_links")
    .select("industry_code, priority")
    .eq("academy_slug", academy_slug)
    .order("priority");
  const industries = (linkRes.data ?? []).map((l) => l.industry_code as string);
  if (industries.length === 0) return [];
  const { data } = await supabase
    .from("industry_je_templates")
    .select("*")
    .in("industry_code", industries)
    .order("industry_code")
    .order("template_code");
  return (data ?? []) as unknown as IndustryTemplate[];
}

/** Map raw template lines to lines enriched with account names + type. */
export function resolveLines(lines: TemplateLine[], accounts: IndustryAccount[]): ResolvedLine[] {
  const byCode = new Map(accounts.map((a) => [a.account_code, a]));
  return lines.map((l) => {
    const a = byCode.get(l.account_code);
    return {
      ...l,
      account_name_en: a?.account_name_en ?? "(account not in industry CoA)",
      account_name_ar: a?.account_name_ar ?? "(الحساب غير موجود في شجرة القطاع)",
      account_type: a?.account_type ?? "unknown",
      resolved: Boolean(a),
    };
  });
}

const TYPE_MAP: Record<string, JournalLine["account_type"]> = {
  asset: "asset",
  liability: "liability",
  equity: "equity",
  revenue: "revenue",
  expense: "expense",
};

/** Run the live IFRS/IPSAS validator against a resolved template. */
export function validateTemplate(tpl: IndustryTemplate, resolved: ResolvedLine[]) {
  const entry: JournalEntry = {
    framework: tpl.framework,
    reference: tpl.standard_ref ?? tpl.template_code,
    posting_date: new Date().toISOString().slice(0, 10),
    lines: resolved.map((l) => ({
      account_code: l.account_code,
      account_type: TYPE_MAP[l.account_type],
      debit: l.side === "debit" ? l.amount : 0,
      credit: l.side === "credit" ? l.amount : 0,
      description: l.memo_en,
    })),
  };
  return validateEntry(entry);
}
