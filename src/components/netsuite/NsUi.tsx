import { Link } from "@tanstack/react-router";
import { Search, User, HelpCircle } from "lucide-react";
import { type ReactNode } from "react";

/** NetSuite: blue #123B6E top bar, portlet dashboard, classic tabs. */

export function NsTopBar({ ar }: { ar: boolean }) {
  return (
    <>
      <div className="h-10 flex items-center px-4 text-white text-[13px]" style={{ background: "#123B6E", fontFamily: '"Verdana", Arial' }}>
        <Link to="/erp-netsuite" className="font-bold">NetSuite</Link>
        <span className="ms-2 opacity-70 text-[11px]">Oracle</span>
        <div className="flex-1" />
        <div className="relative me-2">
          <Search className="h-3.5 w-3.5 absolute top-2 start-2 text-white/70" />
          <input placeholder={ar ? "بحث عام" : "Global Search"} className="h-7 ps-7 pe-2 w-64 bg-white/10 text-white placeholder:text-white/60 rounded text-[12px] focus:outline-none focus:bg-white/20" />
        </div>
        <HelpCircle className="h-4 w-4 me-3 opacity-80" />
        <User className="h-4 w-4 opacity-80" />
      </div>
      <div className="h-9 flex items-center px-4 gap-4 text-[12px] text-white" style={{ background: "#1E5AA8", fontFamily: '"Verdana", Arial' }}>
        {["Activities", "Transactions", "Lists", "Reports", "Setup"].map((m) => (
          <span key={m} className="cursor-pointer hover:underline">{m} ▾</span>
        ))}
      </div>
    </>
  );
}

export function NsPortlet({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="bg-white border border-[#c8c8c8] rounded-sm" style={{ fontFamily: '"Verdana", Arial' }}>
      <div className="px-3 py-1.5 text-white text-[12px] font-bold" style={{ background: "linear-gradient(180deg,#4a7cc4,#2f5fa8)" }}>
        {title}
      </div>
      <div className="p-3 text-[12px] text-[#333]">{children}</div>
    </div>
  );
}

export function NsRecordHeader({ title, subtitle, tabs, active }: { title: string; subtitle?: string; tabs: string[]; active?: string }) {
  return (
    <div className="bg-white border-b border-[#c8c8c8]" style={{ fontFamily: '"Verdana", Arial' }}>
      <div className="px-4 py-3">
        <h1 className="text-[18px] font-bold text-[#123B6E]">{title}</h1>
        {subtitle && <div className="text-[12px] text-[#666] mt-0.5">{subtitle}</div>}
      </div>
      <div className="flex px-2 border-t border-[#c8c8c8] text-[12px]">
        {tabs.map((t) => (
          <button key={t} className={`px-3 py-1.5 border border-t-2 border-b-0 ${active === t ? "bg-white border-[#123B6E] border-t-[#123B6E] font-semibold" : "bg-[#eef1f7] border-[#c8c8c8] text-[#333]"} rounded-t-sm me-1`}>
            {t}
          </button>
        ))}
      </div>
    </div>
  );
}

export const nsInput = "h-6 px-1.5 border border-[#889ac0] text-[12px] bg-white focus:outline-none focus:border-[#123B6E]";
export const nsLabel = "text-[12px] text-[#333] font-normal";
