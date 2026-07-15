import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, Factory, Building2, HardHat, ShoppingBag, UtensilsCrossed, GraduationCap, Store, Loader2 } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import {
  seedManufacturingCompany, seedRealEstateCompany, seedContractingCompany,
  seedTradingCompany, seedRestaurantCompany, seedSchoolCompany, seedRetailCompany,
  seedAllSectors,
} from "@/lib/seed-engine.functions";

export const Route = createFileRoute("/_authenticated/admin/seed-sectors")({
  head: () => ({ meta: [{ title: "Seed Sector Data — BMK Admin" }] }),
  component: SeedSectorsPage,
});

const SECTORS = [
  { key: "manufacturing", fn: seedManufacturingCompany, icon: Factory, ar: "التصنيع", en: "Manufacturing", color: "text-blue-600" },
  { key: "real_estate",   fn: seedRealEstateCompany,   icon: Building2, ar: "العقارات", en: "Real Estate", color: "text-purple-600" },
  { key: "contracting",   fn: seedContractingCompany,  icon: HardHat, ar: "المقاولات", en: "Contracting", color: "text-orange-600" },
  { key: "trading",       fn: seedTradingCompany,      icon: ShoppingBag, ar: "التجارة العامة", en: "Trading", color: "text-emerald-600" },
  { key: "restaurant",    fn: seedRestaurantCompany,   icon: UtensilsCrossed, ar: "المطاعم", en: "Restaurants", color: "text-red-600" },
  { key: "school",        fn: seedSchoolCompany,       icon: GraduationCap, ar: "المدارس", en: "Schools", color: "text-indigo-600" },
  { key: "retail",        fn: seedRetailCompany,       icon: Store, ar: "التجزئة", en: "Retail", color: "text-pink-600" },
] as const;

function SeedSectorsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [busy, setBusy] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, unknown>>({});
  const seedAll = useServerFn(seedAllSectors);

  async function run(key: string, fn: (arg: unknown) => Promise<unknown>) {
    setBusy(key);
    try {
      const r = await fn({});
      setResults((p) => ({ ...p, [key]: r }));
      toast.success(ar ? `تم تجهيز بيانات ${key}` : `Seeded ${key}`);
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(null); }
  }

  async function runAll() {
    setBusy("__all");
    try {
      const r = await seedAll({});
      setResults(r as Record<string, unknown>);
      toast.success(ar ? "تم تجهيز جميع القطاعات" : "All 7 sectors seeded");
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(null); }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-end justify-between gap-4 mb-6 flex-wrap">
          <div>
            <h1 className="text-3xl font-bold text-foreground">{ar ? "محرك البيانات التجريبية" : "Sector Seed Engine"}</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {ar
                ? "بيانات MENA واقعية لكل قطاع: 15 مورد + 15 عميل + 18 صنف + 15 أصل ثابت + 4 حسابات بنكية + 20 فاتورة."
                : "MENA-realistic data per sector: 15 vendors, 15 customers, 18 inventory, 15 fixed assets, 4 bank accounts, 20 invoices."}
            </p>
          </div>
          <Button onClick={runAll} disabled={busy !== null} size="lg" className="gap-2">
            {busy === "__all" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {ar ? "تجهيز جميع القطاعات" : "Seed All 7 Sectors"}
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SECTORS.map((s) => {
            const r = results[s.key] as { vendors?: number; customers?: number; inventory?: number; fixed_assets?: number; treasury_accounts?: number; ap_invoices?: number; ar_invoices?: number } | undefined;
            const Icon = s.icon;
            const isBusy = busy === s.key;
            return (
              <Card key={s.key} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Icon className={`h-5 w-5 ${s.color}`} />
                    <span>{ar ? s.ar : s.en}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {r && (
                    <div className="text-xs text-muted-foreground grid grid-cols-2 gap-1">
                      <span>{ar ? "موردون" : "Vendors"}: <b className="text-foreground">{r.vendors ?? 0}</b></span>
                      <span>{ar ? "عملاء" : "Customers"}: <b className="text-foreground">{r.customers ?? 0}</b></span>
                      <span>{ar ? "أصناف" : "Inventory"}: <b className="text-foreground">{r.inventory ?? 0}</b></span>
                      <span>{ar ? "أصول" : "Assets"}: <b className="text-foreground">{r.fixed_assets ?? 0}</b></span>
                      <span>{ar ? "بنوك" : "Banks"}: <b className="text-foreground">{r.treasury_accounts ?? 0}</b></span>
                      <span>{ar ? "فواتير" : "Invoices"}: <b className="text-foreground">{(r.ap_invoices ?? 0) + (r.ar_invoices ?? 0)}</b></span>
                    </div>
                  )}
                  <Button
                    onClick={() => run(s.key, s.fn as (arg: unknown) => Promise<unknown>)}
                    disabled={busy !== null}
                    variant={r ? "outline" : "default"}
                    size="sm"
                    className="w-full gap-2"
                  >
                    {isBusy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                    {r ? (ar ? "تجهيز مجدداً" : "Re-seed") : (ar ? "تجهيز البيانات" : "Seed Data")}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <p className="text-xs text-muted-foreground mt-6 text-center">
          {ar
            ? "التشغيل idempotent — التكرار آمن ولن يُنشئ سجلات مكررة."
            : "Operations are idempotent — re-running is safe and skips existing records."}
        </p>
      </div>
    </div>
  );
}
