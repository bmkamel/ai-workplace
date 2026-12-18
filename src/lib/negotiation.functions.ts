import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { aiChat } from "@/lib/ai-gateway.server";

const NegotiateInput = z.object({
  offerId: z.string().uuid(),
  strategy: z.enum(["higher_salary", "flexible_hours", "training_allowance"]),
  language: z.enum(["ar", "en"]).default("ar"),
});

export const negotiateOffer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => NegotiateInput.parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: offer } = await supabase
      .from("virtual_offers")
      .select("id,job_title,virtual_salary,currency,start_date,negotiation_outcome")
      .eq("id", data.offerId)
      .eq("user_id", userId)
      .maybeSingle();
    if (!offer) throw new Error("Offer not found");
    if (offer.negotiation_outcome) throw new Error("Already negotiated");

    const ar = data.language === "ar";
    const strategyText: Record<typeof data.strategy, { ar: string; en: string }> = {
      higher_salary: { ar: "طلب زيادة الراتب بنسبة 15%.", en: "Request a 15% higher salary." },
      flexible_hours: { ar: "طلب ساعات عمل مرنة (3 أيام مكتب / يومان عن بُعد).", en: "Request flexible hours (3 office / 2 remote)." },
      training_allowance: { ar: "طلب بدل تدريب سنوي بقيمة 1500$.", en: "Request an annual $1,500 training allowance." },
    };

    const sys = ar
      ? `أنت مدير الموارد البشرية في الشركة الافتراضية. الموظف قدّم طلب تفاوض على عرض العمل. قيّم الطلب مقارنةً بالراتب الحالي (${offer.virtual_salary} ${offer.currency}) وأصدر قرارك.
أرجع JSON فقط بهذه المفاتيح:
{"result":"accepted|counter|rejected","new_salary":رقم أو null,"perks":"نص قصير أو null","reply_ar":"رسالة مهنية للموظف","reply_en":"same in English","explanation_ar":"شرح موجز لسبب القرار (نصائح التفاوض)","explanation_en":"same in English","skill_score":0-100}`
      : `You are the HR Director. The candidate is negotiating their offer. Evaluate against the current salary (${offer.virtual_salary} ${offer.currency}) and decide.
Return ONLY JSON:
{"result":"accepted|counter|rejected","new_salary":number|null,"perks":"short string|null","reply_ar":"Arabic reply","reply_en":"English reply","explanation_ar":"Short reason & negotiation tip","explanation_en":"same in English","skill_score":0-100}`;

    const usr = ar ? `طلب الموظف: ${strategyText[data.strategy].ar}` : `Candidate request: ${strategyText[data.strategy].en}`;

    let outcome: {
      result: "accepted" | "counter" | "rejected";
      new_salary: number | null;
      perks: string | null;
      reply_ar: string;
      reply_en: string;
      explanation_ar: string;
      explanation_en: string;
      skill_score: number;
    };
    try {
      const { content } = await aiChat({
        messages: [{ role: "system", content: sys }, { role: "user", content: usr }],
        jsonMode: true,
      });
      outcome = JSON.parse(content);
    } catch {
      outcome = {
        result: "counter",
        new_salary: offer.virtual_salary ? Math.round(Number(offer.virtual_salary) * 1.05) : null,
        perks: null,
        reply_ar: "شكراً لطلبك. يمكننا تقديم عرض مقابل بسيط.",
        reply_en: "Thank you. We can offer a small counter.",
        explanation_ar: "التفاوض معتدل: اطلب دائماً بناءً على قيمة السوق ونتائج قابلة للقياس.",
        explanation_en: "Moderate negotiation: always anchor requests to market data and measurable results.",
        skill_score: 60,
      };
    }

    // Apply new salary if accepted / counter
    const negotiation_outcome = {
      strategy: data.strategy,
      ...outcome,
      at: new Date().toISOString(),
    } as never;
    // Offers are written by the server only; the offer was read above as the caller's own.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (outcome.result !== "rejected" && outcome.new_salary && outcome.new_salary > 0) {
      await supabaseAdmin.from("virtual_offers").update({
        negotiation_outcome,
        virtual_salary: outcome.new_salary,
      }).eq("id", offer.id).eq("user_id", userId);
    } else {
      await supabaseAdmin.from("virtual_offers").update({ negotiation_outcome }).eq("id", offer.id).eq("user_id", userId);
    }

    return outcome;
  });
