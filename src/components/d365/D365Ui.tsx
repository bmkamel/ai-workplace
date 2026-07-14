import { Link } from "@tanstack/react-router";
import { Search, Bell, Settings, User, Grid3x3, ChevronDown, Plus, Save, RefreshCw, Trash2 } from "lucide-react";
import { type ReactNode } from "react";

/** Microsoft Dynamics 365 Fluent UI: blue #0078D4 top bar, command bar, left nav. */

export function D365TopBar({ ar, area }: { ar: boolean; area: string }) {
  return (
    <div className="h-12 flex items-center px-3 text-white" style={{ background: "#0078D4", fontFamily: '"Segoe UI", Arial' }}>
      <button className="p-2 hover:bg-white/10 rounded"><Grid3x3 className="h-4 w-4" /></button>
      <Link to="/erp-dynamics" className="ms-2 font-semibold text-[15px]">Dynamics 365</Link>
      <span className="ms-3 text-[13px] opacity-90">| {area}</span>
      <div className="flex-1" />
      <div className="relative hidden md:block me-2">
        <Search className="h-3.5 w-3.5 absolute top-2 start-2 text-white/80" />
        <input placeholder={ar ? "بحث" : "Search"} className="h-7 ps-7 pe-2 w-52 bg-white/15 text-white placeholder:text-white/70 rounded text-[12px] focus:outline-none focus:bg-white/25" />
      </div>
      <button className="p-2 hover:bg-white/10 rounded"><Settings className="h-4 w-4" /></button>
      <button className="p-2 hover:bg-white/10 rounded"><Bell className="h-4 w-4" /></button>
      <button className="p-2 hover:bg-white/10 rounded"><User className="h-4 w-4" /></button>
    </div>
  );
}

export function D365CommandBar({ children }: { children?: ReactNode }) {
  return (
    <div className="h-10 flex items-center gap-1 px-3 bg-[#faf9f8] border-b border-[#edebe9]">
      <D365CmdBtn icon={Plus}>New</D365CmdBtn>
      <D365CmdBtn icon={Save}>Save</D365CmdBtn>
      <D365CmdBtn icon={RefreshCw}>Refresh</D365CmdBtn>
      <D365CmdBtn icon={Trash2}>Delete</D365CmdBtn>
      <div className="flex-1" />
      {children}
    </div>
  );
}

function D365CmdBtn({ icon: Icon, children }: { icon: React.ComponentType<{ className?: string }>; children: ReactNode }) {
  return (
    <button className="inline-flex items-center gap-1.5 h-8 px-3 text-[13px] text-[#323130] hover:bg-[#f3f2f1] rounded" style={{ fontFamily: '"Segoe UI"' }}>
      <Icon className="h-3.5 w-3.5" /> {children}
    </button>
  );
}

export function D365Page({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="bg-white min-h-screen" style={{ fontFamily: '"Segoe UI", Arial' }}>
      <div className="px-6 py-3 border-b border-[#edebe9]">
        <h1 className="text-[20px] font-semibold text-[#323130]">{title}</h1>
        {subtitle && <div className="text-[12px] text-[#605e5c] mt-0.5">{subtitle}</div>}
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

export function D365Tile({ to, title, kpi, sub }: { to: string; title: string; kpi: string; sub?: string }) {
  return (
    <Link to={to} className="block bg-white border border-[#edebe9] rounded p-4 hover:border-[#0078D4] hover:shadow-md transition">
      <div className="text-[12px] text-[#605e5c] font-semibold uppercase tracking-wide">{title}</div>
      <div className="text-[28px] font-semibold text-[#0078D4] mt-2">{kpi}</div>
      {sub && <div className="text-[12px] text-[#605e5c] mt-1">{sub}</div>}
    </Link>
  );
}
