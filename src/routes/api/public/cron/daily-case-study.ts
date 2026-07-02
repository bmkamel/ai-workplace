import { createFileRoute } from "@tanstack/react-router";
import { requireCronSecret } from "@/lib/cron-auth.server";

export const Route = createFileRoute("/api/public/cron/daily-case-study")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const unauthorized = requireCronSecret(request);
        if (unauthorized) return unauthorized;
        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const today = new Date().toISOString().slice(0, 10);

          const { data: existing } = await supabaseAdmin
            .from("daily_case_studies")
            .select("id")
            .eq("case_date", today)
            .maybeSingle();
          if (existing) {
            return Response.json({ ok: true, skipped: true });
          }

          const industries = ["Manufacturing", "Retail", "Construction", "Services", "Non-Profit", "Government"];
          const industry = industries[Math.floor(Math.random() * industries.length)];

          const prompt = `Generate a realistic Arabic business case study (300-400 words) for the ${industry} industry. Include 3 IFRS/IPSAS-relevant accounting decisions. Return strictly JSON with keys: title (Arabic), scenario (Arabic, narrative), questions (array of 3 Arabic open questions), ifrs_topics (array of standard codes).`;

          const { aiJSON } = await import("@/lib/ai-gateway.server");
          let parsed: { title?: string; scenario?: string; questions?: unknown[]; ifrs_topics?: string[] } = {};
          try {
            const { data, raw } = await aiJSON<typeof parsed>({
              messages: [
                { role: "system", content: "You are a CPA and IFRS expert. Output valid JSON only." },
                { role: "user", content: prompt },
              ],
              operation: "daily_case_study",
              agentCode: "daily-case",
              responseFormat: "json",
            });
            parsed = data ?? { title: "حالة اليوم", scenario: raw, questions: [], ifrs_topics: [] };
          } catch (e) {
            return Response.json({ ok: false, error: `AI: ${(e as Error).message}` }, { status: 502 });
          }

          const { error } = await supabaseAdmin.from("daily_case_studies").insert({
            case_date: today,
            title: parsed.title ?? "حالة اليوم",
            industry,
            scenario: parsed.scenario ?? "",
            questions: (parsed.questions ?? []) as never,
            ifrs_topics: parsed.ifrs_topics ?? [],
            difficulty: "intermediate",
          });
          if (error) throw error;

          return Response.json({ ok: true, date: today, industry });
        } catch (err) {
          return Response.json({ ok: false, error: (err as Error).message }, { status: 500 });
        }
      },
    },
  },
});
