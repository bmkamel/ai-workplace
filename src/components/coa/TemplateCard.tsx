import { useLang } from "@/i18n/LanguageProvider";
import {
  type IndustryAccount,
  type IndustryTemplate,
  resolveLines,
} from "@/lib/coa-templates";

export function TemplateCard({
  tpl,
  accounts,
}: {
  tpl: IndustryTemplate;
  accounts: IndustryAccount[];
}) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const resolved = resolveLines(tpl.lines, accounts);
  // Internal template validation stays internal: learners only see whether
  // the example entry balances, never developer/validator warnings.
  const totalDr = resolved.filter((l) => l.side === "debit").reduce((s, l) => s + l.amount, 0);
  const totalCr = resolved.filter((l) => l.side === "credit").reduce((s, l) => s + l.amount, 0);
  const fmt = (n: number) => n.toLocaleString(ar ? "ar-EG" : "en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <div className="rounded-xl border border-gold/30 bg-card/40 p-4">
      <div className="flex justify-between items-start gap-3 mb-2">
        <div>
          <div className="font-mono text-xs text-gold">{tpl.template_code}</div>
          <h4 className="font-display text-cream">{ar ? tpl.name_ar : tpl.name_en}</h4>
          {tpl.standard_ref && (
            <span className="inline-block mt-1 rounded bg-gold/15 px-2 py-0.5 text-[10px] font-bold tracking-wider text-gold">
              {tpl.framework} · {tpl.standard_ref}
            </span>
          )}
        </div>
        {Math.abs(totalDr - totalCr) < 0.005 && (
          <span className="text-xs px-2 py-0.5 rounded-full border bg-emerald-500/15 border-emerald-500/40 text-emerald-300">
            {ar ? "متوازن" : "Balanced"}
          </span>
        )}
      </div>

      {(tpl.scenario_en || tpl.scenario_ar) && (
        <p className="text-xs text-cream/70 mb-2">{ar ? tpl.scenario_ar : tpl.scenario_en}</p>
      )}

      <table className="w-full text-xs">
        <thead className="text-cream/60">
          <tr>
            <th className="px-2 py-1 text-start">{ar ? "حساب" : "Account"}</th>
            <th className="px-2 py-1 text-end">{ar ? "مدين" : "Debit"}</th>
            <th className="px-2 py-1 text-end">{ar ? "دائن" : "Credit"}</th>
          </tr>
        </thead>
        <tbody>
          {resolved.map((l, i) => (
            <tr key={i} className="border-t border-border/30">
              <td className="px-2 py-1">
                <span className="font-mono text-gold">{l.account_code}</span>{" "}
                <span className="text-cream">
                  {ar ? l.account_name_ar : l.account_name_en}
                </span>
              </td>
              <td className="px-2 py-1 text-end font-mono text-cream/90">{l.side === "debit" ? fmt(l.amount) : ""}</td>
              <td className="px-2 py-1 text-end font-mono text-cream/90">{l.side === "credit" ? fmt(l.amount) : ""}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="text-cream/70">
          <tr className="border-t border-border/40">
            <td className="px-2 py-1 font-semibold">{ar ? "الإجمالي" : "Total"}</td>
            <td className="px-2 py-1 text-end font-mono">{fmt(totalDr)}</td>
            <td className="px-2 py-1 text-end font-mono">{fmt(totalCr)}</td>
          </tr>
        </tfoot>
      </table>

    </div>
  );
}
