import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { aiJSON } from "@/lib/ai-gateway.server";

export const listContracts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("contracts").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return { contracts: data ?? [] };
  });

export const getContract = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const [{ data: c, error: e1 }, { data: obs }] = await Promise.all([
      context.supabase.from("contracts").select("*").eq("id", data.id).single(),
      context.supabase.from("contract_obligations").select("*").eq("contract_id", data.id).order("due_date"),
    ]);
    if (e1) throw e1;
    return { contract: c, obligations: obs ?? [] };
  });

export const createContract = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    title: z.string().min(2).max(200),
    counterparty: z.string().min(1).max(200),
    contract_type: z.enum(["vendor", "customer", "employment", "lease", "service", "nda", "other"]).default("vendor"),
    value: z.number().optional(),
    currency: z.string().length(3).default("USD"),
    start_date: z.string().optional(),
    end_date: z.string().optional(),
    auto_renew: z.boolean().default(false),
    notice_days: z.number().int().min(0).max(365).default(30),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase.from("contracts").insert({
      ...data,
      user_id: context.userId,
      value: data.value ?? null,
      start_date: data.start_date || null,
      end_date: data.end_date || null,
    }).select().single();
    if (error) throw error;
    return { contract: row };
  });

export const updateContractStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    id: z.string().uuid(),
    status: z.enum(["draft", "active", "expired", "terminated", "renewing"]),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("contracts").update({ status: data.status }).eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });

export const deleteContract = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("contracts").delete().eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });

export const analyzeContract = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    id: z.string().uuid(),
    sourceText: z.string().min(50).max(40000),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const system = `You are a senior contracts lawyer and finance reviewer. Analyze the contract text and output strict JSON:
{
  "summary": string (2-4 sentences),
  "key_clauses": [{ "title": string, "summary": string }],
  "obligations": [{ "description": string, "party": "us" | "counterparty", "due_hint": string }],
  "risk_flags": [{ "severity": "low" | "medium" | "high", "issue": string }],
  "suggested_value": number | null,
  "suggested_currency": string | null,
  "suggested_start_date": string | null,
  "suggested_end_date": string | null
}`;
    const { data: parsed } = await aiJSON<{
      summary?: string;
      key_clauses?: Array<{ title: string; summary: string }>;
      obligations?: Array<{ description: string; party: string; due_hint: string }>;
      risk_flags?: Array<{ severity: string; issue: string }>;
      suggested_value?: number | null;
      suggested_currency?: string | null;
      suggested_start_date?: string | null;
      suggested_end_date?: string | null;
    }>({
      messages: [
        { role: "system", content: system },
        { role: "user", content: data.sourceText },
      ],
    });
    const safe = JSON.parse(JSON.stringify(parsed ?? {}));

    const update: {
      source_text: string;
      ai_summary: string | null;
      ai_clauses: unknown as never;
      ai_risk_flags: unknown as never;
      value?: number;
      currency?: string;
      start_date?: string;
      end_date?: string;
    } = {
      source_text: data.sourceText,
      ai_summary: safe.summary ?? null,
      ai_clauses: safe.key_clauses ?? [],
      ai_risk_flags: safe.risk_flags ?? [],
    };
    if (safe.suggested_value != null) update.value = Number(safe.suggested_value);
    if (safe.suggested_currency) update.currency = String(safe.suggested_currency);
    if (safe.suggested_start_date) update.start_date = String(safe.suggested_start_date);
    if (safe.suggested_end_date) update.end_date = String(safe.suggested_end_date);

    const { error: e1 } = await context.supabase.from("contracts").update(update).eq("id", data.id);
    if (e1) throw e1;

    if (Array.isArray(safe.obligations) && safe.obligations.length) {
      const rows = safe.obligations.slice(0, 30).map((o: { description: string; party: string; due_hint: string }) => ({
        contract_id: data.id,
        user_id: context.userId,
        description: String(o.description ?? "").slice(0, 500),
        party: o.party === "counterparty" ? "counterparty" : "us",
        due_date: null as string | null,
      }));
      await context.supabase.from("contract_obligations").insert(rows);
    }

    return { ok: true, summary: safe.summary ?? "", clauses: safe.key_clauses ?? [], risks: safe.risk_flags ?? [] };
  });

export const toggleObligation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    id: z.string().uuid(),
    status: z.enum(["pending", "done", "overdue"]),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("contract_obligations").update({ status: data.status }).eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });
