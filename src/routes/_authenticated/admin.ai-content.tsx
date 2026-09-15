import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { useLang } from "@/i18n/LanguageProvider";
import {
  generateContentDraft,
  AI_CONTENT_FORMATS,
  type AiContentFormat,
  type GeneratedDraft,
} from "@/lib/ai-content.functions";
import { saveContent } from "@/lib/content-control.functions";

export const Route = createFileRoute("/_authenticated/admin/ai-content")({
  head: () => ({ meta: [{ title: "استوديو المحتوى بالذكاء الاصطناعي — BMK" }, { name: "robots", content: "noindex" }] }),
  component: AiContentStudio,
});

const FORMAT_TO_TYPE: Partial<Record<AiContentFormat, string>> = {
  article: "article",
  seo_landing: "page",
  lesson: "lesson",
  faq: "faq",
  case_study: "case_study",
  quiz: "quiz",
};

function AiContentStudio() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const generate = useServerFn(generateContentDraft);
  const save = useServerFn(saveContent);

  const [format, setFormat] = useState<AiContentFormat>("article");
  const [topic, setTopic] = useState("");
  const [audience, setAudience] = useState("");
  const [keywords, setKeywords] = useState("");
  const [draft, setDraft] = useState<GeneratedDraft | null>(null);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [autoPublish, setAutoPublish] = useState(true);

  async function persist(d: GeneratedDraft, publish: boolean) {
    setSaving(true);
    try {
      await save({
        data: {
          patch: {
            content_type: FORMAT_TO_TYPE[format] ?? "marketing_block",
            slug: `${d.slug}-${Date.now().toString(36).slice(-4)}`,
            title_ar: d.title_ar,
            title_en: d.title_en,
            summary_ar: d.summary_ar,
            summary_en: d.summary_en,
            body_ar: d.body_ar,
            body_en: d.body_en,
            seo_description_ar: d.seo_description_ar,
            seo_description_en: d.seo_description_en,
            status: publish ? "published" : "draft",
            is_visible: publish,
            search_index: publish,
            ar_enabled: true,
            en_enabled: true,
            publish_at: publish ? new Date().toISOString() : null,
          },
        },
      } as never);
      toast.success(
        publish
          ? ar
            ? "نُشر تلقائياً وأصبح مرئياً"
            : "Published automatically and now visible"
          : ar
            ? "حُفظ كمسودة للمراجعة البشرية"
            : "Saved as draft for human review",
      );
    } catch {
      toast.error(ar ? "تعذّر الحفظ" : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function run() {
    setBusy(true);
    setDraft(null);
    try {
      const d = (await generate({ data: { format, topic, audience, keywords } } as never)) as GeneratedDraft;
      setDraft(d);
      if (autoPublish) await persist(d, true);
    } catch {
      toast.error(ar ? "تعذّر التوليد. حاول لاحقاً." : "Generation failed. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl text-cream mb-1">
        {ar ? "استوديو المحتوى بالذكاء الاصطناعي" : "AI Content Studio"}
      </h1>
      <p className="text-cream/60 text-sm mb-4">
        {ar
          ? "عند تفعيل النشر التلقائي يُنشر المحتوى فور توليده ويصبح مرئياً وقابلاً للفهرسة. النموذج ممنوع من اختلاق معايير أو مصادر أو إحصاءات."
          : "With auto-publish on, generated content goes live immediately and becomes indexable. The model may not invent standards, sources or statistics."}
      </p>

      <label className="flex items-center gap-2 text-sm text-cream/80 mb-6">
        <input
          type="checkbox"
          checked={autoPublish}
          onChange={(e) => setAutoPublish(e.target.checked)}
          className="accent-gold"
        />
        {ar ? "نشر تلقائي فور التوليد" : "Auto-publish right after generation"}
      </label>

      <div className="grid gap-3 md:grid-cols-2 mb-4">
        <select
          value={format}
          onChange={(e) => setFormat(e.target.value as AiContentFormat)}
          className="rounded bg-card/40 border border-border/50 px-3 py-2 text-sm text-cream"
        >
          {AI_CONTENT_FORMATS.map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
        <input
          value={audience}
          onChange={(e) => setAudience(e.target.value)}
          placeholder={ar ? "الجمهور المستهدف (اختياري)" : "Audience (optional)"}
          className="rounded bg-card/40 border border-border/50 px-3 py-2 text-sm text-cream"
        />
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder={ar ? "الموضوع" : "Topic"}
          className="rounded bg-card/40 border border-border/50 px-3 py-2 text-sm text-cream md:col-span-2"
        />
        <input
          value={keywords}
          onChange={(e) => setKeywords(e.target.value)}
          placeholder={ar ? "كلمات مفتاحية (اختياري)" : "Keywords (optional)"}
          className="rounded bg-card/40 border border-border/50 px-3 py-2 text-sm text-cream md:col-span-2"
        />
      </div>

      <button
        onClick={run}
        disabled={busy || topic.trim().length < 4}
        className="px-4 py-2 rounded bg-gold text-navy-deep text-sm font-semibold disabled:opacity-50"
      >
        {busy ? (ar ? "جارٍ التوليد…" : "Generating…") : ar ? "توليد مسودة" : "Generate draft"}
      </button>

      {draft && (
        <div className="mt-8 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <article dir="rtl" className="rounded-xl border border-border/50 p-4">
              <h2 className="text-cream font-semibold mb-1">{draft.title_ar}</h2>
              <p className="text-cream/60 text-xs mb-3">{draft.summary_ar}</p>
              <pre className="whitespace-pre-wrap text-cream/80 text-sm font-sans">{draft.body_ar}</pre>
            </article>
            <article dir="ltr" className="rounded-xl border border-border/50 p-4">
              <h2 className="text-cream font-semibold mb-1">{draft.title_en}</h2>
              <p className="text-cream/60 text-xs mb-3">{draft.summary_en}</p>
              <pre className="whitespace-pre-wrap text-cream/80 text-sm font-sans">{draft.body_en}</pre>
            </article>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => persist(draft, true)}
              disabled={saving}
              className="px-4 py-2 rounded bg-gold text-navy-deep text-sm font-semibold disabled:opacity-50"
            >
              {saving ? (ar ? "جارٍ الحفظ…" : "Saving…") : ar ? "نشر الآن" : "Publish now"}
            </button>
            <button
              onClick={() => persist(draft, false)}
              disabled={saving}
              className="px-4 py-2 rounded border border-gold/50 text-gold text-sm disabled:opacity-50"
            >
              {ar ? "حفظ كمسودة" : "Save as draft"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
