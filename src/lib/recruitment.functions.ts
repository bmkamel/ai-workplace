import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function callAIJson(prompt: string, system: string): Promise<unknown> {
  const key = process.env.LOVABLE_API_KEY;
  if (!key) throw new Error("Missing LOVABLE_API_KEY");
  const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: "google/gemini-3-flash-preview",
      messages: [{ role: "system", content: system }, { role: "user", content: prompt }],
      response_format: { type: "json_object" },
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    if (res.status === 429) throw new Error("AI rate limit. Try again shortly.");
    if (res.status === 402) throw new Error("AI credits exhausted.");
    throw new Error(`AI error ${res.status}: ${text.slice(0, 200)}`);
  }
  const payload = await res.json();
  const content = payload?.choices?.[0]?.message?.content ?? "{}";
  try { return JSON.parse(content); } catch { return {}; }
}

export const analyzeResume = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ application_id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    const { data: app } = await supabase
      .from("job_applications")
      .select("id, resume_text, cover_letter, vacancy_id, job_vacancies(title_en, requirements, responsibilities)")
      .eq("id", data.application_id).maybeSingle();
    if (!app) throw new Error("Application not found");

    const v = app.job_vacancies as unknown as { title_en: string; requirements: string[] | null; responsibilities: string[] | null } | null;
    const system = `You are a senior recruitment AI for an accounting/finance platform. Output JSON with keys: ai_score (0-100 number), matched_skills (string[]), missing_skills (string[]), readiness_level (junior|mid|senior), summary (string), recommended_learning_path (string[]).`;
    const prompt = `Vacancy: ${v?.title_en ?? "—"}\nRequirements: ${(v?.requirements ?? []).join(", ")}\nResponsibilities: ${(v?.responsibilities ?? []).join(", ")}\n\nResume:\n${app.resume_text ?? ""}\n\nCover Letter:\n${app.cover_letter ?? ""}\n\nAnalyze fit and return ONLY JSON.`;

    const analysis = (await callAIJson(prompt, system)) as { ai_score?: number };
    const score = Math.max(0, Math.min(100, Math.round(Number(analysis.ai_score ?? 0))));

    await supabase
      .from("job_applications")
      .update({ ai_score: score, ai_analysis: analysis as never, status: "analyzed" })
      .eq("id", data.application_id);

    return { ok: true, score, analysis };
  });

export const scoreInterview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ interview_id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: msgs } = await supabase
      .from("interview_messages")
      .select("role, content")
      .eq("interview_id", data.interview_id)
      .order("created_at");
    if (!msgs?.length) throw new Error("No interview messages");

    const transcript = msgs.map((m: { role: string; content: string }) => `${m.role}: ${m.content}`).join("\n");
    const system = `You are an expert interview evaluator for accounting/finance roles. Output JSON with: behavioral_score, technical_score, accounting_score, erp_score, ifrs_score, ipsas_score, language_score, communication_score (each integer 0-100), overall_score (integer 0-100), strengths (string[] max 5), weaknesses (string[] max 5), recommendation (one of: strong_hire, hire, hold, reject), recommended_path (object with array of {title, reason}).`;
    const result = (await callAIJson(`Interview transcript:\n${transcript}\n\nEvaluate and return ONLY JSON.`, system)) as Record<string, unknown>;

    const clamp = (n: unknown) => Math.max(0, Math.min(100, Math.round(Number(n ?? 0))));
    const sc = {
      interview_id: data.interview_id, user_id: userId,
      behavioral_score: clamp(result.behavioral_score),
      technical_score: clamp(result.technical_score),
      accounting_score: clamp(result.accounting_score),
      erp_score: clamp(result.erp_score),
      ifrs_score: clamp(result.ifrs_score),
      ipsas_score: clamp(result.ipsas_score),
      language_score: clamp(result.language_score),
      communication_score: clamp(result.communication_score),
      overall_score: clamp(result.overall_score),
      strengths: (result.strengths as string[]) ?? [],
      weaknesses: (result.weaknesses as string[]) ?? [],
      recommendation: String(result.recommendation ?? "hold"),
      recommended_path: (result.recommended_path as never) ?? null,
    };

    await supabase.from("interview_scorecards").upsert(sc, { onConflict: "interview_id" });
    return { ok: true, scorecard: sc };
  });

export const issueOffer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    application_id: z.string().uuid(),
    salary: z.number().positive(),
    currency: z.string().default("SAR"),
    start_date: z.string(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    const { data: app } = await supabase.from("job_applications").select("id, user_id").eq("id", data.application_id).maybeSingle();
    if (!app) throw new Error("Application not found");
    const ref = `OFFER-${Math.floor(100000 + Math.random() * 900000)}`;
    const { data: offer, error } = await supabase.from("offer_letters").insert({
      application_id: data.application_id, user_id: app.user_id,
      reference_no: ref, salary: data.salary, currency: data.currency,
      start_date: data.start_date, status: "pending",
    }).select().single();
    if (error) throw error;
    await supabase.from("job_applications").update({ status: "offer_extended" }).eq("id", data.application_id);
    await supabase.from("notifications").insert({
      user_id: app.user_id, kind: "offer",
      title_en: "Job offer received", title_ar: "تلقيت عرض عمل",
      body_en: `Reference ${ref} • ${data.salary} ${data.currency}`,
      body_ar: `مرجع ${ref} • ${data.salary} ${data.currency}`,
    } as never);
    return { ok: true, offer };
  });

export const acceptOffer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ offer_id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { error } = await supabase.from("offer_letters")
      .update({ status: "accepted", signed_at: new Date().toISOString() })
      .eq("id", data.offer_id).eq("user_id", userId);
    if (error) throw error;
    return { ok: true };
  });
