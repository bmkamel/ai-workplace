import { Link } from "@tanstack/react-router";
import { Search, Bell, Settings, User, Menu, ChevronRight } from "lucide-react";
import { type ReactNode } from "react";

/** Oracle Redwood look: white bg, red #C74634 accent, left navigator. */

export function OracleTopBar({ title, ar }: { title: string; ar: boolean }) {
  return (
    <div className="flex items-center h-12 px-4 bg-white border-b border-[#e4e4e4]">
      <button className="p-2 hover:bg-[#f4f4f4] rounded" aria-label="menu"><Menu className="h-4 w-4 text-[#3a3a3a]" /></button>
      <Link to="/erp-oracle" className="ms-2 font-semibold text-[15px] text-[#312d2a]" style={{ fontFamily: '"Oracle Sans", "Helvetica Neue", Arial' }}>
        <span className="text-[#C74634]">Oracle</span> Cloud
      </Link>
      <span className="ms-3 text-[#666] text-[13px]">{title}</span>
      <div className="flex-1" />
      <div className="relative hidden md:block me-2">
        <Search className="h-3.5 w-3.5 absolute top-2.5 start-2 text-[#666]" />
        <input placeholder={ar ? "بحث" : "Search"} className="h-8 ps-7 pe-3 w-56 bg-[#f4f4f4] border border-[#e4e4e4] rounded text-[13px] focus:outline-none focus:border-[#C74634]" />
      </div>
      <button className="p-2 hover:bg-[#f4f4f4] rounded relative">
        <Bell className="h-4 w-4 text-[#3a3a3a]" />
        <span className="absolute top-1 end-1 h-1.5 w-1.5 bg-[#C74634] rounded-full" />
      </button>
      <button className="p-2 hover:bg-[#f4f4f4] rounded"><Settings className="h-4 w-4 text-[#3a3a3a]" /></button>
      <button className="p-2 hover:bg-[#f4f4f4] rounded"><User className="h-4 w-4 text-[#3a3a3a]" /></button>
    </div>
  );
}

export function OracleInfolet({ to, title, kpi, sub, accent = "#C74634" }: { to: string; title: string; kpi: string; sub?: string; accent?: string }) {
  return (
    <Link to={to} className="block bg-white border border-[#e4e4e4] rounded-lg p-4 hover:shadow-md transition" style={{ minHeight: 128 }}>
      <div className="text-[11px] font-medium text-[#666] uppercase tracking-wide">{title}</div>
      <div className="text-[32px] leading-none font-light mt-2 text-[#312d2a]">{kpi}</div>
      {sub && <div className="text-[12px] text-[#666] mt-1">{sub}</div>}
      <div className="mt-3 h-0.5 w-8" style={{ background: accent }} />
    </Link>
  );
}

export function OracleWorkbench({ title, children, actions }: { title: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <div className="bg-white">
      <header className="border-b border-[#e4e4e4] px-6 py-4 flex items-center justify-between flex-wrap gap-2">
        <div>
          <div className="text-[11px] text-[#666] flex items-center gap-1"><span>Home</span><ChevronRight className="h-3 w-3" /><span>Financials</span></div>
          <h1 className="text-[20px] text-[#312d2a] font-normal mt-1">{title}</h1>
        </div>
        {actions}
      </header>
      <div className="p-6">{children}</div>
    </div>
  );
}

export const oracleInput = "w-full h-9 px-3 border border-[#c4c4c4] rounded text-[13px] text-[#312d2a] focus:outline-none focus:border-[#C74634] focus:ring-1 focus:ring-[#C74634]/30 bg-white";
export const oracleLabel = "block text-[12px] font-medium text-[#312d2a] mb-1";

export function OracleBtn({ variant = "default", children, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "default" }) {
  const cls = variant === "primary"
    ? "bg-[#C74634] hover:bg-[#a83a2b] text-white border-[#C74634]"
    : "bg-white hover:bg-[#f4f4f4] text-[#312d2a] border-[#c4c4c4]";
  return <button {...rest} className={`inline-flex items-center gap-1.5 h-9 px-4 text-[13px] rounded border font-medium transition disabled:opacity-50 ${cls} ${rest.className ?? ""}`} />;
}

export function OracleBadge() {
  return <span className="text-[10px] px-2 py-0.5 rounded bg-[#f4f4f4] border border-[#e4e4e4] text-[#666]">Simulated Environment — BMK Training</span>;
}
