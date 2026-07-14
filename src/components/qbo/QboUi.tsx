import { Link } from "@tanstack/react-router";
import { Search, Bell, HelpCircle, Settings, Plus, Home, Landmark, ShoppingCart, Receipt, BarChart3, Percent } from "lucide-react";
import { type ReactNode } from "react";

/** QuickBooks Online: green #2CA01C sidebar, top search, +New circular button. */

const NAV = [
  { icon: Home, en: "Dashboard", ar: "لوحة" },
  { icon: Landmark, en: "Banking", ar: "البنك" },
  { icon: ShoppingCart, en: "Sales", ar: "المبيعات" },
  { icon: Receipt, en: "Expenses", ar: "المصروفات" },
  { icon: BarChart3, en: "Reports", ar: "التقارير" },
  { icon: Percent, en: "Taxes", ar: "الضرائب" },
] as const;

export function QboShell({ ar, children, activeKey }: { ar: boolean; children: ReactNode; activeKey?: string }) {
  return (
    <div className="min-h-screen flex bg-[#f4f5f8]" style={{ fontFamily: '"Avenir Next", "Helvetica Neue", Arial' }}>
      <aside className="w-56 bg-[#2CA01C] text-white flex flex-col">
        <div className="px-4 py-4 border-b border-white/10">
          <div className="font-bold text-[18px]">qb <span className="font-normal opacity-90">online</span></div>
          <div className="text-[10px] opacity-80 mt-0.5">Simulated — BMK Training</div>
        </div>
        <nav className="py-2 flex-1">
          {NAV.map((n) => {
            const active = activeKey === n.en;
            return (
              <Link key={n.en} to="/erp-qb" className={`flex items-center gap-3 px-4 py-2.5 text-[13px] hover:bg-white/10 ${active ? "bg-white/15 border-s-2 border-white" : ""}`}>
                <n.icon className="h-4 w-4" /> <span>{ar ? n.ar : n.en}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="flex-1">
        <header className="h-14 bg-white border-b border-[#e6e6e6] flex items-center px-4">
          <button className="h-9 w-9 rounded-full bg-[#2CA01C] hover:bg-[#218815] text-white grid place-items-center shadow" aria-label="new">
            <Plus className="h-5 w-5" />
          </button>
          <div className="ms-4 relative flex-1 max-w-md">
            <Search className="h-4 w-4 absolute top-2.5 start-2.5 text-[#8d8d8d]" />
            <input placeholder={ar ? "بحث" : "Search"} className="w-full h-9 ps-9 pe-3 bg-[#f4f5f8] border border-[#e6e6e6] rounded-md text-[13px] focus:outline-none focus:border-[#2CA01C]" />
          </div>
          <div className="ms-auto flex items-center gap-1">
            <button className="p-2 hover:bg-[#f4f5f8] rounded"><HelpCircle className="h-4 w-4 text-[#393a3d]" /></button>
            <button className="p-2 hover:bg-[#f4f5f8] rounded"><Bell className="h-4 w-4 text-[#393a3d]" /></button>
            <button className="p-2 hover:bg-[#f4f5f8] rounded"><Settings className="h-4 w-4 text-[#393a3d]" /></button>
          </div>
        </header>
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}

export function QboCard({ to, title, kpi, sub }: { to: string; title: string; kpi: string; sub?: string }) {
  return (
    <Link to={to} className="block bg-white rounded-lg border border-[#e6e6e6] p-4 hover:shadow-md transition">
      <div className="text-[12px] text-[#6b6c72] font-medium">{title}</div>
      <div className="text-[28px] font-light text-[#393a3d] mt-1">{kpi}</div>
      {sub && <div className="text-[12px] text-[#2CA01C] mt-1 font-medium">{sub}</div>}
    </Link>
  );
}

export function QboPill({ tone, children }: { tone: "paid" | "overdue" | "open"; children: ReactNode }) {
  const map: Record<string, string> = {
    paid: "bg-[#e6f5e5] text-[#218815] border-[#a8d9a3]",
    overdue: "bg-[#fde8e6] text-[#c72015] border-[#f4b8b2]",
    open: "bg-[#fff6e0] text-[#8a6d00] border-[#f0dc9a]",
  };
  return <span className={`inline-block text-[11px] px-2 py-0.5 rounded border font-medium ${map[tone]}`}>{children}</span>;
}
