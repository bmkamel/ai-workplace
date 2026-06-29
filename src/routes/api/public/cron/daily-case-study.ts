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

          const apiKey = process.env.LOVABLE_API_KEY;
          if (!apiKey) {
            return Response.json({ ok: false, error: "Missing LOVABLE_API_KEY" }, { status: 500 });
          }

          const industries = ["Manufacturing", "Retail", "Construction", "Services", "Non-Profit", "Government"];
          const industry = industries[Math.floor(Math.random() * industries.length)];

          const prompt = `Generate a realistic Arabic business case study (300-400 words) for the ${industry} industry. Include 3 IFRS/IPSAS-relevant accounting decisions. Return strictly JSON with keys: title (Arabic), scenario (Arabic, narrative), questions (array of 3 Arabic open questions), ifrs_topics (array of standard codes).`;

          const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Lovable-API-Key": apiKey,
            },
            body: JSON.stringify({
              model: "google/gemini-2.5-flash",
              messages: [
                { role: "system", content: "You are a CPA and IFRS expert. Output valid JSON only." },
                { role: "user", content: prompt },
              ],
              response_format: { type: "json_object" },
            }),
          });

          if (!aiRes.ok) {
            return Response.json({ ok: false, error: `AI ${aiRes.status}` }, { status: 502 });
          }
          const aiJson = await aiRes.json();
          const raw = aiJson.choices?.[0]?.message?.content ?? "{}";
          let parsed: { title?: string; scenario?: string; questions?: unknown[]; ifrs_topics?: string[] } = {};
          try {
            parsed = JSON.parse(raw);
          } catch {
            parsed = { title: "حالة اليوم", scenario: raw, questions: [], ifrs_topics: [] };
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
