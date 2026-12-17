import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import {
  MARKETPLACE_KINDS,
  LISTING_LIMITS,
  validateListing,
  listingKindLabel,
} from "@/lib/thin-routes-batch2";

export const Route = createFileRoute("/_authenticated/marketplace/new")({
  head: () => ({ meta: [{ title: "Publish — BMK Marketplace" }] }),
  component: NewListingPage,
});

type MyListing = {
  id: string;
  title: string;
  kind: string;
  price_credits: number;
  is_published: boolean;
  created_at: string;
};

const inputCls =
  "w-full p-2 bg-navy/40 border border-cream/15 rounded text-cream";

function NewListingPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const nav = useNavigate();
  const [form, setForm] = useState({
    title: "",
    description: "",
    kind: "curriculum",
    price_credits: 0,
    rights: false,
  });
  const [saving, setSaving] = useState<"draft" | "publish" | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [mine, setMine] = useState<MyListing[]>([]);

  const errors = useMemo(
    () =>
      validateListing({
        title: form.title,
        description: form.description,
        kind: form.kind,
        priceCredits: form.price_credits,
        rightsConfirmed: form.rights,
      }),
    [form],
  );
  const errorFor = (field: string) =>
    showErrors ? errors.find((e) => e.field === field) : undefined;

  const loadMine = useCallback(async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { data, error } = await supabase
      .from("marketplace_listings")
      .select("id,title,kind,price_credits,is_published,created_at")
      .eq("owner_id", u.user.id)
      .order("created_at", { ascending: false })
      .limit(20);
    if (!error) setMine((data ?? []) as MyListing[]);
  }, []);

  useEffect(() => {
    void loadMine();
  }, [loadMine]);

  async function save(publish: boolean) {
    setShowErrors(true);
    if (errors.length > 0) {
      toast.error(
        ar
          ? "يُرجى تصحيح الحقول المبيّنة قبل الحفظ."
          : "Please correct the highlighted fields before saving.",
      );
      return;
    }
    setSaving(publish ? "publish" : "draft");
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) {
      setSaving(null);
      toast.error(ar ? "يُرجى تسجيل الدخول أولاً." : "Please sign in first.");
      return;
    }
    const { error } = await supabase.from("marketplace_listings").insert({
      owner_id: u.user.id,
      title: form.title.trim(),
      description: form.description.trim(),
      kind: form.kind,
      price_credits: form.price_credits,
      is_published: publish,
    });
    setSaving(null);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(
      publish
        ? ar ? "تم نشر العنصر في المتجر." : "Listing published to the marketplace."
        : ar ? "حُفظت المسودة. يمكنك نشرها لاحقاً من قائمة عناصرك أدناه." : "Draft saved. You can publish it later from your listings below.",
    );
    if (publish) void nav({ to: "/marketplace" });
    else {
      setForm({ title: "", description: "", kind: "curriculum", price_credits: 0, rights: false });
      setShowErrors(false);
      void loadMine();
    }
  }

  async function publishDraft(id: string) {
    const { error } = await supabase
      .from("marketplace_listings")
      .update({ is_published: true })
      .eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success(ar ? "تم نشر المسودة." : "Draft published.");
      void loadMine();
    }
  }

  const fieldError = (field: string) => {
    const e = errorFor(field);
    return e ? (
      <p className="text-xs text-red-300 mt-1">{ar ? e.message.ar : e.message.en}</p>
    ) : null;
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-4">
      <h1 className="font-display text-2xl text-cream">
        {ar ? "نشر عنصر جديد في المتجر" : "Publish a new marketplace listing"}
      </h1>
      <p className="text-cream/70 text-sm">
        {ar
          ? "املأ البيانات، راجع المعاينة، ثم احفظ مسودة أو انشر مباشرة. يساعدك مساعدك الذكي في صياغة وصف واضح لما سيحصل عليه المتعلم."
          : "Complete the details, review the preview, then save a draft or publish. Your smart assistant can help you describe clearly what the learner receives."}
      </p>

      <div>
        <label className="text-sm text-cream/80">{ar ? "العنوان" : "Title"}</label>
        <input
          className={inputCls}
          maxLength={LISTING_LIMITS.titleMax}
          placeholder={ar ? "عنوان واضح ومحدد للعنصر" : "A clear, specific title"}
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <p className="text-[11px] text-cream/40 mt-1">
          {form.title.trim().length} / {LISTING_LIMITS.titleMax}
        </p>
        {fieldError("title")}
      </div>

      <div>
        <label className="text-sm text-cream/80">{ar ? "الوصف" : "Description"}</label>
        <textarea
          className={`${inputCls} min-h-24`}
          maxLength={LISTING_LIMITS.descriptionMax}
          placeholder={
            ar
              ? "اشرح المحتوى، ولمن يصلح، وما سيتقنه المتعلم بعد إكماله."
              : "Explain the content, who it suits, and what the learner will master."
          }
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
        <p className="text-[11px] text-cream/40 mt-1">
          {form.description.trim().length} / {LISTING_LIMITS.descriptionMax}
          {ar ? ` (الحد الأدنى ${LISTING_LIMITS.descriptionMin} حرفاً)` : ` (minimum ${LISTING_LIMITS.descriptionMin})`}
        </p>
        {fieldError("description")}
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="text-sm text-cream/80">{ar ? "نوع العنصر" : "Listing kind"}</label>
          <select
            className={inputCls}
            value={form.kind}
            onChange={(e) => setForm({ ...form, kind: e.target.value })}
          >
            {MARKETPLACE_KINDS.map((k) => (
              <option key={k.value} value={k.value}>
                {ar ? k.label.ar : k.label.en}
              </option>
            ))}
          </select>
          {fieldError("kind")}
        </div>
        <div>
          <label className="text-sm text-cream/80">
            {ar ? "السعر بالنقاط (0 للمجاني)" : "Price in credits (0 for free)"}
          </label>
          <input
            type="number"
            min={LISTING_LIMITS.priceMin}
            max={LISTING_LIMITS.priceMax}
            step={1}
            className={inputCls}
            value={form.price_credits}
            onChange={(e) =>
              setForm({ ...form, price_credits: Number(e.target.value) })
            }
          />
          {fieldError("price")}
        </div>
      </div>

      <label className="flex items-start gap-2 text-sm text-cream/80">
        <input
          type="checkbox"
          className="mt-1"
          checked={form.rights}
          onChange={(e) => setForm({ ...form, rights: e.target.checked })}
        />
        <span>
          {ar
            ? "أقرّ بأن هذا المحتوى من إعدادي أو أن لديّ حق نشره، وأنه لا ينتهك حقوق أي طرف آخر."
            : "I confirm this content is my own work or I hold the right to publish it, and it infringes no third-party rights."}
        </span>
      </label>
      {fieldError("rights")}

      <div className="rounded-xl border border-gold/30 bg-card/40 p-5">
        <p className="text-[11px] font-mono text-cream/40 mb-2">
          {ar ? "معاينة كما ستظهر في المتجر" : "Preview as it will appear"}
        </p>
        <h3 className="font-display text-cream text-lg">
          {form.title.trim() || (ar ? "عنوان العنصر" : "Listing title")}
        </h3>
        <p className="text-gold text-xs mt-1">
          {listingKindLabel(form.kind, ar)} ·{" "}
          {form.price_credits === 0
            ? ar ? "مجاني" : "Free"
            : ar ? `${form.price_credits} نقطة` : `${form.price_credits} credits`}
        </p>
        <p className="text-cream/70 text-sm mt-2 whitespace-pre-wrap">
          {form.description.trim() ||
            (ar ? "سيظهر وصف العنصر هنا." : "The listing description will appear here.")}
        </p>
      </div>

      <div className="flex gap-3">
        <button
          disabled={saving !== null}
          onClick={() => void save(false)}
          className="px-4 py-2 border border-gold/50 text-gold rounded font-semibold disabled:opacity-50"
        >
          {saving === "draft" ? "…" : ar ? "حفظ مسودة" : "Save draft"}
        </button>
        <button
          disabled={saving !== null}
          onClick={() => void save(true)}
          className="px-4 py-2 bg-gold text-navy rounded font-semibold disabled:opacity-50"
        >
          {saving === "publish" ? "…" : ar ? "نشر الآن" : "Publish now"}
        </button>
        <Link to="/marketplace" className="px-2 py-2 text-sm text-cream/60 hover:text-gold">
          {ar ? "العودة إلى المتجر" : "Back to marketplace"}
        </Link>
      </div>

      {mine.length > 0 && (
        <div className="pt-4">
          <h2 className="font-display text-lg text-cream mb-3">
            {ar ? "عناصرك" : "Your listings"}
          </h2>
          <div className="space-y-2">
            {mine.map((l) => (
              <div
                key={l.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-cream/15 bg-card/40 px-4 py-3 text-sm"
              >
                <div>
                  <p className="text-cream">{l.title}</p>
                  <p className="text-cream/50 text-xs">
                    {listingKindLabel(l.kind, ar)} · {l.price_credits}{" "}
                    {ar ? "نقطة" : "credits"} ·{" "}
                    {l.is_published
                      ? ar ? "منشور" : "Published"
                      : ar ? "مسودة غير منشورة" : "Unpublished draft"}
                  </p>
                </div>
                {!l.is_published && (
                  <button
                    onClick={() => void publishDraft(l.id)}
                    className="px-3 py-1.5 bg-gold text-navy rounded text-xs font-semibold shrink-0"
                  >
                    {ar ? "نشر المسودة" : "Publish draft"}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
