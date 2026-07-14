import { Link } from "@tanstack/react-router";
import { Search, Bell, Settings, HelpCircle } from "lucide-react";
import { type ReactNode } from "react";

/** Sage: green #00D639 accent, simpler SMB UI. */

export function SageTopBar({ ar }: { ar: boolean }) {
  return (
    <div className="h-14 bg-white border-b-2 border-[#00D639] flex items-center px-5" style={{ fontFamily: '"Sage UI", "Helvetica Neue", Arial' }}>
      <Link to="/erp-sage" className="flex items-center gap-2">
        <div className="h-8 w-8 rounded-full grid place-items-center text-white font-bold" style={{ background: "#00D639" }}>S</div>
        <span className="font-bold text-[16px] text-[#0e1e40]">sage</span>
      </Link>
      <nav className="ms-8 flex items-center gap-5 text-[13px] text-[#0e1e40]">
        {["Sales", "Purchases", "Banking", "Products", "Contacts", "Reporting"].map((n) => (
          <span key={n} className="cursor-pointer hover:text-[#00D639]">{n}</span>
        ))}
      </nav>
      <div className="flex-1" />
      <div className="relative me-2">
        <Search className="h-3.5 w-3.5 absolute top-2.5 start-2.5 text-[#6b7280]" />
        <input placeholder={ar ? "بحث" : "Search"} className="h-9 ps-8 pe-3 w-56 bg-[#f5f7fa] border border-[#e0e4e9] rounded text-[13px] focus:outline-none focus:border-[#00D639]" />
      </div>
      <button className="p-2 hover:bg-[#f5f7fa] rounded"><HelpCircle className="h-4 w-4 text-[#0e1e40]" /></button>
      <button className="p-2 hover:bg-[#f5f7fa] rounded"><Bell className="h-4 w-4 text-[#0e1e40]" /></button>
      <button className="p-2 hover:bg-[#f5f7fa] rounded"><Settings className="h-4 w-4 text-[#0e1e40]" /></button>
    </div>
  );
}

export function SageCard({ to, title, value, sub }: { to: string; title: string; value: string; sub?: string }) {
  return (
    <Link to={to} className="block bg-white border border-[#e0e4e9] rounded-lg p-5 hover:border-[#00D639] hover:shadow-lg transition">
      <div className="text-[12px] text-[#6b7280] uppercase tracking-wide font-semibold">{title}</div>
      <div className="text-[28px] font-bold text-[#0e1e40] mt-2">{value}</div>
      {sub && <div className="text-[12px] text-[#00A82E] mt-1">{sub}</div>}
    </Link>
  );
}

export function SagePage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="bg-[#f5f7fa] min-h-screen" style={{ fontFamily: '"Sage UI", "Helvetica Neue", Arial' }}>
      <div className="max-w-7xl mx-auto px-5 py-6">
        <h1 className="text-[24px] font-bold text-[#0e1e40] mb-5">{title}</h1>
        {children}
      </div>
    </div>
  );
}
