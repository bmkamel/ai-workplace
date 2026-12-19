import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { aiJSON } from "@/lib/ai-gateway.server";
import { untrustedBlock } from "@/lib/prompt-safety";

export const listRisks = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("risk_register")
      .select("*")
      .order("risk_score", { ascending: false });
    if (error) throw error;
    return { risks: data ?? [] };
  });

export const createRisk = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    title: z.string().min(2).max(200),
    description: z.string().max(2000).optional(),
    category: z.enum(["operational", "financial", "compliance", "strategic", "cyber", "reputation"]).default("operational"),
    likelihood: z.number().int().min(1).max(5).default(3),
    impact: z.number().int().min(1).max(5).default(3),
    owner: z.string().max(120).optional(),
    mitigation: z.string().max(2000).optional(),
    due_date: z.string().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("risk_register")
      .insert({ ...data, user_id: context.userId, due_date: data.due_date || null })
      .select()
      .single();
    if (error) throw error;
    return { risk: row };
  });

export const updateRiskStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    id: z.string().uuid(),
    status: z.enum(["open", "mitigating", "monitoring", "closed"]),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("risk_register").update({ status: data.status }).eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });

export const deleteRisk = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("risk_register").delete().eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });

export const assessRiskAI = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: r, error: e1 } = await context.supabase
      .from("risk_register").select("*").eq("id", data.id).single();
    if (e1) throw e1;
    const system = `You are an enterprise risk management expert (COSO ERM, ISO 31000). Analyze the risk and output JSON: { rationale: string, recommended_mitigations: string[], early_warning_indicators: string[], residual_risk_estimate: "low"|"medium"|"high", suggested_likelihood: number, suggested_impact: number }`;
    const userMsg = `${untrustedBlock("risk_title", r.title, 200)}\nCategory: ${r.category}\n${untrustedBlock("risk_description", r.description ?? "—", 2000)}\nCurrent likelihood: ${r.likelihood}/5  Impact: ${r.impact}/5  Score: ${r.risk_score}\n${untrustedBlock("risk_mitigation", r.mitigation ?? "—", 2000)}`;
    const { data: parsed } = await aiJSON<Record<string, unknown>>({
      messages: [
        { role: "system", content: system },
        { role: "user", content: userMsg },
      ],
    });
    const json = JSON.parse(JSON.stringify(parsed ?? {}));
    const { error: e2 } = await context.supabase
      .from("risk_register").update({ ai_assessment: json as never }).eq("id", data.id);
    if (e2) throw e2;
    return { assessment: json as unknown as { rationale?: string; recommended_mitigations?: string[]; early_warning_indicators?: string[]; residual_risk_estimate?: string; suggested_likelihood?: number; suggested_impact?: number } };
  });

// ---------- Compliance ----------

const SEED: Record<string, Array<{ ref: string; title: string }>> = {
  IFRS: [
    { ref: "IAS 1", title: "Presentation of Financial Statements" },
    { ref: "IAS 2", title: "Inventories valuation policy" },
    { ref: "IAS 7", title: "Statement of Cash Flows prepared" },
    { ref: "IAS 16", title: "PPE recognition & depreciation" },
    { ref: "IFRS 9", title: "Financial Instruments classification" },
    { ref: "IFRS 15", title: "Revenue from Contracts with Customers" },
    { ref: "IFRS 16", title: "Leases recognized on balance sheet" },
  ],
  COSO: [
    { ref: "CE", title: "Control Environment established" },
    { ref: "RA", title: "Risk Assessment process documented" },
    { ref: "CA", title: "Control Activities implemented" },
    { ref: "IC", title: "Information & Communication flows" },
    { ref: "MA", title: "Monitoring Activities in place" },
  ],
  SOX: [
    { ref: "302", title: "CEO/CFO certification of reports" },
    { ref: "404", title: "Internal control over financial reporting" },
    { ref: "409", title: "Real-time disclosure of material changes" },
    { ref: "802", title: "Records retention controls" },
  ],
};

export const listCompliance = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("compliance_checks").select("*").order("framework").order("control_ref");
    if (error) throw error;
    return { checks: data ?? [] };
  });

export const seedCompliance = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ framework: z.enum(["IFRS", "COSO", "SOX"]) }).parse(d))
  .handler(async ({ data, context }) => {
    const items = SEED[data.framework];
    const rows = items.map(i => ({
      user_id: context.userId,
      framework: data.framework,
      control_ref: i.ref,
      control_title: i.title,
    }));
    const { error } = await context.supabase.from("compliance_checks").upsert(rows, {
      onConflict: "user_id,framework,control_ref",
      ignoreDuplicates: true,
    });
    if (error) {
      // fallback: insert with manual dedupe
      const { data: existing } = await context.supabase
        .from("compliance_checks")
        .select("control_ref")
        .eq("framework", data.framework);
      const have = new Set((existing ?? []).map(r => r.control_ref));
      const fresh = rows.filter(r => !have.has(r.control_ref));
      if (fresh.length) await context.supabase.from("compliance_checks").insert(fresh);
    }
    return { ok: true, added: rows.length };
  });

export const updateComplianceCheck = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    id: z.string().uuid(),
    status: z.enum(["pending", "compliant", "partial", "non_compliant"]),
    notes: z.string().max(1000).optional(),
    evidence: z.string().max(1000).optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("compliance_checks").update({
      status: data.status,
      notes: data.notes ?? null,
      evidence: data.evidence ?? null,
      last_reviewed_at: new Date().toISOString(),
    }).eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });
