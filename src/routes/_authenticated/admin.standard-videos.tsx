import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { getAcademyBySlug, type AcademyDetail, type StandardItem } from "@/data/academies";
import { toEmbedUrl } from "@/components/academy/StandardVideos";
import { Trash2, Video, ExternalLink } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/standard-videos")({
  component: AdminStandardVideosPage,
});

type Row = {
  id: string;
  academy_slug: string;
  standard_code: string;
  title: string;
  url: string;
  language: string;
  provider: string | null;
  sort_order: number;
};

const ACADEMIES: { slug: string; label: { ar: string; en: string } }[] = [
  { slug: "ifrs", label: { ar: "IFRS — المعايير الدولية", en: "IFRS" } },
  { slug: "ipsas", label: { ar: "IPSAS — القطاع العام", en: "IPSAS" } },
];

function AdminStandardVideosPage() {
  const { lang } = useLang();
  const ar = lang === "ar";

  const [academySlug, setAcademySlug] = useState<string>("ifrs");
  const [rows, setRows] = useState<Row[]>([]);
  const [draft, setDraft] = useState({
    standard_code: "",
    title: "",
    url: "",
    language: "ar",
    provider: "",
    sort_order: 0,
  });
  const [filter, setFilter] = useState("");

  const academy: AcademyDetail | undefined = useMemo(() => getAcademyBySlug(academySlug), [academySlug]);
  const standards: StandardItem[] = academy?.standards ?? [];

  async function load() {
    const { data, error } = await supabase
      .from("standard_videos")
      .select("*")
      .eq("academy_slug", academySlug)
      .order("standard_code")
      .order("sort_order");
    if (error) toast.error(error.message);
    else setRows((data ?? []) as Row[]);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [academySlug]);

  async function addVideo() {
    if (!draft.standard_code || !draft.title || !draft.url) {
      toast.error(ar ? "اختر المعيار وأدخل عنواناً ورابطاً" : "Pick a standard, add title and URL");
      return;
    }
    const { error } = await supabase.from("standard_videos").insert({
      academy_slug: academySlug,
      standard_code: draft.standard_code,
      title: draft.title,
      url: draft.url,
      language: draft.language,
      provider: draft.provider || null,
      sort_order: draft.sort_order,
    });
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(ar ? "تمت الإضافة" : "Added");
    setDraft({ ...draft, title: "", url: "", provider: "", sort_order: 0 });
    load();
  }

  async function removeVideo(id: string) {
    const { error } = await supabase.from("standard_videos").delete().eq("id", id);
    if (error) toast.error(error.message);
    else setRows((r) => r.filter((x) => x.id !== id));
  }

  const grouped = useMemo(() => {
    const m = new Map<string, Row[]>();
    const q = filter.trim().toLowerCase();
    rows.forEach((r) => {
      if (q && !r.standard_code.toLowerCase().includes(q) && !r.title.toLowerCase().includes(q)) return;
      (m.get(r.standard_code) ?? m.set(r.standard_code, []).get(r.standard_code)!).push(r);
    });
    return Array.from(m.entries());
  }, [rows, filter]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl text-cream mb-1 flex items-center gap-2">
        <Video className="h-5 w-5 text-gold" />
        {ar ? "فيديوهات شرح المعايير" : "Standard explanation videos"}
      </h1>
      <p className="text-cream/60 text-sm mb-4">
        {ar
          ? "أضف فيديو شرح أو أكثر لكل معيار. يتم عرضها داخل بطاقة المعيار في صفحة الأكاديمية."
          : "Add one or more explanation videos per standard. They appear inside the standard card on the academy page."}
      </p>

      <div className="mb-5 flex flex-wrap gap-2">
        {ACADEMIES.map((a) => (
          <button
            key={a.slug}
            onClick={() => setAcademySlug(a.slug)}
            className={`rounded px-3 py-1 text-sm ${
              academySlug === a.slug ? "bg-gold text-navy-deep" : "border border-border/40 text-cream/70"
            }`}
          >
            {ar ? a.label.ar : a.label.en}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* List */}
        <div className="space-y-3">
          <input
            placeholder={ar ? "بحث بالمعيار أو العنوان…" : "Search by standard or title…"}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full bg-card/30 border border-border/40 rounded px-2 py-1.5 text-sm text-cream"
          />
          {grouped.length === 0 && (
            <div className="text-cream/50 text-sm border border-dashed border-border/30 rounded p-6 text-center">
              {ar ? "لا توجد فيديوهات بعد." : "No videos yet."}
            </div>
          )}
          {grouped.map(([code, list]) => (
            <div key={code} className="rounded-xl border border-border/40 bg-card/30">
              <div className="px-3 py-2 border-b border-border/30 text-sm font-bold text-gold">{code}</div>
              <ul className="divide-y divide-border/30">
                {list.map((r) => (
                  <li key={r.id} className="px-3 py-2 flex items-start gap-2 text-sm">
                    <div className="flex-1 min-w-0">
                      <div className="text-cream truncate">{r.title}</div>
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-cream/60 hover:text-gold inline-flex items-center gap-1"
                      >
                        <ExternalLink className="h-3 w-3" /> {r.url}
                      </a>
                      <div className="text-[11px] text-cream/40">
                        {r.language.toUpperCase()} · #{r.sort_order} ·{" "}
                        {toEmbedUrl(r.url) ? (ar ? "قابل للتضمين" : "Embeddable") : (ar ? "رابط خارجي" : "External link")}
                      </div>
                    </div>
                    <button
                      onClick={() => removeVideo(r.id)}
                      className="text-red-300 hover:text-red-200 p-1"
                      aria-label="delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Add form */}
        <div className="rounded-xl border border-gold/30 bg-card/40 p-4 h-fit sticky top-4 space-y-2">
          <h3 className="font-display text-cream">{ar ? "فيديو جديد" : "New video"}</h3>

          <label className="block text-xs text-cream/60">{ar ? "المعيار" : "Standard"}</label>
          <select
            value={draft.standard_code}
            onChange={(e) => setDraft({ ...draft, standard_code: e.target.value })}
            className="w-full bg-card/30 border border-border/40 rounded px-2 py-1 text-sm text-cream"
          >
            <option value="">{ar ? "— اختر —" : "— pick —"}</option>
            {standards.map((s) => (
              <option key={s.code} value={s.code}>
                {s.code} — {ar ? s.title.ar : s.title.en}
              </option>
            ))}
          </select>

          <input
            placeholder={ar ? "عنوان الفيديو" : "Video title"}
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            className="w-full bg-card/30 border border-border/40 rounded px-2 py-1 text-sm text-cream"
          />
          <input
            placeholder="https://youtube.com/watch?v=… | https://vimeo.com/… | .mp4"
            value={draft.url}
            onChange={(e) => setDraft({ ...draft, url: e.target.value })}
            className="w-full bg-card/30 border border-border/40 rounded px-2 py-1 text-sm text-cream"
          />
          <div className="grid grid-cols-3 gap-2">
            <select
              value={draft.language}
              onChange={(e) => setDraft({ ...draft, language: e.target.value })}
              className="bg-card/30 border border-border/40 rounded px-2 py-1 text-sm text-cream"
            >
              <option value="ar">AR</option>
              <option value="en">EN</option>
            </select>
            <input
              placeholder={ar ? "المنتج/المصدر" : "Provider"}
              value={draft.provider}
              onChange={(e) => setDraft({ ...draft, provider: e.target.value })}
              className="bg-card/30 border border-border/40 rounded px-2 py-1 text-sm text-cream"
            />
            <input
              type="number"
              placeholder={ar ? "الترتيب" : "Order"}
              value={draft.sort_order}
              onChange={(e) => setDraft({ ...draft, sort_order: Number(e.target.value) })}
              className="bg-card/30 border border-border/40 rounded px-2 py-1 text-sm text-cream"
            />
          </div>
          {draft.url && (
            <div className="text-[11px] text-cream/50">
              {toEmbedUrl(draft.url)
                ? (ar ? "✓ سيتم تضمين الفيديو داخل الصفحة." : "✓ Will embed inline.")
                : (ar ? "ℹ سيظهر كرابط خارجي." : "ℹ Will appear as external link.")}
            </div>
          )}
          <button
            onClick={addVideo}
            className="w-full px-3 py-1.5 rounded bg-gold text-navy-deep font-semibold text-sm"
          >
            {ar ? "إضافة فيديو" : "Add video"}
          </button>
        </div>
      </div>
    </div>
  );
}
