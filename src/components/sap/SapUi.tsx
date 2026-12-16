import { Link } from "@tanstack/react-router";
import { Search, Bell, User, Grid3x3, ArrowLeft } from "lucide-react";
import { type ReactNode } from "react";

/**
 * BMK original training-simulator UI primitives.
 * T-codes and field labels are nominative functional identifiers only;
 * layout, styling and branding are BMK's own (no vendor trade dress).
 */

export function SapShellBar({ title, ar }: { title: string; ar: boolean }) {
  return (
    <div
      className="sap-shell flex items-center justify-between h-11 px-3 text-white"
      style={{ background: "#354a5f" }}
    >
      <div className="flex items-center gap-3">
        <Link
          to="/erp-sap"
          className="inline-flex items-center gap-2 hover:bg-white/10 rounded px-2 py-1"
        >
          <Grid3x3 className="h-4 w-4" />
          <span className="font-bold tracking-tight text-[15px]">BMK</span>
        </Link>
        <span className="text-white/40">|</span>
        <span className="text-[13px] text-white/90">{title}</span>
      </div>
      <div className="flex items-center gap-1">
        <button className="p-2 hover:bg-white/10 rounded" aria-label={ar ? "بحث" : "Search"}>
          <Search className="h-4 w-4" />
        </button>
        <button
          className="p-2 hover:bg-white/10 rounded"
          aria-label={ar ? "إشعارات" : "Notifications"}
        >
          <Bell className="h-4 w-4" />
        </button>
        <button className="p-2 hover:bg-white/10 rounded" aria-label={ar ? "المستخدم" : "User"}>
          <User className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function SapTile({
  to,
  code,
  title,
  kpi,
  icon: Icon,
  accent = "#0a6ed1",
}: {
  to: string;
  code: string;
  title: string;
  kpi?: string;
  icon: React.ComponentType<{ className?: string }>;
  accent?: string;
}) {
  return (
    <Link
      to={to}
      className="block bg-white border border-[#e5e5e5] rounded-sm hover:shadow-md transition-all"
      style={{ width: "100%", minHeight: 176 }}
    >
      <div className="h-full p-3 flex flex-col justify-between">
        <div className="flex items-start justify-between">
          <div
            className="grid h-9 w-9 place-items-center rounded"
            style={{ background: accent + "15", color: accent }}
          >
            <Icon className="h-5 w-5" />
          </div>
          <span
            className="text-[10px] font-mono px-1.5 py-0.5 rounded"
            style={{ background: "#eaecee", color: "#354a5f" }}
          >
            {code}
          </span>
        </div>
        <div>
          {kpi && <div className="text-[26px] leading-none font-light text-[#32363a]">{kpi}</div>}
          <div className="text-[13px] text-[#32363a] mt-1 font-medium">{title}</div>
        </div>
      </div>
    </Link>
  );
}

export function SapObjectHeader({
  tcode,
  title,
  subtitle,
  actions,
  backTo,
  ar,
}: {
  tcode: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  backTo?: string;
  ar?: boolean;
}) {
  return (
    <div className="bg-white border-b border-[#e5e5e5] px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-start gap-3">
          {backTo && (
            <Link
              to={backTo}
              className="mt-1 p-1 rounded hover:bg-[#eaecee] text-[#354a5f]"
              aria-label={ar ? "رجوع" : "Back"}
            >
              <ArrowLeft className={`h-4 w-4 ${ar ? "rotate-180" : ""}`} />
            </Link>
          )}
          <div>
            <div className="flex items-center gap-2">
              <span
                className="text-[11px] font-mono px-2 py-0.5 rounded text-white"
                style={{ background: "#0a6ed1" }}
              >
                {tcode}
              </span>
              <span className="text-[11px] text-[#6a6d70]">
                {ar ? "معاملة تدريبية" : "Training Transaction"}
              </span>
            </div>
            <h1 className="text-[22px] font-normal text-[#32363a] mt-1 leading-tight">{title}</h1>
            {subtitle && <p className="text-[13px] text-[#6a6d70] mt-0.5">{subtitle}</p>}
          </div>
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}

export function SapPanel({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="bg-white border border-[#e5e5e5] rounded-sm">
      {title && (
        <header className="px-4 py-2 border-b border-[#e5e5e5]">
          <h2 className="text-[14px] font-semibold text-[#32363a]">{title}</h2>
        </header>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

export function SapField({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="grid grid-cols-[140px_1fr] items-center gap-3 text-[13px] py-1.5 border-b border-dashed border-[#eaecee] last:border-0">
      <span className="text-[#32363a]">
        {label}
        {required && <span className="text-[#bb0000] ms-0.5">*</span>}:
      </span>
      {children}
    </label>
  );
}

export const sapInput =
  "w-full h-8 px-2 bg-transparent border-b border-[#89919a] focus:border-[#0a6ed1] focus:outline-none text-[13px] text-[#32363a]";

export const sapSelect =
  "w-full h-8 px-2 bg-white border border-[#89919a] focus:border-[#0a6ed1] focus:outline-none text-[13px] text-[#32363a] rounded-sm";

export function SapBtn({
  variant = "default",
  children,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "emphasized" | "default" | "ghost" | "reject";
}) {
  const cls =
    variant === "emphasized"
      ? "bg-[#0a6ed1] hover:bg-[#085caf] text-white border-[#0a6ed1]"
      : variant === "reject"
        ? "bg-white hover:bg-[#fce8e8] text-[#bb0000] border-[#bb0000]"
        : variant === "ghost"
          ? "bg-transparent hover:bg-[#eaecee] text-[#0a6ed1] border-transparent"
          : "bg-white hover:bg-[#eaecee] text-[#0a6ed1] border-[#0a6ed1]";
  return (
    <button
      {...rest}
      className={`inline-flex items-center gap-1.5 h-8 px-3 text-[13px] rounded-sm border transition disabled:opacity-50 disabled:cursor-not-allowed ${cls} ${rest.className ?? ""}`}
    >
      {children}
    </button>
  );
}

export function SapStatusStrip({
  children,
  tone = "info",
}: {
  children: ReactNode;
  tone?: "info" | "success" | "warning" | "error";
}) {
  const bg =
    tone === "success"
      ? "#f1fdf6"
      : tone === "warning"
        ? "#fff8e5"
        : tone === "error"
          ? "#ffebeb"
          : "#f5faff";
  const bd =
    tone === "success"
      ? "#107e3e"
      : tone === "warning"
        ? "#e9730c"
        : tone === "error"
          ? "#bb0000"
          : "#0a6ed1";
  return (
    <div
      className="rounded-sm border-s-4 px-3 py-2 text-[13px] text-[#32363a]"
      style={{ background: bg, borderInlineStartColor: bd }}
    >
      {children}
    </div>
  );
}
