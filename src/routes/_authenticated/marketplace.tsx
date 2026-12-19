import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { Store, Download, Star, Plus } from "lucide-react";
import { toast } from "sonner";
import { acquireMarketplaceListing } from "@/lib/marketplace.functions";

export const Route = createFileRoute("/_authenticated/marketplace")({
  head: () => ({ meta: [{ title: "BMK Marketplace" }] }),
  component: MarketplacePage,
});

type Listing = {
  id: string;
  title: string;
  description: string | null;
  kind: string;
  price_credits: number;
  rating: number | null;
  downloads: number | null;
  owner_id: string;
};

function MarketplacePage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    void (async () => {
      setLoading(true);
      let q = supabase.from("marketplace_listings").select("id,title,description,kind,price_credits,rating,downloads,owner_id").eq("is_published", true).order("downloads", { ascending: false });
      if (filter !== "all") q = q.eq("kind", filter);
      const { data } = await q;
      setItems((data ?? []) as Listing[]);
      setLoading(false);
    })();
  }, [filter]);

  async function buy(l: Listing) {
    try {
      await acquireMarketplaceListing({ data: { listingId: l.id } });
      toast.success(ar ? "تم الحصول على المحتوى" : "Acquired successfully");
    } catch {
      toast.error(l.price_credits > 0
        ? (ar ? "الشراء المدفوع غير مفعّل بعد" : "Paid purchases are not enabled yet")
        : (ar ? "لم يُكمل الشراء" : "Purchase failed"));
    }
  }

  const kinds = [
    { v: "all", l: ar ? "الكل" : "All" },
    { v: "curriculum", l: ar ? "مناهج" : "Curricula" },
    { v: "virtual_company", l: ar ? "شركات افتراضية" : "Companies" },
    { v: "template", l: ar ? "قوالب" : "Templates" },
    { v: "mentor_pack", l: ar ? "باقات مرشدين" : "Mentor packs" },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <span className="text-[10px] font-mono text-cream/40">MARKETPLACE</span>
          <h1 className="font-display text-2xl text-cream flex items-center gap-2">
            <Store className="h-6 w-6 text-gold" /> {ar ? "متجر BMK" : "BMK Marketplace"}
          </h1>
          <p className="text-cream/60 text-sm mt-1">
            {ar ? "اكتشف مناهج وشركات افتراضية من المجتمع." : "Discover community-built curricula and virtual companies."}
          </p>
        </div>
        <Link to="/marketplace/new" className="text-xs px-3 py-2 border border-gold/40 text-gold rounded-md hover:bg-gold/10 inline-flex items-center gap-1">
          <Plus className="h-3 w-3" /> {ar ? "أنشر محتوى" : "Publish"}
        </Link>
      </div>

      <div className="flex flex-wrap gap-2 mb-5">
        {kinds.map((k) => (
          <button
            key={k.v}
            onClick={() => setFilter(k.v)}
            className={`text-xs px-3 py-1.5 rounded-full border ${filter === k.v ? "bg-gold text-navy border-gold" : "border-cream/15 text-cream/70"}`}
          >
            {k.l}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-cream/60 text-sm">Loading…</div>
      ) : items.length === 0 ? (
        <div className="text-cream/50 text-sm border border-cream/10 rounded-lg p-8 text-center">
          {ar ? "لا توجد عناصر منشورة بعد. كن أول من ينشر!" : "No published items yet. Be the first to publish!"}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((l) => (
            <article key={l.id} className="border border-cream/10 rounded-lg p-4 bg-navy/30">
              <span className="text-[9px] font-mono text-cream/40 uppercase">{l.kind.replace("_", " ")}</span>
              <h3 className="text-cream font-semibold mt-1">{l.title}</h3>
              <p className="text-cream/60 text-xs mt-1 line-clamp-3">{l.description}</p>
              <div className="flex items-center justify-between mt-3 text-[11px] text-cream/50">
                <span className="flex items-center gap-1"><Star className="h-3 w-3 text-gold" /> {(l.rating ?? 0).toFixed(1)}</span>
                <span className="flex items-center gap-1"><Download className="h-3 w-3" /> {l.downloads ?? 0}</span>
                <span className="text-gold font-semibold">{l.price_credits} XP</span>
              </div>
              <button onClick={() => buy(l)} className="w-full mt-3 text-xs py-2 bg-gold text-navy rounded-md font-semibold hover:bg-gold/90">
                {ar ? "احصل عليه" : "Get it"}
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
