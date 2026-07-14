import { Link } from "@tanstack/react-router";
import { Search, MessageCircle, Bell, Grid3x3 } from "lucide-react";
import { type ReactNode } from "react";

/** Odoo: purple #714B67 top bar, app-grid, kanban cards. */

export function OdooTopBar({ ar, breadcrumb }: { ar: boolean; breadcrumb?: string }) {
  return (
    <div className="h-11 flex items-center px-3 text-white" style={{ background: "#714B67", fontFamily: '"Roboto", Arial' }}>
      <Link to="/erp-odoo" className="p-1.5 hover:bg-white/10 rounded"><Grid3x3 className="h-4 w-4" /></Link>
      <span className="ms-3 text-[13px]">{breadcrumb ?? "Home"}</span>
      <div className="flex-1" />
      <div className="relative hidden md:block me-2">
        <Search className="h-3.5 w-3.5 absolute top-2 start-2 text-white/70" />
        <input placeholder={ar ? "بحث..." : "Search..."} className="h-7 ps-7 pe-2 w-52 bg-white/10 text-white placeholder:text-white/70 rounded text-[12px] focus:outline-none focus:bg-white/20" />
      </div>
      <button className="p-1.5 hover:bg-white/10 rounded"><MessageCircle className="h-4 w-4" /></button>
      <button className="p-1.5 hover:bg-white/10 rounded relative">
        <Bell className="h-4 w-4" />
        <span className="absolute top-0.5 end-0.5 h-1.5 w-1.5 bg-[#F0AD4E] rounded-full" />
      </button>
    </div>
  );
}

export function OdooAppTile({ to, en, ar, icon: Icon, arLang, color = "#714B67" }: { to: string; en: string; ar: string; icon: React.ComponentType<{ className?: string }>; arLang: boolean; color?: string }) {
  return (
    <Link to={to} className="flex flex-col items-center gap-2 p-4 rounded-lg hover:bg-white transition group" style={{ background: "#f7f7f7" }}>
      <div className="h-14 w-14 rounded-xl grid place-items-center text-white shadow-sm group-hover:scale-105 transition" style={{ background: color }}>
        <Icon className="h-7 w-7" />
      </div>
      <div className="text-[13px] text-[#4c4c4c] text-center">{arLang ? ar : en}</div>
    </Link>
  );
}

export function OdooKanbanColumn({ title, count, children }: { title: string; count: number; children: ReactNode }) {
  return (
    <div className="flex-shrink-0 w-72 bg-[#eeeeee] rounded p-2">
      <div className="flex items-center justify-between px-2 py-1.5">
        <span className="text-[12px] font-semibold text-[#4c4c4c]">{title}</span>
        <span className="text-[11px] bg-white px-1.5 py-0.5 rounded text-[#714B67]">{count}</span>
      </div>
      <div className="flex flex-col gap-2 mt-1">{children}</div>
    </div>
  );
}

export function OdooKanbanCard({ title, sub, amount }: { title: string; sub?: string; amount?: string }) {
  return (
    <div className="bg-white rounded p-3 shadow-sm border-s-4 border-[#714B67]">
      <div className="text-[13px] font-medium text-[#4c4c4c]">{title}</div>
      {sub && <div className="text-[11px] text-[#8f8f8f] mt-0.5">{sub}</div>}
      {amount && <div className="text-[13px] font-semibold text-[#714B67] mt-1">{amount}</div>}
    </div>
  );
}
