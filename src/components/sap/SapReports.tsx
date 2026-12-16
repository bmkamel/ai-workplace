import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageProvider";
import { ACCOUNTS, fmt, settings, type SapState } from "@/lib/sap-posting";
import { financialStatements, monthlyBalances } from "@/lib/sap-reports";
import { SapPanel, sapInput, sapSelect } from "./SapUi";

export function SapReports({ state, tcode }: { state: SapState; tcode: string }) {
  const ar = useLang().lang === "ar";
  const today = new Date().toISOString().slice(0, 10);
  const [from, setFrom] = useState(today.slice(0, 4) + "-01-01");
  const [to, setTo] = useState(today);
  const [year, setYear] = useState(today.slice(0, 4));
  const [account, setAccount] = useState("2015");
  const { decimals, currency } = settings(state);
  const amount = (v: number) => fmt(v, decimals);
  const monthly = tcode === "FS10N";
  const report =
    monthly && /^[1-9]\d{3}$/.test(year) ? monthlyBalances(state, account, Number(year)) : null;
  const fs = !monthly && from && to && from <= to ? financialStatements(state, from, to) : null;
  return (
    <div className="space-y-4 text-sm">
      <div className="flex flex-wrap gap-4 bg-white border rounded p-4 items-end">
        {monthly ? (
          <>
            <label className="max-w-full">
              {ar ? "حساب الأستاذ" : "G/L Account"}
              <select
                className={sapSelect}
                value={account}
                onChange={(e) => setAccount(e.target.value)}
              >
                {Object.values(ACCOUNTS).map((a) => (
                  <option key={a.code} value={a.code}>
                    {a.code} · {a.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {ar ? "السنة المالية" : "Fiscal Year"}
              <input className={sapInput} value={year} onChange={(e) => setYear(e.target.value)} />
            </label>
          </>
        ) : (
          <>
            <label>
              {ar ? "من" : "From"}
              <input
                className={sapInput}
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
            </label>
            <label>
              {ar ? "إلى" : "To"}
              <input
                className={sapInput}
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
            </label>
          </>
        )}
        <b>
          {currency} · {ar ? "المستندات المرحّلة فقط" : "Posted documents only"}
        </b>
      </div>
      {!report && !fs && (
        <p role="alert">{ar ? "تحقق من الفترة" : "Check the reporting interval"}</p>
      )}
      {report && (
        <SapPanel
          title={(ar ? "رصيد أول المدة " : "Balance carried forward ") + amount(report.opening)}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-end tabular-nums">
              <thead>
                <tr>
                  {(ar
                    ? ["الفترة", "مدين", "دائن", "الرصيد التراكمي", "المستندات"]
                    : ["Period", "Debit", "Credit", "Cumulative", "Documents"]
                  ).map((h) => (
                    <th className="p-2 text-end" key={h}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {report.months.map((m) => (
                  <tr className="border-t [&>td]:p-2" key={m.period}>
                    <td>{m.period}</td>
                    <td>{amount(m.debit)}</td>
                    <td>{amount(m.credit)}</td>
                    <td>{amount(m.balance)}</td>
                    <td>
                      {m.documents.map((doc) => (
                        <Link
                          key={doc}
                          className="underline text-teal-800 ms-2"
                          to="/erp-sap/fb03"
                          search={{ doc }}
                        >
                          {doc}
                        </Link>
                      ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SapPanel>
      )}
      {fs && (
        <div className="grid gap-4 md:grid-cols-2">
          <SapPanel title={ar ? "المركز المالي" : "Balance sheet"}>
            {["asset", "liability", "equity"].map((type, i) => (
              <div key={type} className="mb-3">
                <h3 className="font-semibold bg-slate-100 p-2">
                  {
                    (ar
                      ? ["الأصول", "الالتزامات", "حقوق الملكية"]
                      : ["Assets", "Liabilities", "Equity"])[i]
                  }{" "}
                  · {amount([fs.assets, fs.liabilities, fs.equity][i])}
                </h3>
                {fs.rows
                  .filter((r) => r.type === type)
                  .map((r) => (
                    <p key={r.code} className="flex justify-between p-2 border-b">
                      <span>
                        {r.code} {r.name}
                      </span>
                      <span>{amount(r.amount)}</span>
                    </p>
                  ))}
              </div>
            ))}
            <p>
              {ar ? "نتيجة سابقة" : "Prior result"} · {amount(fs.broughtForward)}
            </p>
            <p>
              {ar ? "نتيجة الفترة" : "Current result"} · {amount(fs.profit)}
            </p>
            <p className="font-bold mt-3">
              {ar ? "فرق الميزانية" : "Balance difference"} · {amount(fs.difference)}
            </p>
          </SapPanel>
          <SapPanel title={ar ? "الأرباح والخسائر" : "Profit and loss"}>
            {fs.rows
              .filter((r) => ["expense", "revenue"].includes(r.type))
              .map((r) => (
                <p key={r.code} className="flex justify-between border-b py-2">
                  <span>
                    {r.code} {r.name}
                  </span>
                  <span>{amount(r.type === "expense" ? -r.amount : r.amount)}</span>
                </p>
              ))}
            <p className="font-bold mt-3">
              {ar ? "صافي الربح" : "Net income"} · {amount(fs.profit)}
            </p>
          </SapPanel>
        </div>
      )}
    </div>
  );
}
