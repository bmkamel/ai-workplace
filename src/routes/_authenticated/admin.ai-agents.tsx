import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Loader2, Save, Bot } from "lucide-react";
import { adminListAgents, adminUpdateAgent } from "@/lib/admin-agents.functions";

export const Route = createFileRoute("/_authenticated/admin/ai-agents")({
  head: () => ({ meta: [{ title: "AI Agents — BMK Admin" }] }),
  component: AdminAiAgents,
});
  head: () => ({ meta: [{ title: "AI Agents — BMK Admin" }] }),
  component: AdminAiAgents,
});

type Agent = {
  id: string; slug: string; name_en: string; name_ar: string;
  description: string | null; persona: string | null; system_prompt: string | null;
  enabled: boolean; version: string; provider: string; model: string;
};
type Skill = { id: string; name_en: string; name_ar: string; category_id: string | null };
type Link2 = { agent_id: string; skill_id: string };

function AdminAiAgents() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [agents, setAgents] = useState<Agent[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [links, setLinks] = useState<Link2[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (u.user) {
        const { data: r } = await supabase.from("user_roles").select("role").eq("user_id", u.user.id);
        setIsAdmin((r ?? []).some((x: { role: string }) => x.role === "admin"));
      }
      const [{ data: a }, { data: s }, { data: l }] = await Promise.all([
        supabase.from("ai_agents").select("*").order("name_en"),
        supabase.from("ai_skills").select("id,name_en,name_ar,category_id").order("name_en"),
        supabase.from("ai_agent_skills").select("*"),
      ]);
      setAgents((a ?? []) as Agent[]);
      setSkills((s ?? []) as Skill[]);
      setLinks((l ?? []) as Link2[]);
      setLoading(false);
    })();
  }, []);

  async function toggleEnabled(a: Agent) {
    const { error } = await supabase.from("ai_agents").update({ enabled: !a.enabled }).eq("id", a.id);
    if (error) return toast.error(error.message);
    setAgents((p) => p.map((x) => x.id === a.id ? { ...x, enabled: !x.enabled } : x));
  }

  async function saveAgent(a: Agent) {
    const { error } = await supabase.from("ai_agents").update({
      description: a.description, persona: a.persona, system_prompt: a.system_prompt,
      version: a.version, provider: a.provider, model: a.model,
    }).eq("id", a.id);
    if (error) return toast.error(error.message);
    toast.success(ar ? "تم الحفظ" : "Saved");
  }

  async function toggleSkill(agentId: string, skillId: string) {
    const exists = links.some((l) => l.agent_id === agentId && l.skill_id === skillId);
    if (exists) {
      const { error } = await supabase.from("ai_agent_skills").delete().eq("agent_id", agentId).eq("skill_id", skillId);
      if (error) return toast.error(error.message);
      setLinks((p) => p.filter((l) => !(l.agent_id === agentId && l.skill_id === skillId)));
    } else {
      const { error } = await supabase.from("ai_agent_skills").insert({ agent_id: agentId, skill_id: skillId });
      if (error) return toast.error(error.message);
      setLinks((p) => [...p, { agent_id: agentId, skill_id: skillId }]);
    }
  }

  if (loading) return <div className="p-12 text-center text-cream"><Loader2 className="inline animate-spin" /></div>;
  if (!isAdmin) return <div className="p-12 text-center text-cream/70">{ar ? "غير مصرّح" : "Unauthorized"}</div>;

  return (
    <div className="mx-auto max-w-7xl px-4 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-cream">{ar ? "وكلاء الذكاء الاصطناعي" : "AI Agents"}</h1>
          <p className="text-cream/60 text-sm mt-1">{agents.length} {ar ? "وكيل" : "agents"}</p>
        </div>
        <Link to="/admin/ai-skills" className="rounded-md border border-gold/40 px-4 py-2 text-sm text-gold hover:bg-gold/10">← {ar ? "المهارات" : "Skills"}</Link>
      </div>

      <div className="grid gap-3">
        {agents.map((a) => {
          const myLinks = links.filter((l) => l.agent_id === a.id);
          return (
            <details key={a.id} className="rounded-xl border border-border/40 bg-card/40">
              <summary className="cursor-pointer flex items-center gap-3 p-4">
                <Bot className="h-5 w-5 text-gold" />
                <span className={`h-2 w-2 rounded-full ${a.enabled ? "bg-emerald-400" : "bg-cream/30"}`} />
                <div className="flex-1 min-w-0">
                  <div className="text-cream font-semibold">{ar ? a.name_ar : a.name_en}</div>
                  <div className="text-xs text-cream/50 truncate">{a.slug} · {a.version} · {myLinks.length} {ar ? "مهارة" : "skills"}</div>
                </div>
                <button onClick={(e) => { e.preventDefault(); toggleEnabled(a); }}
                  className={`text-xs px-3 py-1 rounded-full border ${a.enabled ? "border-emerald-400/40 text-emerald-300 bg-emerald-500/10" : "border-cream/20 text-cream/60"}`}>
                  {a.enabled ? (ar ? "مفعّل" : "Enabled") : (ar ? "معطّل" : "Disabled")}
                </button>
              </summary>
              <div className="border-t border-border/40 p-4 space-y-3 text-sm">
                <div className="grid sm:grid-cols-3 gap-3">
                  <Field label={ar ? "الإصدار" : "Version"} value={a.version} onChange={(v) => setAgents((p) => p.map((x) => x.id === a.id ? { ...x, version: v } : x))} />
                  <Field label={ar ? "المزوّد" : "Provider"} value={a.provider} onChange={(v) => setAgents((p) => p.map((x) => x.id === a.id ? { ...x, provider: v } : x))} />
                  <Field label={ar ? "النموذج" : "Model"} value={a.model} onChange={(v) => setAgents((p) => p.map((x) => x.id === a.id ? { ...x, model: v } : x))} />
                </div>
                <div>
                  <label className="text-xs text-cream/60">{ar ? "الوصف" : "Description"}</label>
                  <input value={a.description ?? ""} onChange={(e) => setAgents((p) => p.map((x) => x.id === a.id ? { ...x, description: e.target.value } : x))}
                    className="mt-1 w-full bg-background/40 border border-border/40 rounded-md p-2 text-cream" />
                </div>
                <div>
                  <label className="text-xs text-cream/60">{ar ? "الشخصية" : "Persona"}</label>
                  <textarea value={a.persona ?? ""} rows={2}
                    onChange={(e) => setAgents((p) => p.map((x) => x.id === a.id ? { ...x, persona: e.target.value } : x))}
                    className="mt-1 w-full bg-background/40 border border-border/40 rounded-md p-2 text-cream" />
                </div>
                <div>
                  <label className="text-xs text-cream/60">{ar ? "موجّه النظام" : "System Prompt"}</label>
                  <textarea value={a.system_prompt ?? ""} rows={6}
                    onChange={(e) => setAgents((p) => p.map((x) => x.id === a.id ? { ...x, system_prompt: e.target.value } : x))}
                    className="mt-1 w-full bg-background/40 border border-border/40 rounded-md p-2 text-cream font-mono text-xs" />
                </div>
                <div>
                  <label className="text-xs text-cream/60 mb-2 block">{ar ? "المهارات المرتبطة" : "Linked skills"}</label>
                  <div className="flex flex-wrap gap-2 max-h-60 overflow-auto p-2 border border-border/30 rounded-md">
                    {skills.map((s) => {
                      const linked = myLinks.some((l) => l.skill_id === s.id);
                      return (
                        <button key={s.id} onClick={() => toggleSkill(a.id, s.id)}
                          className={`text-xs px-2.5 py-1 rounded-full border ${linked ? "bg-gold/20 border-gold/50 text-gold" : "border-border/40 text-cream/60 hover:text-cream"}`}>
                          {ar ? s.name_ar : s.name_en}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="flex justify-end">
                  <button onClick={() => saveAgent(a)}
                    className="inline-flex items-center gap-2 rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft">
                    <Save className="h-4 w-4" /> {ar ? "حفظ" : "Save"}
                  </button>
                </div>
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="text-xs text-cream/60">{label}</label>
      <input value={value} onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full bg-background/40 border border-border/40 rounded-md p-2 text-cream" />
    </div>
  );
}
