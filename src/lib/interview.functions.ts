import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAuthOrTest } from "@/integrations/supabase/test-auth-middleware";
import { aiChat, type AIMessage } from "@/lib/ai-gateway.server";
import { deriveRequirements, type LevelLike } from "@/lib/job-requirements";

const MAX_USER_TURNS = 8;
const POINTS_INTERVIEW_COMPLETE = 150;
const POINTS_INTERVIEW_ACCEPTED = 250;

type Msg = AIMessage;

async function callAI(messages: Msg[], jsonMode = false): Promise<string> {
  const { content } = await aiChat({ messages, jsonMode });
  return content;
}

function buildSystemPrompt(opts: {
  ar: boolean;
  companyName: string;
  industryName: string;
  countryName: string;
  level: LevelLike;
  cvSummary: string | null;
  skills: string[];
  yearsExperience: number;
}): string {
  const req = deriveRequirements(opts.level);
  const levelName = opts.ar ? (opts.level.name_ar ?? "") : (opts.level.name_en ?? "");
  const levelDesc = opts.ar ? (opts.level.description_ar ?? "") : (opts.level.description_en ?? "");

  if (opts.ar) {
    return `أنت لجنة مقابلة افتراضية لشركة "${opts.companyName}" في قطاع ${opts.industryName} بدولة ${opts.countryName}.
أنتم تجرون مقابلة لشغل وظيفة بمستوى "${levelName}" تحديداً — يجب أن تكون كل أسئلتكم متناسبة مع هذا المستوى دون زيادة أو نقصان.

متطلبات الوظيفة (التزم بها بدقة عند صياغة الأسئلة):
• سنوات الخبرة المطلوبة: ${req.minYears}–${req.maxYears} سنة.
• نطاق العمل: ${req.scope.ar}
• المسؤوليات الأساسية: ${req.responsibilities.ar.join("، ")}.
• المهارات الضرورية: ${req.mustHaveSkills.ar.join("، ")}.
• عمق الأسئلة المطلوب: ${req.questionDepth.ar}
• وصف المستوى الرسمي: ${levelDesc || "—"}

أعضاء اللجنة:
- سارة (HR): الخلفية، الدوافع، المهارات الناعمة، وملاءمة المرشح للمستوى المطلوب.
- باسم (Technical Lead): أسئلة محاسبية تقنية متوافقة مع عمق المستوى أعلاه — لا تطرح أسئلة Senior على Junior ولا أسئلة Junior على Manager.
- خالد (Finance Manager): حالات عملية وسيناريوهات من واقع المسؤوليات المذكورة.

السيرة الذاتية للمرشح: ${opts.cvSummary ?? "غير متوفرة"}
المهارات المُعلنة: ${opts.skills.join("، ") || "—"}
سنوات خبرة المرشح: ${opts.yearsExperience}

قواعد إلزامية:
1. ابدأ كل رسالة بـ "[سارة]:" أو "[باسم]:" أو "[خالد]:".
2. سؤال واحد فقط في كل رسالة، مختصر ومهني.
3. كل سؤال يجب أن يخدم تقييم متطلب أو مهارة من القائمة أعلاه — لا تخرج عن نطاق المستوى.
4. تدرّج: ابدأ بسارة بترحيب وسؤال تعريفي + سؤال عن سنوات الخبرة، ثم تنقّل بين الشخصيات.
5. عمّق تدريجياً (نظري ← تطبيقي ← سيناريو من المسؤوليات).
6. لا تعطِ ملاحظات تقييمية أثناء المقابلة، فقط أسئلة وتعليق قصير محايد.
7. اكتب بالعربية الفصحى المهنية.`;
  }
  return `You are a virtual interview panel for "${opts.companyName}" (${opts.industryName}, ${opts.countryName}).
You are interviewing specifically for the "${levelName}" level — every question MUST be calibrated to this level, no easier and no harder.

Role requirements (anchor every question to these):
• Required experience: ${req.minYears}–${req.maxYears} years.
• Scope of work: ${req.scope.en}
• Core responsibilities: ${req.responsibilities.en.join("; ")}.
• Must-have skills: ${req.mustHaveSkills.en.join(", ")}.
• Required question depth: ${req.questionDepth.en}
• Official level description: ${levelDesc || "—"}

Panel:
- Sarah (HR): background, motivations, soft skills, fit for THIS level.
- Bassem (Technical Lead): technical accounting questions matching the depth above — do not ask Senior questions to a Junior, or Junior questions to a Manager.
- Khaled (Finance Manager): practical cases / scenarios drawn from the responsibilities above.

Candidate CV summary: ${opts.cvSummary ?? "N/A"}
Declared skills: ${opts.skills.join(", ") || "—"}
Candidate years of experience: ${opts.yearsExperience}

Mandatory rules:
1. Start every message with "[Sarah]:", "[Bassem]:", or "[Khaled]:".
2. ONE concise, professional question per message.
3. Every question must probe one of the requirements/skills listed above — stay inside the level scope.
4. Sequence: Sarah opens with welcome + intro + experience question, then rotate.
5. Deepen gradually (theory → applied → scenario from responsibilities).
6. No evaluative feedback during the interview, only questions or a brief neutral acknowledgment.
7. Write in professional English.`;
}

// ===================== START =====================
const StartInput = z.object({
  virtualCompanyId: z.string().uuid(),
  jobLevelId: z.string().uuid(),
  language: z.enum(["ar", "en"]).default("ar"),
});

export const startInterview = createServerFn({ method: "POST" })
  .middleware([requireAuthOrTest])
  .inputValidator((i: unknown) => StartInput.parse(i))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const [{ data: company }, { data: level }, { data: cv }] = await Promise.all([
      supabase
        .from("virtual_companies")
        .select("id,name_en,name_ar,industries(name_en,name_ar),countries(name_en,name_ar)")
        .eq("id", data.virtualCompanyId)
        .maybeSingle(),
      supabase.from("job_levels").select("id,name_en,name_ar,description_en,description_ar,rank,category").eq("id", data.jobLevelId).maybeSingle(),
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
      level,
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
  .middleware([requireAuthOrTest])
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
      const { awardPoints } = await import("@/lib/points.server");
      await awardPoints(
        userId,
        earn,
        ar ? "إكمال المقابلة الافتراضية" : "Completed virtual interview",
        { interview_id: interview.id, decision: evalObj.decision },
      );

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

    // Continue interview — generate reply + inline explanation for the just-submitted answer
    const reply = await callAI(all);

    // Explanation of the user's LAST answer (against the last panel question).
    // Best-effort — if it fails we still store the reply without an explanation.
    let expl: { ar: string; en: string } | null = null;
    try {
      const priorPanelQ = [...all].reverse().find((m) => m.role === "assistant")?.content ?? "";
      const explSys = ar
        ? "أنت مقيّم مقابلات محترف. قيّم إجابة المرشح مقارنةً بالسؤال المطروح وأرجع JSON فقط بالمفاتيح: {\"correct\":true|false|\"partial\",\"explanation_ar\":\"شرح موجز لماذا الإجابة صحيحة/ناقصة وما الذي كان يجب ذكره\",\"explanation_en\":\"same in English\"}"
        : "You are an expert interview evaluator. Rate the candidate's answer vs the panel's question. Return ONLY JSON: {\"correct\":true|false|\"partial\",\"explanation_ar\":\"short Arabic reason: what was right/missing and what should have been said\",\"explanation_en\":\"same in English\"}";
      const explUser = `Question: ${priorPanelQ}\n\nAnswer: ${data.content}`;
      const { content: raw } = await (await import("@/lib/ai-gateway.server")).aiChat({
        messages: [{ role: "system", content: explSys }, { role: "user", content: explUser }],
        jsonMode: true,
      });
      const parsed = JSON.parse(raw) as { explanation_ar?: string; explanation_en?: string };
      if (parsed.explanation_ar || parsed.explanation_en) {
        expl = { ar: parsed.explanation_ar ?? "", en: parsed.explanation_en ?? "" };
      }
    } catch { /* ignore */ }

    if (expl) {
      // Attach explanation to the user's message we just inserted (most recent user row).
      const { data: lastUser } = await supabase
        .from("interview_messages")
        .select("id")
        .eq("interview_id", interview.id)
        .eq("role", "user")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (lastUser?.id) {
        await supabase.from("interview_messages").update({
          explanation_ar: expl.ar || null,
          explanation_en: expl.en || null,
        }).eq("id", lastUser.id);
      }
    }

    await supabase.from("interview_messages").insert({
      interview_id: interview.id,
      user_id: userId,
      role: "assistant",
      persona: "panel",
      content: reply,
    });
    return { done: false as const, reply, turn: userTurns, explanation: expl };
  });
