import { ACCOUNTS, fmt as formatAmount, type DocumentLine } from "@/lib/sap-posting";
export function LinesTable({
  lines,
  ar,
  decimals,
}: {
  decimals: number;
  lines: DocumentLine[];
  ar: boolean;
}) {
  const fmt = (n: number) => formatAmount(n, decimals);
  const debit = lines.filter((l) => l.dc === "D").reduce((s, l) => s + l.amountCents, 0);
  const credit = lines.filter((l) => l.dc === "C").reduce((s, l) => s + l.amountCents, 0);
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm bg-white border border-slate-200">
        <thead>
          <tr className="bg-slate-50 text-start">
            {[
              "PK",
              ar ? "الحساب" : "Account",
              ar ? "الاسم" : "Name",
              "D/C",
              ar ? "المبلغ" : "Amount",
              ar ? "ضريبة" : "Tax",
              "Cost Center",
              ar ? "الحالة" : "Status",
              ar ? "نص" : "Text",
            ].map((h) => (
              <th key={h} className="px-2 py-1.5 font-medium text-start">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lines.map((l, i) => (
            <tr key={i} className="border-t border-slate-100">
              <td className="px-2 py-1.5 font-mono">{l.postingKey}</td>
              <td className="px-2 py-1.5 font-mono">{l.account}</td>
              <td className="px-2 py-1.5">
                {ACCOUNTS[l.account]?.name ?? ""}
                {l.vendorId ? ` · ${l.vendorId}` : ""}
                {l.customerId ? ` · ${l.customerId}` : ""}
              </td>
              <td className="px-2 py-1.5">
                {l.dc === "D" ? (ar ? "مدين" : "Debit") : ar ? "دائن" : "Credit"}
              </td>
              <td className="px-2 py-1.5 text-end tabular-nums">{fmt(l.amountCents)}</td>
              <td className="px-2 py-1.5">
                {l.taxCode ?? ""}
                {l.taxGenerated ? " (generated)" : ""}
              </td>
              <td className="px-2 py-1.5">{l.costCenter ?? ""}</td>
              <td className="px-2 py-1.5">
                {l.openItem
                  ? l.cleared
                    ? `${ar ? "مقاصّ" : "Cleared"} ${l.clearingDocNumber ?? ""}`
                    : ar
                      ? "مفتوح"
                      : "Open"
                  : "—"}
              </td>
              <td className="px-2 py-1.5">{l.text ?? ""}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-slate-300 font-medium">
            <td colSpan={4} className="px-2 py-1.5">
              {ar ? "الإجمالي" : "Totals"} · {ar ? "الفرق" : "Balance"}{" "}
              {fmt(Math.abs(debit - credit))}
            </td>
            <td className="px-2 py-1.5 text-end tabular-nums">
              {fmt(debit)} / {fmt(credit)}
            </td>
            <td colSpan={4} />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
