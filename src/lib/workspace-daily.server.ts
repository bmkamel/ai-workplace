/**
 * Shared helper: generate the day's tasks for a workspace session.
 * Used by both the per-user server fn (auto on workspace open) and the
 * daily pg_cron hook that runs across all active sessions.
 */
import { aiChat } from "@/lib/ai-gateway.server";
import { promptField, UNTRUSTED_FIELDS_RULE } from "@/lib/prompt-safety";

// Loose supabase type — works with both authenticated client and admin client.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnySupabase = any;

const DAILY_TARGET = 3;

function tryJson<T>(s: string): T | null {
  try {
    const m = s.match(/\{[\s\S]*\}/);
    return JSON.parse(m ? m[0] : s) as T;
  } catch {
    return null;
  }
}

async function aiGenerateTask(opts: {
  language: "ar" | "en";
  jobTitle: string;
  companyName: string;
  variantSeed: number;
}): Promise<{ title: string; description: string; category: string; difficulty: string }> {
  const ar = opts.language === "ar";
  const jobTitle = promptField(opts.jobTitle, 80);
  const companyName = promptField(opts.companyName, 80);
  const sys =
    "You design realistic on-the-job accounting/finance tasks for an employee at a virtual company. Output STRICT JSON only. " + UNTRUSTED_FIELDS_RULE;
  const variantHint = ar
    ? `صنّف هذه المهمة كرقم #${opts.variantSeed} ضمن مهام اليوم — اجعلها مختلفة في النوع عن المهام الأخرى.`
    : `This is task #${opts.variantSeed} of today's set — make it different in category from the others.`;
  const user = ar
    ? `الموظف: ${jobTitle} في ${companyName}.
${variantHint}
أنشئ مهمة عمل واقعية واحدة بصيغة JSON بالحقول:
{
  "title": "عنوان قصير",
  "description": "وصف تفصيلي للمهمة مع البيانات (أرقام، أسماء حسابات، تواريخ) كي يقدّمها الموظف في إجابة نصية.",
  "category": "journal|reconciliation|report|analysis|communication",
  "difficulty": "easy|medium|hard"
}
لا تضف أي نص خارج JSON.`
    : `Employee: ${jobTitle} at ${companyName}.
${variantHint}
Design ONE realistic work task as JSON:
{ "title": "...", "description": "Detailed brief with numbers, account names, dates so the employee can submit a text answer.", "category": "journal|reconciliation|report|analysis|communication", "difficulty": "easy|medium|hard" }
No prose outside JSON.`;

  const { content } = await aiChat({
    messages: [
      { role: "system", content: sys },
      { role: "user", content: user },
    ],
    jsonMode: true,
  });
  const parsed = tryJson<{ title: string; description: string; category: string; difficulty: string }>(content);
  if (!parsed?.title) throw new Error("AI failed to generate a task");
  return parsed;
}

export async function ensureDailyTasksForSession(
  supabase: AnySupabase,
  args: { userId: string; sessionId: string; jobTitle: string; companyName: string; language: "ar" | "en" },
): Promise<{ generated: number; existing: number }> {
  const todayStart = new Date();
  todayStart.setUTCHours(0, 0, 0, 0);

  const { count } = await supabase
    .from("work_tasks")
    .select("id", { head: true, count: "exact" })
    .eq("session_id", args.sessionId)
    .gte("created_at", todayStart.toISOString());

  const existing = count ?? 0;
  const need = Math.max(0, DAILY_TARGET - existing);
  if (need === 0) return { generated: 0, existing };

  let generated = 0;
  for (let i = 0; i < need; i++) {
    try {
      const task = await aiGenerateTask({
        language: args.language,
        jobTitle: args.jobTitle,
        companyName: args.companyName,
        variantSeed: existing + i + 1,
      });
      const { error } = await supabase.from("work_tasks").insert({
        session_id: args.sessionId,
        user_id: args.userId,
        title: task.title.slice(0, 200),
        description: task.description,
        category: task.category || "analysis",
        difficulty: ["easy", "medium", "hard"].includes(task.difficulty) ? task.difficulty : "medium",
        status: "pending",
      });
      if (!error) generated += 1;
    } catch {
      // Continue with remaining tasks even if one AI call fails
    }
  }
  return { generated, existing };
}

/** Run for every active session — used by the daily pg_cron hook. */
export async function runDailyTaskGenerationForAll(supabase: AnySupabase): Promise<{
  sessions: number;
  generated: number;
}> {
  const { data: sessions } = await supabase
    .from("workspace_sessions")
    .select("id,user_id,job_title,virtual_companies(name_ar,name_en)")
    .eq("status", "active");

  let totalGenerated = 0;
  const list = (sessions ?? []) as Array<{
    id: string;
    user_id: string;
    job_title: string;
    virtual_companies: { name_ar: string; name_en: string } | { name_ar: string; name_en: string }[] | null;
  }>;
  for (const s of list) {
    const co = Array.isArray(s.virtual_companies) ? s.virtual_companies[0] : s.virtual_companies;
    const companyName = co?.name_ar ?? "Company";
    const res = await ensureDailyTasksForSession(supabase, {
      userId: s.user_id,
      sessionId: s.id,
      jobTitle: s.job_title,
      companyName,
      language: "ar",
    });
    totalGenerated += res.generated;
  }
  return { sessions: list.length, generated: totalGenerated };
}
