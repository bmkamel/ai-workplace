import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ChevronRight, ChevronDown, Book, Search } from "lucide-react";

export const Route = createFileRoute("/_authenticated/gfs-coa-browser")({
  head: () => ({ meta: [{ title: "دليل حسابات GFS 2014 — BMK" }] }),
  component: GfsCoaBrowserPage,
  errorComponent: ({ error }) => <div className="p-6 text-destructive">{(error as Error).message}</div>,
  notFoundComponent: () => <div className="p-6">Not found</div>,
});

type Acc = {
  code: string;
  name_ar: string;
  name_en: string;
  classification: "revenue" | "expense" | "asset" | "liability" | "net_assets";
  cofog_code: string | null;
  economic_code: string | null;
  parent_code: string | null;
};

const COPY = {
  ar: {
    title: "دليل حسابات GFS 2014",
    desc: "التصنيف الدولي لإحصاءات مالية الحكومة، مع أكواد COFOG والاقتصادي، متوافق مع IPSAS.",
    search: "بحث بالكود أو الاسم...",
    empty: "لا نتائج",
    labels: { revenue: "إيرادات", expense: "مصروفات", asset: "أصول", liability: "التزامات", net_assets: "صافي أصول" },
    cofog: "COFOG",
    econ: "اقتصادي",
  },
  en: {
    title: "GFS 2014 Chart of Accounts",
    desc: "International classification of Government Finance Statistics with COFOG and economic codes, IPSAS-aligned.",
    search: "Search by code or name...",
    empty: "No results",
    labels: { revenue: "Revenue", expense: "Expense", asset: "Asset", liability: "Liability", net_assets: "Net Assets" },
    cofog: "COFOG",
    econ: "Econ",
  },
} as const;

const CLASS_COLOR: Record<Acc["classification"], string> = {
  revenue: "bg-emerald-500/15 text-emerald-500",
  expense: "bg-rose-500/15 text-rose-500",
  asset: "bg-sky-500/15 text-sky-500",
  liability: "bg-amber-500/15 text-amber-500",
  net_assets: "bg-violet-500/15 text-violet-500",
};

function GfsCoaBrowserPage() {
  const { lang, dir } = useLang();
  const c = COPY[lang];
  const [rows, setRows] = useState<Acc[]>([]);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Record<string, boolean>>({});

  useEffect(() => {
    (async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data } = await (supabase as any).from("gfs_coa_accounts").select("*").order("code");
      setRows((data ?? []) as Acc[]);
    })();
  }, []);

  const byParent = useMemo(() => {
    const m = new Map<string | null, Acc[]>();
    rows.forEach((r) => {
      const k = r.parent_code;
      if (!m.has(k)) m.set(k, []);
      m.get(k)!.push(r);
    });
    return m;
  }, [rows]);

  const filteredCodes = useMemo(() => {
    if (!q.trim()) return null;
    const s = q.trim().toLowerCase();
    const set = new Set<string>();
    rows.forEach((r) => {
      if (r.code.toLowerCase().includes(s) || r.name_ar.toLowerCase().includes(s) || r.name_en.toLowerCase().includes(s)) {
        set.add(r.code);
        // include ancestors so tree shows the match
        let p = r.parent_code;
        while (p) {
          set.add(p);
          const parent = rows.find((x) => x.code === p);
          p = parent?.parent_code ?? null;
        }
      }
    });
    return set;
  }, [q, rows]);

  function Node({ node, depth }: { node: Acc; depth: number }) {
    const children = (byParent.get(node.code) ?? []).filter((ch) => !filteredCodes || filteredCodes.has(ch.code));
    const isOpen = open[node.code] ?? (q.trim() !== "");
    return (
      <div>
        <div className="flex items-center gap-2 py-1.5" style={{ paddingInlineStart: depth * 20 }}>
          {children.length > 0 ? (
            <button onClick={() => setOpen({ ...open, [node.code]: !isOpen })} className="text-muted-foreground">
              {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </button>
          ) : <span className="w-4" />}
          <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${CLASS_COLOR[node.classification]}`}>{c.labels[node.classification]}</span>
          <span className="font-mono text-xs text-muted-foreground">{node.code}</span>
          <span className="font-medium">{lang === "ar" ? node.name_ar : node.name_en}</span>
          {node.cofog_code && <Badge variant="outline" className="text-[10px]">{c.cofog}: {node.cofog_code}</Badge>}
          {node.economic_code && <Badge variant="outline" className="text-[10px]">{c.econ}: {node.economic_code}</Badge>}
        </div>
        {isOpen && children.map((ch) => <Node key={ch.code} node={ch} depth={depth + 1} />)}
      </div>
    );
  }

  const roots = (byParent.get(null) ?? []).filter((r) => !filteredCodes || filteredCodes.has(r.code));

  return (
    <div className="container mx-auto p-6 space-y-6" dir={dir}>
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2"><Book className="h-7 w-7 text-gold" /> {c.title}</h1>
        <p className="text-muted-foreground mt-1">{c.desc}</p>
      </div>

      <Card className="p-3">
        <div className="relative">
          <Search className="absolute top-1/2 -translate-y-1/2 start-3 h-4 w-4 text-muted-foreground" />
          <Input className="ps-9" placeholder={c.search} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </Card>

      <Card className="p-4">
        {roots.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">{c.empty}</div>
        ) : (
          roots.map((r) => <Node key={r.code} node={r} depth={0} />)
        )}
      </Card>
    </div>
  );
}
