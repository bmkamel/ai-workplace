import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { Crown, MessageSquare } from "lucide-react";

export const Route = createFileRoute("/_authenticated/workforce")({
  head: () => ({ meta: [{ title: "AI Workforce — BMK" }] }),
  component: WorkforcePage,
});

type Member = { id: string; role_code: string; display_name: string; title_en: string; title_ar: string; avatar_url: string | null; personality: string | null };

function WorkforcePage() {
  const { lang } = useLang(); const ar = lang === "ar";
  const [members, setMembers] = useState<Member[]>([]);
  useEffect(() => { (async () => {
    const { data } = await supabase.from("ai_workforce").select("id,role_code,display_name,title_en,title_ar,avatar_url,personality").is("virtual_company_id", null).order("role_code");
    setMembers((data ?? []) as Member[]);
  })(); }, []);
  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="mb-8 flex items-center gap-3">
        <Crown className="h-7 w-7 text-gold" />
        <div>
          <h1 className="font-display text-3xl text-cream">{ar ? "فريق القيادة الذكي" : "AI Executive Workforce"}</h1>
          <p className="text-cream/70 text-sm mt-1">{ar ? "مديرون افتراضيون يتفاعلون معك في الشركة — كل واحد له شخصية وخبرة محددة." : "Virtual executives who interact with you — each with a distinct personality and expertise."}</p>
        </div>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {members.map((m) => (
          <div key={m.id} className="rounded-xl border border-gold/30 bg-card/40 p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="h-12 w-12 rounded-full bg-gold/20 flex items-center justify-center text-gold font-display text-lg">{m.display_name.split(" ").map((n) => n[0]).slice(0, 2).join("")}</div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-gold/10 text-gold border border-gold/30">{m.role_code}</span>
            </div>
            <h3 className="font-display text-cream text-lg">{m.display_name}</h3>
            <p className="text-gold text-sm mt-0.5">{ar ? m.title_ar : m.title_en}</p>
            {m.personality && <p className="text-cream/60 text-xs mt-2 italic">{m.personality}</p>}
            <Link to="/workforce/$role" params={{ role: m.role_code }} className="mt-4 inline-flex items-center gap-1 text-xs text-gold hover:underline"><MessageSquare className="h-3.5 w-3.5" />{ar ? "محادثة مباشرة" : "Chat 1:1"}</Link>
          </div>
        ))}
      </div>
    </div>
  );
}
