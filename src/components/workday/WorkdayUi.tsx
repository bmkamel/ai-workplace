import { Link } from "@tanstack/react-router";
import { Search, Bell, User, Menu } from "lucide-react";
import { type ReactNode } from "react";

/** Workday: white top bar, orange #F58220 accent, worklet cards. */

export function WdTopBar({ ar }: { ar: boolean }) {
  return (
    <div className="h-14 bg-white border-b border-[#e0e0e0] flex items-center px-5" style={{ fontFamily: '"Workday Sans", "Helvetica Neue", Arial' }}>
      <button className="p-2 hover:bg-[#f5f5f5] rounded"><Menu className="h-4 w-4 text-[#333]" /></button>
      <Link to="/erp-workday" className="ms-3 flex items-center gap-2">
        <div className="h-7 w-7 rounded grid place-items-center text-white font-bold text-[13px]" style={{ background: "#F58220" }}>W</div>
        <span className="font-semibold text-[15px] text-[#1c1c1c]">Workday</span>
      </Link>
      <div className="flex-1" />
      <div className="relative me-2">
        <Search className="h-3.5 w-3.5 absolute top-2.5 start-2.5 text-[#666]" />
        <input placeholder={ar ? "بحث" : "Search"} className="h-9 ps-8 pe-3 w-64 bg-[#f5f5f5] border border-[#e0e0e0] rounded-full text-[13px] focus:outline-none focus:border-[#F58220]" />
      </div>
      <button className="p-2 hover:bg-[#f5f5f5] rounded relative">
        <Bell className="h-4 w-4 text-[#333]" />
        <span className="absolute top-1.5 end-1.5 h-1.5 w-1.5 bg-[#F58220] rounded-full" />
      </button>
      <button className="p-2 hover:bg-[#f5f5f5] rounded"><User className="h-4 w-4 text-[#333]" /></button>
    </div>
  );
}

export function WdWorklet({ to, title, icon: Icon, sub, color = "#F58220" }: { to: string; title: string; icon: React.ComponentType<{ className?: string }>; sub?: string; color?: string }) {
  return (
    <Link to={to} className="block bg-white border border-[#e0e0e0] rounded-xl p-5 hover:shadow-lg hover:-translate-y-0.5 transition" style={{ minHeight: 148 }}>
      <div className="h-11 w-11 rounded-lg grid place-items-center text-white" style={{ background: color }}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="text-[15px] font-semibold text-[#1c1c1c] mt-3">{title}</div>
      {sub && <div className="text-[12px] text-[#666] mt-1">{sub}</div>}
    </Link>
  );
}

export function WdSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="text-[14px] font-semibold text-[#1c1c1c] uppercase tracking-wide mb-3 pb-2 border-b border-[#e0e0e0]">{title}</h2>
      {children}
    </section>
  );
}
