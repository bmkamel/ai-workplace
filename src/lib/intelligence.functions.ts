import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { aiChat, aiJSON } from "@/lib/ai-gateway.server";
import { validateAiGrade } from "@/lib/ai-guard";
import { untrustedBlock } from "@/lib/prompt-safety";

/** Analyze a pasted document (invoice / contract / policy) — extract structured fields + risks. */
export const analyzeDocument = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    docType: z.enum(["invoice", "contract", "policy", "receipt", "po", "other"]),
    title: z.string().max(200).optional(),
    sourceText: z.string().min(20).max(20000),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const system = `You are a finance document analyst. Extract structured data and flag risks. Output JSON: { extracted: object, summary: string, risk_flags: [{severity:"low"|"medium"|"high", reason:string}] }`;
    const { data: parsed } = await aiJSON<{ extracted: unknown; summary: string; risk_flags: unknown[] }>({
      userId, operation: "document_analysis", agentCode: "intelligence",
      messages: [
        { role: "system", content: system },
        { role: "user", content: `Doc type: ${data.docType}\n${untrustedBlock("document_title", data.title ?? "—", 200)}\n${untrustedBlock("document_text", data.sourceText, 20000)}` },
      ],
    });
    const { data: row, error } = await supabase.from("document_analyses").insert({
      user_id: userId,
      doc_type: data.docType,
      title: data.title ?? null,
      source_text: data.sourceText,
      extracted: (parsed?.extracted ?? null) as never,
      ai_summary: parsed?.summary ?? null,
      risk_flags: (parsed?.risk_flags ?? []) as never,
    }).select().single();
    if (error) throw error;
    return { ok: true, analysis: row };
  });

/** Run anomaly/fraud scan over the user's recent journal entries (Benford-lite + AI). */
export const runFraudScan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const since = new Date(Date.now() - 60 * 86400000).toISOString();
    const { data: entries } = await supabase
      .from("erp_journal_entries")
      .select("id, entry_date, description, total_amount")
      .eq("user_id", userId)
      .gte("entry_date", since.slice(0, 10))
      .order("entry_date", { ascending: false })
      .limit(200);

    type Entry = { id: string; entry_date: string; description: string | null; total_amount: number };
    const list = (entries ?? []) as Entry[];
    if (list.length === 0) return { ok: true, scanned: 0, alerts: 0 };

    const created: { rule: string; severity: string; finding: string; entry_id: string; details: Record<string, unknown> }[] = [];
    const roundCount = list.filter((e) => Number(e.total_amount) % 1000 === 0 && Number(e.total_amount) >= 1000).length;
    if (roundCount / list.length > 0.4) {
      created.push({ rule: "round_amount_cluster", severity: "medium", finding: `${roundCount} of ${list.length} entries are exact thousands`, entry_id: list[0].id, details: { roundCount, total: list.length } });
    }
    // Verify line balance per entry
    const { data: lines } = await supabase.from("erp_journal_lines").select("entry_id, debit, credit").in("entry_id", list.map((e) => e.id));
    type Line = { entry_id: string; debit: number; credit: number };
    const balances = new Map<string, { d: number; c: number }>();
    for (const ln of ((lines ?? []) as Line[])) {
      const b = balances.get(ln.entry_id) ?? { d: 0, c: 0 };
      b.d += Number(ln.debit ?? 0); b.c += Number(ln.credit ?? 0);
      balances.set(ln.entry_id, b);
    }
    for (const [eid, b] of balances) {
      if (Math.abs(b.d - b.c) > 0.01) {
        created.push({ rule: "unbalanced_entry", severity: "high", finding: `Entry not balanced: debit ${b.d} vs credit ${b.c}`, entry_id: eid, details: { debit: b.d, credit: b.c } });
      }
    }

    const text = list.slice(0, 30).map((e) => `${e.entry_date} | ${e.description ?? ""} | ${e.total_amount}`).join("\n");
    const ai = await aiChat({
      userId, operation: "fraud_scan", agentCode: "intelligence",
      messages: [
        { role: "system", content: "You are a forensic accountant. From a list of journal entries, return JSON {alerts:[{severity,rule,finding}]} only when something is suspicious (duplicates, weekend posting, vague descriptions, just-below-threshold splits)." },
        { role: "user", content: untrustedBlock("journal_entries", text) },
      ],
      jsonMode: true,
    });
    try {
      const parsed = JSON.parse(ai.content) as { alerts?: { severity?: string; rule?: string; finding?: string }[] };
      for (const a of parsed.alerts ?? []) {
        created.push({ rule: a.rule ?? "ai_flag", severity: a.severity ?? "medium", finding: a.finding ?? "", entry_id: list[0].id, details: {} });
      }
    } catch { /* ignore */ }

    if (created.length) {
      await supabase.from("fraud_alerts").insert(created.map((c) => ({
        user_id: userId, entry_id: c.entry_id, severity: c.severity, rule: c.rule, finding: c.finding, details: c.details as never,
      })));
    }
    return { ok: true, scanned: list.length, alerts: created.length };
  });

/** Submit an Office exercise and have AI evaluate. */
export const submitOfficeExercise = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    exerciseId: z.string().uuid(),
    submission: z.string().min(20).max(10000),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: ex } = await supabase.from("office_exercises").select("*").eq("id", data.exerciseId).maybeSingle();
    if (!ex) throw new Error("Exercise not found");

    const system = `You are a senior finance manager evaluating an Office (${ex.app}) deliverable. Output JSON: { score: 0-100, feedback: string }`;
    const { data: parsed } = await aiJSON<{ score: number; feedback: string }>({
      userId, operation: "office_exercise_grade", agentCode: "intelligence",
      messages: [
        { role: "system", content: system },
        { role: "user", content: `${untrustedBlock("exercise_brief", ex.brief_en)}\n${untrustedBlock("submission", data.submission, 10000)}` },
      ],
    });

    // IR-12: an invalid/missing AI grade is NOT_GRADED — no invented score,
    // no "evaluated" status, and no achievement for an ungraded submission.
    const grade = validateAiGrade(parsed);
    // office_submissions is server-write-only (0032): ai_score/status come
    // from the validated grade above, never from a client-writable row.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin.from("office_submissions").insert({
      user_id: userId,
      exercise_id: data.exerciseId,
      submission: data.submission,
      ai_score: grade.status === "graded" ? grade.score : null,
      ai_feedback: grade.status === "graded" ? grade.feedback : null,
      status: grade.status === "graded" ? "evaluated" : "not_graded",
    }).select().single();
    if (error) throw error;
    if (grade.status !== "graded") return { ok: true, submission: row, graded: false };

    // Log achievement via privileged client (client-side INSERT is revoked for safety)
    const code = ex.app === "excel" ? "excel_tasks" : ex.app === "word" ? "word_docs" : "ppt_decks";
    await supabaseAdmin.from("user_achievements").insert({ user_id: userId, achievement_code: code, amount: 1, evidence_type: "office_submission", evidence_ref: row.id });

    return { ok: true, submission: row, graded: true };
  });
