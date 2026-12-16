import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Award, Loader2, Sparkles, Link as LinkIcon } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { mintCertificateNFT } from "@/lib/integrations.functions";
import { useLang } from "@/i18n/LanguageProvider";

export const Route = createFileRoute("/_authenticated/nft-certificates")({
  head: () => ({ meta: [{ title: "سجل الشهادات الرقمية — BMK" }] }),
  component: NftCerts,
});

type Cert = { id: string; title_ar: string; title_en: string; issued_at: string | null; recipient_name: string };
type NftRow = {
  id: string;
  certificate_id: string | null;
  chain: string;
  status: string;
  metadata_uri: string | null;
  tx_hash: string | null;
  created_at: string;
};

function NftCerts() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const callMint = useServerFn(mintCertificateNFT);
  const [certs, setCerts] = useState<Cert[]>([]);
  const [nfts, setNfts] = useState<NftRow[]>([]);
  const [selected, setSelected] = useState<string>("");
  const [loading, setLoading] = useState(false);

  async function load() {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const [c, n] = await Promise.all([
      supabase.from("certificates").select("id,title_ar,title_en,issued_at,recipient_name").eq("user_id", u.user.id).order("issued_at", { ascending: false }),
      supabase.from("nft_certificates").select("id,certificate_id,chain,status,metadata_uri,tx_hash,created_at").eq("user_id", u.user.id).order("created_at", { ascending: false }),
    ]);
    setCerts((c.data ?? []) as unknown as Cert[]);
    setNfts((n.data ?? []) as NftRow[]);
  }
  useEffect(() => { load(); }, []);

  async function mint() {
    if (!selected) return toast.error(ar ? "اختر شهادة" : "Select a certificate");
    const c = certs.find((x) => x.id === selected);
    if (!c) return;
    setLoading(true);
    try {
      const res = (await callMint({
        data: {
          certificate_id: c.id,
        },
      })) as { status: string; metadata_uri: string | null; note: string };
      toast.success(res.note);
      load();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 lg:px-8 py-10">
      <header className="mb-6">
        <h1 className="font-display text-2xl text-cream flex items-center gap-2">
          <Award className="h-6 w-6 text-gold" /> {ar ? "سجل الشهادات الرقمية" : "Digital Certificate Records"}
        </h1>
        <p className="text-cream/60 text-sm mt-2">
          {ar
            ? "أنشئ سجلاً رقمياً لشهادتك: تُرفع البيانات الوصفية إلى IPFS حالياً. السكّ على شبكة Polygon (NFT) قيد الإعداد ولم يُفعَّل بعد، فلا يُدَّعى أي سكّ على السلسلة حتى يكتمل ويُتحقق منه."
            : "Create a digital record of your certificate: metadata is pinned to IPFS today. On-chain minting on Polygon (NFT) is being set up and is not active yet, so no on-chain mint is claimed until it is completed and verified."}
        </p>
      </header>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="rounded-xl border border-border/40 bg-card/40 p-5">
          <h2 className="font-display text-cream mb-3">{ar ? "إنشاء سجل شهادة رقمية" : "Create a digital certificate record"}</h2>
          {certs.length === 0 ? (
            <p className="text-cream/60 text-sm">{ar ? "لا توجد شهادات بعد." : "No certificates yet."}</p>
          ) : (
            <div className="grid gap-3">
              <select value={selected} onChange={(e) => setSelected(e.target.value)}
                className="w-full rounded-md border border-border/40 bg-background/40 px-3 py-2 text-cream">
                <option value="">{ar ? "اختر…" : "Choose…"}</option>
                {certs.map((c) => <option key={c.id} value={c.id}>{ar ? c.title_ar : c.title_en}</option>)}
              </select>
              <button onClick={mint} disabled={loading || !selected}
                className="inline-flex items-center gap-2 self-start rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft disabled:opacity-60">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                {ar ? "إنشاء السجل الرقمي" : "Create digital record"}
              </button>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-border/40 bg-card/40 p-5">
          <h2 className="font-display text-cream mb-3">{ar ? "سجلات شهاداتك الرقمية" : "Your digital certificate records"}</h2>
          {nfts.length === 0 ? (
            <p className="text-cream/60 text-sm">{ar ? "لا يوجد بعد." : "None yet."}</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {nfts.map((n) => (
                <li key={n.id} className="rounded-md border border-border/40 bg-background/40 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-cream">{n.chain}</span>
                    <span className="text-[10px] uppercase rounded-full px-2 py-0.5 border border-gold/40 text-gold">{n.status}</span>
                  </div>
                  {n.metadata_uri && (
                    <a href={n.metadata_uri.replace("ipfs://", "https://gateway.pinata.cloud/ipfs/")} target="_blank" rel="noopener noreferrer"
                      className="text-gold text-xs mt-2 inline-flex items-center gap-1"><LinkIcon className="h-3 w-3" /> {n.metadata_uri}</a>
                  )}
                  {n.tx_hash && <div className="text-xs text-cream/60 mt-1 font-mono">{n.tx_hash}</div>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
