import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function callAI(prompt: string, system: string, jsonMode = false): Promise<string> {
  const key = process.env.LOVABLE_API_KEY;
  if (!key) throw new Error("Missing LOVABLE_API_KEY");
  const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: "google/gemini-3-flash-preview",
      messages: [{ role: "system", content: system }, { role: "user", content: prompt }],
      ...(jsonMode ? { response_format: { type: "json_object" } } : {}),
    }),
  });
  if (!res.ok) {
    if (res.status === 429) throw new Error("AI rate limit");
    if (res.status === 402) throw new Error("AI credits exhausted");
    throw new Error(`AI error ${res.status}`);
  }
  const p = await res.json();
  return p?.choices?.[0]?.message?.content ?? "";
}

export const generateDailySchedule = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ date: z.string().optional() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const today = data.date ?? new Date().toISOString().slice(0, 10);
    const { data: existing } = await supabase.from("daily_schedules").select("*").eq("user_id", userId).eq("schedule_date", today).maybeSingle();
    if (existing) return { ok: true, schedule: existing };

    const { data: tasks } = await supabase.from("work_tasks").select("title, status").eq("user_id", userId).eq("status", "pending").limit(10);
    const { data: prof } = await supabase.from("profiles").select("full_name").eq("id", userId).maybeSingle();

    const system = `You are an AI Manager generating a realistic daily work schedule (9am-5pm) for an accountant. Output JSON: { items: [{time, title, type: "task"|"meeting"|"break"|"focus", duration_min}] }`;
    const prompt = `Employee: ${prof?.full_name ?? "—"}\nPending tasks: ${(tasks ?? []).map((t: { title: string }) => t.title).join(", ") || "none"}\nGenerate today's schedule.`;
    const raw = await callAI(prompt, system, true);
    let items: unknown[] = [];
    try { items = (JSON.parse(raw)?.items as unknown[]) ?? []; } catch { /* keep empty */ }

    const { data: ins, error } = await supabase.from("daily_schedules").insert({ user_id: userId, schedule_date: today, items: items as never }).select().single();
    if (error) throw error;
    return { ok: true, schedule: ins };
  });

export const runWeeklyMeeting = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const sevenDaysAgo = new Date(Date.now() - 7 * 86400000).toISOString();
    const { data: tasks } = await supabase.from("work_tasks").select("title, status, evaluation_score").eq("user_id", userId).gte("created_at", sevenDaysAgo);
    const completed = (tasks ?? []).filter((t: { status: string }) => t.status === "completed").length;
    const total = (tasks ?? []).length;

    const system = "You are a supportive AI Manager conducting a weekly 1:1 review. Output JSON: { summary, action_items: [string] }";
    const prompt = `Past week: ${completed}/${total} tasks completed. Average score: ${(tasks ?? []).reduce((s: number, t: { evaluation_score: number | null }) => s + (t.evaluation_score ?? 0), 0) / Math.max(1, total)}. Provide summary and 3-5 action items for next week.`;
    const raw = await callAI(prompt, system, true);
    let parsed: { summary?: string; action_items?: string[] } = {};
    try { parsed = JSON.parse(raw); } catch { /* default */ }

    const { data: ins, error } = await supabase.from("weekly_meetings").insert({
      user_id: userId,
      agenda: `Tasks: ${completed}/${total}`,
      ai_summary: parsed.summary ?? "",
      action_items: (parsed.action_items as never) ?? [],
    }).select().single();
    if (error) throw error;
    return { ok: true, meeting: ins };
  });

export const evaluatePerformance = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const periodStart = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
    const periodEnd = new Date().toISOString().slice(0, 10);

    const { data: tasks } = await supabase.from("work_tasks").select("status, evaluation_score").eq("user_id", userId).gte("created_at", periodStart);
    const { data: scores } = await supabase.from("user_competency_scores").select("current_level").eq("user_id", userId);

    const total = (tasks ?? []).length;
    const completed = (tasks ?? []).filter((t: { status: string }) => t.status === "completed").length;
    const avgScore = total ? (tasks ?? []).reduce((s: number, t: { evaluation_score: number | null }) => s + (t.evaluation_score ?? 0), 0) / total : 0;
    const compAvg = scores?.length ? (scores ?? []).reduce((s: number, c: { current_level: number }) => s + c.current_level, 0) / scores.length : 0;
    const overall = Math.round((avgScore * 0.6 + compAvg * 20 * 0.4) * 100) / 100;
    const promote = overall >= 80 && completed >= 10;

    const system = "You are a senior HR AI generating a concise monthly performance assessment (3-4 sentences).";
    const prompt = `Tasks: ${completed}/${total}. Avg task score: ${avgScore.toFixed(1)}. Avg competency: ${compAvg.toFixed(1)}/5. Overall: ${overall}. Promotion recommended: ${promote}. Write assessment.`;
    const assessment = await callAI(prompt, system);

    const { data: ins, error } = await supabase.from("performance_reviews").insert({
      user_id: userId, period_start: periodStart, period_end: periodEnd,
      overall_score: overall, ai_assessment: assessment, promotion_recommended: promote,
    }).select().single();
    if (error) throw error;
    return { ok: true, review: ins };
  });
