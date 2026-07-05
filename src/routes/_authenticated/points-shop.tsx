import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, useCallback } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ShoppingBag, Coins, GraduationCap, Sparkles, Sun, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/i18n/LanguageProvider";
import { listShopItems, getPointsBalance, purchaseShopItem } from "@/lib/points-shop.functions";

export const Route = createFileRoute("/_authenticated/points-shop")({
  head: () => ({ meta: [{ title: "متجر النقاط — BMK" }] }),
  component: PointsShopPage,
});

type Item = { id: string; name_ar: string; name_en: string; description_ar: string | null; description_en: string | null; cost_points: number; item_type: string };

const ICONS: Record<string, React.ReactNode> = {
  paid_leave_day: <Sun className="h-5 w-5" />,
  extra_course: <GraduationCap className="h-5 w-5" />,
  platform_feature: <Sparkles className="h-5 w-5" />,
};

function PointsShopPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const list = useServerFn(listShopItems);
  const balanceFn = useServerFn(getPointsBalance);
  const buy = useServerFn(purchaseShopItem);
  const [items, setItems] = useState<Item[]>([]);
  const [balance, setBalance] = useState<number>(0);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [it, b] = await Promise.all([list({}), balanceFn({})]);
    setItems(it as Item[]);
    setBalance((b as { balance: number }).balance);
  }, [list, balanceFn]);
  useEffect(() => { void load(); }, [load]);

  async function purchase(id: string, cost: number) {
    if (balance < cost) { toast.error(ar ? "نقاطك غير كافية" : "Insufficient points"); return; }
    setBusy(id);
    try {
      const r = await buy({ data: { itemId: id } });
      toast.success(ar ? "تم الشراء بنجاح" : "Purchase successful");
      setBalance((r as { newBalance: number }).newBalance);
    } catch (e) { toast.error((e as Error).message); }
    finally { setBusy(null); }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <ShoppingBag className="h-7 w-7 text-gold" />
          <div>
            <h1 className="font-display text-2xl text-cream">{ar ? "متجر النقاط" : "Points Shop"}</h1>
            <p className="text-cream/60 text-sm">{ar ? "استبدل نقاط خبرتك بمزايا حقيقية داخل المنصة." : "Redeem your XP for real platform perks."}</p>
          </div>
        </div>
        <div className="rounded-lg border border-gold/40 bg-gold/10 px-4 py-2 inline-flex items-center gap-2">
          <Coins className="h-4 w-4 text-gold" />
          <span className="text-gold font-bold text-lg">{balance}</span>
          <span className="text-cream/60 text-xs">{ar ? "نقطة" : "pts"}</span>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((it) => {
          const affordable = balance >= it.cost_points;
          return (
            <div key={it.id} className="rounded-xl border border-border/40 bg-card/40 p-4 flex flex-col">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-gold/15 text-gold mb-3">
                {ICONS[it.item_type] ?? <Sparkles className="h-5 w-5" />}
              </div>
              <h3 className="font-display text-cream mb-1">{ar ? it.name_ar : it.name_en}</h3>
              <p className="text-cream/60 text-xs leading-relaxed mb-4 flex-1">{ar ? it.description_ar : it.description_en}</p>
              <div className="flex items-center justify-between border-t border-border/30 pt-3">
                <span className="text-gold font-bold inline-flex items-center gap-1"><Coins className="h-3.5 w-3.5" />{it.cost_points}</span>
                <button
                  onClick={() => purchase(it.id, it.cost_points)}
                  disabled={!affordable || busy === it.id}
                  className="rounded-md bg-gold px-3 py-1.5 text-xs font-semibold text-navy-deep hover:bg-gold-soft disabled:opacity-40"
                >
                  {busy === it.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : affordable ? (ar ? "شراء" : "Buy") : (ar ? "نقاط غير كافية" : "Not enough")}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
