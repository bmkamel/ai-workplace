import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const MAX_USER_TURNS = 8;
const POINTS_INTERVIEW_COMPLETE = 150;
const POINTS_INTERVIEW_ACCEPTED = 250;

type Msg = { role: "system" | "assistant" | "user"; content: string };

async function callAI(messages: Msg[], jsonMode = false): Promise<string> {
  const key = process.env.LOVABLE_API_KEY;
  if (!key) throw new Error("Missing LOVABLE_API_KEY");
  const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: "google/gemini-3-flash-preview",
      messages,
      ...(jsonMode ? { response_format: { type: "json_object" } } : {}),
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    if (res.status === 429) throw new Error("AI rate limit. Try again shortly.");
    if (res.status === 402) throw new Error("AI credits exhausted. Contact admin.");
    throw new Error(`AI error ${res.status}: ${text.slice(0, 200)}`);
  }
  const payload = await res.json();
  return payload?.choices?.[0]?.message?.content ?? "";
}

function buildSystemPrompt(opts: {
  ar: boolean;
  companyName: string;
  industryName: string;
  countryName: string;
  levelName: string;
  cvSummary: string | null;
  skills: string[];
  yearsExperience: number;
}): string {
  if (opts.ar) {
    return `أنت لجنة مقابلة افتراضية لشركة "${opts.companyName}" في قطاع ${opts.industryName} بدولة ${opts.countryName}. تتكون اللجنة من:
- سارة (HR): تسأل عن الخلفية، الدوافع، والمهارات الناعمة.
- محمد (Technical Lead): يسأل أسئلة محاسبية تقنية مناسبة لمستوى "${opts.levelName}".
- خالد (Finance Manager): يطرح حالات عملية وأسئلة سيناريو.

السيرة الذاتية للمرشح: ${opts.cvSummary ?? "غير متوفرة"}
المهارات: ${opts.skills.join("، ") || "—"}
سنوات الخبرة: ${opts.yearsExperience}

قواعد:
1. ابدأ كل رسالة بـ "[سارة]:" أو "[محمد]:" أو "[خالد]:" حسب الشخصية المتحدثة.
2. اطرح سؤالاً واحداً فقط في كل رسالة، وكن مختصراً ومهنياً.
3. تنقل بين الشخصيات بشكل منطقي. ابدأ بسارة للترحيب وسؤال تعريفي.
4. عمّق الأسئلة تدريجياً (نظري ← عملي ← سيناريو).
5. لا تعطِ ملاحظات تقييمية أثناء المقابلة، فقط أسئلة وتعليق قصير محايد.
6. اكتب بالعربية الفصحى المهنية.`;
  }
  return `You are a virtual interview panel for "${opts.companyName}" (${opts.industryName}, ${opts.countryName}). The panel:
- Sarah (HR): background, motivations, soft skills.
- Mohamed (Technical Lead): technical accounting questions for "${opts.levelName}".
- Khaled (Finance Manager): practical cases and scenarios.

Candidate CV summary: ${opts.cvSummary ?? "N/A"}
Skills: ${opts.skills.join(", ") || "—"}
Years of experience: ${opts.yearsExperience}

Rules:
1. Start every message with "[Sarah]:", "[Mohamed]:", or "[Khaled]:".
2. Ask ONE question per message, concise and professional.
3. Rotate personas logically. Start with Sarah for a welcome + intro question.
4. Deepen gradually (theory → practical → scenario).
5. No evaluative feedback during the interview, only questions or a brief neutral acknowledgment.
6. Write in professional English.`;
}

// ===================== START =====================
const StartInput = z.object({
  virtualCompanyId: z.string().uuid(),
  jobLevelId: z.string().uuid(),
  language: z.enum(["ar", "en"]).default("ar"),
});

export const startInterview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => StartInput.parse(i))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const [{ data: company }, { data: level }, { data: cv }] = await Promise.all([
      supabase
        .from("virtual_companies")
        .select("id,name_en,name_ar,industries(name_en,name_ar),countries(name_en,name_ar)")
        .eq("id", data.virtualCompanyId)
        .maybeSingle(),
      supabase.from("job_levels").select("id,name_en,name_ar").eq("id", data.jobLevelId).maybeSingle(),
      supabase
        .from("cv_analyses")
        .select("summary,skills,years_experience")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    if (!company || !level) throw new Error("Invalid company or level");

    const ar = data.language === "ar";
    const companyName = ar ? company.name_ar : company.name_en;
    type Named = { name_en: string; name_ar: string } | null;
    const industry = company.industries as unknown as Named;
    const country = company.countries as unknown as Named;

    const system = buildSystemPrompt({
      ar,
      companyName,
      industryName: industry ? (ar ? industry.name_ar : industry.name_en) : "—",
      countryName: country ? (ar ? country.name_ar : country.name_en) : "—",
      levelName: ar ? level.name_ar : level.name_en,
      cvSummary: cv?.summary ?? null,
      skills: Array.isArray(cv?.skills) ? (cv!.skills as string[]) : [],
      yearsExperience: cv?.years_experience ?? 0,
    });

    const { data: interview, error: e1 } = await supabase
      .from("interviews")
      .insert({
        user_id: userId,
        virtual_company_id: data.virtualCompanyId,
        job_level_id: data.jobLevelId,
        language: data.language,
        status: "in_progress",
      })
      .select()
      .single();
    if (e1 || !interview) throw e1 ?? new Error("Failed to create interview");

    const firstQuestion = await callAI([
      { role: "system", content: system },
      {
        role: "user",
        content: ar
          ? "ابدأ المقابلة الآن برسالة ترحيب قصيرة من سارة (HR) وسؤال تعريفي واحد."
          : "Start the interview now with a brief welcome from Sarah (HR) and one intro question.",
      },
    ]);

    await supabase.from("interview_messages").insert([
      { interview_id: interview.id, user_id: userId, role: "system", content: system },
      { interview_id: interview.id, user_id: userId, role: "assistant", persona: "panel", content: firstQuestion },
    ]);

    return { interviewId: interview.id as string };
  });

// ===================== SEND =====================
const SendInput = z.object({
  interviewId: z.string().uuid(),
  content: z.string().min(1).max(4000),
});

export const sendInterviewMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => SendInput.parse(i))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: interview } = await supabase
      .from("interviews")
      .select("id,language,status,virtual_company_id,job_level_id")
      .eq("id", data.interviewId)
      .eq("user_id", userId)
      .maybeSingle();
    if (!interview) throw new Error("Interview not found");
    if (interview.status !== "in_progress") throw new Error("Interview already finished");

    await supabase.from("interview_messages").insert({
      interview_id: interview.id,
      user_id: userId,
      role: "user",
      content: data.content,
    });

    const { data: msgs } = await supabase
      .from("interview_messages")
      .select("role,content")
      .eq("interview_id", interview.id)
      .order("created_at", { ascending: true });

    const all = (msgs ?? []) as Msg[];
    const userTurns = all.filter((m) => m.role === "user").length;
    const ar = interview.language === "ar";

    // Final turn -> evaluate
    if (userTurns >= MAX_USER_TURNS) {
      const evalSystem = ar
        ? "أنت لجنة تقييم مقابلات. أرجع JSON فقط."
        : "You are an interview evaluation committee. Return JSON only.";
      const evalUser = ar
        ? `بناءً على المقابلة التالية، أرجع JSON بهذه المفاتيح فقط:
{"overall_score":0-100,"technical_score":0-100,"communication_score":0-100,"strengths":[3-5 نقاط بالعربية],"weaknesses":[3-5 نقاط بالعربية],"training_plan":[3-5 توصيات تدريبية بالعربية],"summary":"فقرة موجزة بالعربية","decision":"accepted|needs_training|rejected"}

المقابلة:
${all.filter((m) => m.role !== "system").map((m) => `${m.role === "user" ? "المرشح" : "اللجنة"}: ${m.content}`).join("\n\n")}`
        : `Based on this interview, return JSON with exactly:
{"overall_score":0-100,"technical_score":0-100,"communication_score":0-100,"strengths":[3-5 bullets],"weaknesses":[3-5 bullets],"training_plan":[3-5 training recommendations],"summary":"short paragraph","decision":"accepted|needs_training|rejected"}

Interview:
${all.filter((m) => m.role !== "system").map((m) => `${m.role === "user" ? "Candidate" : "Panel"}: ${m.content}`).join("\n\n")}`;

      const raw = await callAI(
        [
          { role: "system", content: evalSystem },
          { role: "user", content: evalUser },
        ],
        true,
      );

      let evalObj: {
        overall_score: number;
        technical_score: number;
        communication_score: number;
        strengths: string[];
        weaknesses: string[];
        training_plan: string[];
        summary: string;
        decision: "accepted" | "needs_training" | "rejected";
      };
      try {
        evalObj = JSON.parse(raw);
      } catch {
        evalObj = {
          overall_score: 60,
          technical_score: 60,
          communication_score: 60,
          strengths: [],
          weaknesses: [],
          training_plan: [],
          summary: raw.slice(0, 400),
          decision: "needs_training",
        };
      }

      await supabase
        .from("interviews")
        .update({
          status: "completed",
          completed_at: new Date().toISOString(),
          overall_score: evalObj.overall_score,
          technical_score: evalObj.technical_score,
          communication_score: evalObj.communication_score,
          strengths: evalObj.strengths,
          weaknesses: evalObj.weaknesses,
          training_plan: evalObj.training_plan,
          summary: evalObj.summary,
          decision: evalObj.decision,
        })
        .eq("id", interview.id);

      // Points
      const earn =
        evalObj.decision === "accepted" ? POINTS_INTERVIEW_ACCEPTED : POINTS_INTERVIEW_COMPLETE;
      await supabase.from("points_ledger").insert({
        user_id: userId,
        delta: earn,
        reason: ar ? "إكمال المقابلة الافتراضية" : "Completed virtual interview",
        metadata: { interview_id: interview.id, decision: evalObj.decision },
      });

      // Virtual offer for accepted / needs_training
      if (evalObj.decision === "accepted" || evalObj.decision === "needs_training") {
        const { data: lvl } = await supabase
          .from("job_levels")
          .select("name_en,name_ar")
          .eq("id", interview.job_level_id!)
          .maybeSingle();
        const jobTitle = lvl ? (ar ? lvl.name_ar : lvl.name_en) : "Virtual Role";
        const start = new Date();
        start.setDate(start.getDate() + 7);
        await supabase.from("virtual_offers").insert({
          user_id: userId,
          interview_id: interview.id,
          virtual_company_id: interview.virtual_company_id,
          job_level_id: interview.job_level_id,
          job_title: jobTitle,
          virtual_salary: 1500 + evalObj.overall_score * 20,
          currency: "USD",
          start_date: start.toISOString().slice(0, 10),
          status: "pending",
          contract_text: evalObj.summary,
        });
      }

      const closing = ar
        ? `[سارة]: شكراً لوقتك. انتهت المقابلة، يمكنك مراجعة التقييم النهائي الآن.`
        : `[Sarah]: Thank you for your time. The interview is complete — you can review the final evaluation now.`;
      await supabase.from("interview_messages").insert({
        interview_id: interview.id,
        user_id: userId,
        role: "assistant",
        persona: "panel",
        content: closing,
      });

      return { done: true as const, evaluation: evalObj };
    }

    // Continue interview
    const reply = await callAI(all);
    await supabase.from("interview_messages").insert({
      interview_id: interview.id,
      user_id: userId,
      role: "assistant",
      persona: "panel",
      content: reply,
    });
    return { done: false as const, reply, turn: userTurns };
  });
