import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles, Plus, Trash2, GraduationCap, Clock, BookOpen, ChevronDown, ChevronUp, FileSignature, Loader2 } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { recommendTrainingPlan, acceptOfferWithTrainingPath, type TrainingPathItem } from "@/lib/training-plan.functions";
import { TRAINING_CATALOG, CATALOG_BY_KEY, LEARNING_METHOD_LABELS, type TrainingCatalogItem } from "@/data/training-catalog";

export const Route = createFileRoute("/_authenticated/training-plan/$offerId")({
  head: () => ({ meta: [{ title: "خطة التدريب — BMK" }] }),
  component: TrainingPlanPage,
});

function TrainingPlanPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const { offerId } = Route.useParams();
  const navigate = useNavigate();
  const recommend = useServerFn(recommendTrainingPlan);
  const accept = useServerFn(acceptOfferWithTrainingPath);

  const [items, setItems] = useState<TrainingPathItem[]>([]);
  const [jobTitle, setJobTitle] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const t = ar ? {
    title: "خطة التدريب المقترحة بالذكاء الاصطناعي",
    intro: "بناءً على نتائج المقابلة والوظيفة المستهدفة، اقترح BMK المسارات التالية. يمكنك حذف أي مسار أو إضافة مسارات إضافية من الكتالوج قبل قبول العرض.",
    forJob: "للوظيفة:",
    required: "إلزامي", optional: "اختياري",
    toggle: "تبديل الإلزامية", remove: "إزالة",
    rationale: "سبب التوصية",
    curriculum: "المنهج التفصيلي", methods: "وسائل التعلم", hours: "ساعة تقديرية",
    deliverables: "المخرجات", level: "المستوى",
    add: "إضافة مسار آخر", addTitle: "اختر من كتالوج التدريب",
    accept: "قبول العرض وإنشاء العقد", processing: "جاري الحفظ…",
    none: "لا توجد مسارات. أضف مساراً واحداً على الأقل.",
    showDetails: "عرض التفاصيل", hideDetails: "إخفاء التفاصيل",
    level_beginner: "مبتدئ", level_intermediate: "متوسط", level_advanced: "متقدم",
    aiTag: "اقتراح ذكي",
  } : {
    title: "AI-Recommended Training Plan",
    intro: "Based on your interview and target role, BMK proposes the paths below. Remove any path or add more from the catalog before accepting the offer.",
    forJob: "For role:",
    required: "Required", optional: "Optional",
    toggle: "Toggle required", remove: "Remove",
    rationale: "Why recommended",
    curriculum: "Curriculum", methods: "Learning methods", hours: "estimated hours",
    deliverables: "Deliverables", level: "Level",
    add: "Add another path", addTitle: "Pick from the training catalog",
    accept: "Accept Offer & Create Contract", processing: "Saving…",
    none: "No paths. Add at least one.",
    showDetails: "Show details", hideDetails: "Hide details",
    level_beginner: "Beginner", level_intermediate: "Intermediate", level_advanced: "Advanced",
    aiTag: "AI pick",
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await recommend({ data: { offerId } });
        if (cancelled) return;
        setItems(res.items);
        setJobTitle(res.jobTitle);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Failed to load");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offerId]);

  const availableToAdd = useMemo(
    () => TRAINING_CATALOG.filter((c) => !items.some((i) => i.key === c.key)),
    [items],
  );

  function removeItem(key: string) {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }
  function toggleRequired(key: string) {
    setItems((prev) => prev.map((i) => i.key === key ? { ...i, required: !i.required } : i));
  }
  function addItem(c: TrainingCatalogItem) {
    setItems((prev) => prev.some((i) => i.key === c.key) ? prev : [...prev, {
      type: c.type, key: c.key, title_ar: c.title.ar, title_en: c.title.en, required: false,
    }]);
    setShowAdd(false);
  }

  async function submit() {
    if (items.length === 0) { toast.error(t.none); return; }
    setSubmitting(true);
    try {
      const res = await accept({ data: { offerId, language: lang, trainingPath: items } });
      navigate({ to: "/contract/$id", params: { id: res.contractId } });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-2">
        <Sparkles className="h-6 w-6 text-gold" />
        <h1 className="font-display text-3xl text-cream">{t.title}</h1>
      </div>
      <p className="text-cream/70 text-sm mb-2">{t.intro}</p>
      {jobTitle && <p className="text-xs text-cream/50 mb-6">{t.forJob} <span className="text-gold">{jobTitle}</span></p>}

      {loading ? (
        <div className="rounded-xl border border-border/40 bg-card/40 p-10 text-center text-cream/60 flex items-center justify-center gap-2">
          <Loader2 className="h-5 w-5 animate-spin text-gold" /> {ar ? "يعمل BMK Career Coach على بناء خطتك…" : "BMK Career Coach is building your plan…"}
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {items.map((item) => {
              const c = CATALOG_BY_KEY[item.key];
              const isOpen = expanded === item.key;
              return (
                <div key={item.key} className="rounded-xl border border-border/40 bg-card/40 overflow-hidden">
                  <div className="flex items-start gap-3 p-4">
                    <GraduationCap className="h-5 w-5 text-gold mt-0.5 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-medium text-cream">{ar ? item.title_ar : item.title_en}</h3>
                        <span className={`text-[10px] rounded-full px-2 py-0.5 border ${item.required ? "border-gold/50 text-gold bg-gold/10" : "border-border/60 text-cream/60"}`}>
                          {item.required ? t.required : t.optional}
                        </span>
                        {c && <span className="text-[10px] rounded-full px-2 py-0.5 border border-border/60 text-cream/60">{t[`level_${c.level}` as const]}</span>}
                        {c && <span className="text-[10px] text-cream/50 inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {c.estimated_hours} {t.hours}</span>}
                      </div>
                      {(item.rationale_ar || item.rationale_en) && (
                        <p className="mt-1 text-xs text-cream/70">
                          <span className="text-gold/80 me-1">[{t.aiTag}]</span>
                          {ar ? (item.rationale_ar ?? item.rationale_en) : (item.rationale_en ?? item.rationale_ar)}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button onClick={() => toggleRequired(item.key)} title={t.toggle} className="rounded-md border border-border/60 px-2 py-1 text-[11px] text-cream/70 hover:bg-card/70">{t.toggle}</button>
                      <button onClick={() => setExpanded(isOpen ? null : item.key)} className="rounded-md p-1.5 text-cream/60 hover:text-cream">
                        {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </button>
                      <button onClick={() => removeItem(item.key)} title={t.remove} className="rounded-md p-1.5 text-red-400 hover:bg-red-400/10">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  {isOpen && c && (
                    <div className="border-t border-border/40 bg-navy-deep/40 p-4 space-y-4">
                      <div>
                        <div className="text-xs font-semibold text-gold mb-2 flex items-center gap-1.5"><BookOpen className="h-3.5 w-3.5" /> {t.curriculum}</div>
                        <ol className="space-y-2 text-sm text-cream/80 list-decimal ps-5">
                          {c.curriculum.map((m, i) => (
                            <li key={i}>
                              <span className="font-medium text-cream">{ar ? m.title.ar : m.title.en}</span>
                              <span className="block text-xs text-cream/60">{ar ? m.topics.ar : m.topics.en}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-gold mb-2">{t.methods}</div>
                        <div className="flex flex-wrap gap-1.5">
                          {c.learning_methods.map((m) => (
                            <span key={m} className="text-[11px] rounded-full px-2.5 py-1 border border-gold/30 text-cream/80 bg-gold/5">
                              {ar ? LEARNING_METHOD_LABELS[m].ar : LEARNING_METHOD_LABELS[m].en}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-gold mb-1">{t.deliverables}</div>
                        <p className="text-sm text-cream/80">{ar ? c.deliverables.ar : c.deliverables.en}</p>
                      </div>
                      <Link to={c.route as "/erp"} className="inline-block text-xs text-gold hover:underline">{ar ? "معاينة المسار ↗" : "Preview path ↗"}</Link>
                    </div>
                  )}
                </div>
              );
            })}
            {items.length === 0 && <div className="text-sm text-cream/60 text-center py-6">{t.none}</div>}
          </div>

          <div className="mt-4">
            <button
              onClick={() => setShowAdd((v) => !v)}
              disabled={availableToAdd.length === 0}
              className="inline-flex items-center gap-2 rounded-lg border border-gold/40 px-4 py-2 text-sm text-gold hover:bg-gold/10 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" /> {t.add}
            </button>
            {showAdd && (
              <div className="mt-3 rounded-xl border border-border/40 bg-card/40 p-4">
                <div className="text-xs text-cream/60 mb-3">{t.addTitle}</div>
                <div className="grid sm:grid-cols-2 gap-2">
                  {availableToAdd.map((c) => (
                    <button
                      key={c.key}
                      onClick={() => addItem(c)}
                      className="text-start rounded-lg border border-border/40 bg-navy-deep/40 p-3 hover:border-gold/50 transition"
                    >
                      <div className="text-sm font-medium text-cream">{ar ? c.title.ar : c.title.en}</div>
                      <div className="text-[11px] text-cream/60 mt-0.5">{ar ? c.tagline.ar : c.tagline.en}</div>
                      <div className="text-[10px] text-cream/50 mt-1.5 flex items-center gap-2">
                        <span>{c.type === "academy" ? (ar ? "أكاديمية" : "Academy") : (ar ? "محاكي" : "Simulator")}</span>
                        <span>·</span>
                        <span>{t[`level_${c.level}` as const]}</span>
                        <span>·</span>
                        <span>{c.estimated_hours} {t.hours}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-8 flex justify-end">
            <button
              onClick={submit}
              disabled={submitting || items.length === 0}
              className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-navy-deep hover:bg-gold/90 disabled:opacity-60"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSignature className="h-4 w-4" />}
              {submitting ? t.processing : t.accept}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
