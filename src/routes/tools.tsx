import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useLang } from "@/i18n/LanguageProvider";
import { straightLine, decliningBalance, vat, loanPayment, ifrs16Lease, zakatCalculation, convertCurrency } from "@/lib/calculators";

const T = "Free Accounting Calculators — Depreciation, VAT, Loans, IFRS 16, Zakat | BMK";
const D = "Free bilingual accounting tools: depreciation schedules, VAT calculator, loan payments, IFRS 16 lease liability, Zakat (GAZT), and currency converter. No sign-up required.";

export const Route = createFileRoute("/tools")({
  head: () => ({
    meta: [
      { title: T },
      { name: "description", content: D },
      { property: "og:title", content: T },
      { property: "og:description", content: D },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://careersimulation.org/tools" }],
  }),
  component: ToolsPage,
});

const fmt = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });

function Num({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  return (
    <label className="block text-sm text-cream/70">
      {label}
      <input
        type="number"
        className="mt-1 w-full rounded-md border border-gold/20 bg-background px-3 py-2 text-cream"
        value={value}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
      />
    </label>
  );
}

function Card({ title, children, id }: { title: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="rounded-xl border border-gold/20 bg-card/40 p-5 scroll-mt-6">
      <h2 className="font-display text-xl text-cream mb-4">{title}</h2>
      {children}
    </section>
  );
}

function ToolsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [cost, setCost] = useState(100000);
  const [res, setRes] = useState(10000);
  const [life, setLife] = useState(5);
  const [method, setMethod] = useState<"sl" | "ddb">("sl");
  const rows = useMemo(() => (method === "sl" ? straightLine(cost, res, life) : decliningBalance(cost, res, life)), [cost, res, life, method]);

  const [amt, setAmt] = useState(1000);
  const [rate, setRate] = useState(5);
  const [mode, setMode] = useState<"add" | "extract">("add");
  const v = vat(amt, rate, mode);

  const [pr, setPr] = useState(50000);
  const [ir, setIr] = useState(8);
  const [mo, setMo] = useState(36);
  const l = loanPayment(pr, ir, mo);

  const [leasePay, setLeasePay] = useState(120000);
  const [leaseRate, setLeaseRate] = useState(6);
  const [leaseTerm, setLeaseTerm] = useState(5);
  const [leaseIDC, setLeaseIDC] = useState(0);
  const leaseRows = useMemo(() => ifrs16Lease(leasePay, leaseRate, leaseTerm, leaseIDC), [leasePay, leaseRate, leaseTerm, leaseIDC]);

  const [zEquity, setZEquity] = useState(5000000);
  const [zDebt, setZDebt] = useState(1000000);
  const [zProvisions, setZProvisions] = useState(200000);
  const [zFixed, setZFixed] = useState(3000000);
  const [zIncome, setZIncome] = useState(800000);
  const zakat = useMemo(() => zakatCalculation(zEquity, zDebt, zProvisions, zFixed, zIncome), [zEquity, zDebt, zProvisions, zFixed, zIncome]);

  const [cAmt, setCAmt] = useState(1000);
  const [cRate, setCRate] = useState(3.75);
  const conv = useMemo(() => convertCurrency(cAmt, cRate), [cAmt, cRate]);

  return (
    <div className="mx-auto max-w-5xl px-4 lg:px-8 py-12 space-y-6" dir={ar ? "rtl" : "ltr"}>
      <div>
        <p className="text-xs uppercase tracking-widest text-gold">{ar ? "أدوات مجانية" : "Free tools"}</p>
        <h1 className="font-display text-3xl md:text-4xl text-cream mt-2">
          {ar ? "حاسبات محاسبية مجانية بدون تسجيل" : "Free accounting calculators — no sign-up"}
        </h1>
        <nav className="mt-4 flex flex-wrap gap-2">
          <a href="#depreciation" className="rounded-md border border-gold/30 px-3 py-1.5 text-sm text-gold hover:bg-gold/10 transition">
            {ar ? "الإهلاك" : "Depreciation"}
          </a>
          <a href="#vat" className="rounded-md border border-gold/30 px-3 py-1.5 text-sm text-gold hover:bg-gold/10 transition">
            {ar ? "ضريبة القيمة المضافة" : "VAT"}
          </a>
          <a href="#loan" className="rounded-md border border-gold/30 px-3 py-1.5 text-sm text-gold hover:bg-gold/10 transition">
            {ar ? "القروض" : "Loans"}
          </a>
          <a href="#ifrs16" className="rounded-md border border-gold/30 px-3 py-1.5 text-sm text-gold hover:bg-gold/10 transition">
            {ar ? "IFRS 16 الإيجارات" : "IFRS 16 Leases"}
          </a>
          <a href="#zakat" className="rounded-md border border-gold/30 px-3 py-1.5 text-sm text-gold hover:bg-gold/10 transition">
            {ar ? "الزكاة" : "Zakat"}
          </a>
          <a href="#currency" className="rounded-md border border-gold/30 px-3 py-1.5 text-sm text-gold hover:bg-gold/10 transition">
            {ar ? "تحويل العملات" : "Currency"}
          </a>
        </nav>
      </div>

      <Card title={ar ? "جدول الإهلاك" : "Depreciation schedule"} id="depreciation">
        <div className="grid gap-3 md:grid-cols-4">
          <Num label={ar ? "التكلفة" : "Cost"} value={cost} onChange={setCost} />
          <Num label={ar ? "القيمة المتبقية" : "Residual value"} value={res} onChange={setRes} />
          <Num label={ar ? "العمر (سنوات)" : "Useful life (years)"} value={life} onChange={(n) => setLife(Math.min(50, Math.max(0, Math.round(n))))} />
          <label className="block text-sm text-cream/70">
            {ar ? "الطريقة" : "Method"}
            <select className="mt-1 w-full rounded-md border border-gold/20 bg-background px-3 py-2 text-cream" value={method} onChange={(e) => setMethod(e.target.value as "sl" | "ddb")}>
              <option value="sl">{ar ? "القسط الثابت" : "Straight-line"}</option>
              <option value="ddb">{ar ? "القسط المتناقص المضاعف" : "Double-declining"}</option>
            </select>
          </label>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm text-cream/80">
            <thead><tr className="text-gold">
              <th className="p-2 text-start">{ar ? "السنة" : "Year"}</th>
              <th className="p-2 text-start">{ar ? "المصروف" : "Expense"}</th>
              <th className="p-2 text-start">{ar ? "المجمع" : "Accumulated"}</th>
              <th className="p-2 text-start">{ar ? "القيمة الدفترية" : "Book value"}</th>
            </tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.year} className="border-t border-gold/10">
                <td className="p-2">{r.year}</td><td className="p-2">{fmt(r.expense)}</td><td className="p-2">{fmt(r.accumulated)}</td><td className="p-2">{fmt(r.bookValue)}</td>
              </tr>
            ))}</tbody>
          </table>
          {!rows.length && <p className="text-sm text-cream/60 mt-2">{ar ? "تحقق من المدخلات." : "Check your inputs."}</p>}
        </div>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card title={ar ? "ضريبة القيمة المضافة" : "VAT calculator"} id="vat">
          <div className="grid gap-3 grid-cols-2">
            <Num label={ar ? "المبلغ" : "Amount"} value={amt} onChange={setAmt} />
            <Num label={ar ? "النسبة %" : "Rate %"} value={rate} onChange={setRate} />
          </div>
          <div className="mt-3 flex gap-2">
            {(["add", "extract"] as const).map((m) => (
              <button key={m} onClick={() => setMode(m)} className={`rounded-md px-3 py-1.5 text-sm border ${mode === m ? "border-gold bg-gold/15 text-gold" : "border-gold/20 text-cream/70"}`}>
                {m === "add" ? (ar ? "إضافة الضريبة" : "Add VAT") : (ar ? "استخراج الضريبة" : "Extract VAT")}
              </button>
            ))}
          </div>
          <dl className="mt-4 space-y-1 text-cream/80 text-sm">
            <div className="flex justify-between"><dt>{ar ? "الصافي" : "Net"}</dt><dd>{fmt(v.net)}</dd></div>
            <div className="flex justify-between"><dt>{ar ? "الضريبة" : "VAT"}</dt><dd>{fmt(v.tax)}</dd></div>
            <div className="flex justify-between text-gold"><dt>{ar ? "الإجمالي" : "Gross"}</dt><dd>{fmt(v.gross)}</dd></div>
          </dl>
        </Card>
        <Card title={ar ? "قسط القرض" : "Loan payment"} id="loan">
          <div className="grid gap-3 grid-cols-3">
            <Num label={ar ? "المبلغ" : "Principal"} value={pr} onChange={setPr} />
            <Num label={ar ? "الفائدة السنوية %" : "Annual rate %"} value={ir} onChange={setIr} />
            <Num label={ar ? "الأشهر" : "Months"} value={mo} onChange={setMo} />
          </div>
          <dl className="mt-4 space-y-1 text-cream/80 text-sm">
            <div className="flex justify-between text-gold"><dt>{ar ? "القسط الشهري" : "Monthly payment"}</dt><dd>{fmt(l.payment)}</dd></div>
            <div className="flex justify-between"><dt>{ar ? "إجمالي الفائدة" : "Total interest"}</dt><dd>{fmt(l.totalInterest)}</dd></div>
          </dl>
        </Card>
      </div>

      <Card title={ar ? "IFRS 16 — التزام عقد الإيجار" : "IFRS 16 — Lease liability schedule"} id="ifrs16">
        <div className="grid gap-3 md:grid-cols-4">
          <Num label={ar ? "الدفعة السنوية" : "Annual payment"} value={leasePay} onChange={setLeasePay} />
          <Num label={ar ? "معدل الخصم %" : "Discount rate %"} value={leaseRate} onChange={setLeaseRate} />
          <Num label={ar ? "المدة (سنوات)" : "Term (years)"} value={leaseTerm} onChange={(n) => setLeaseTerm(Math.min(30, Math.max(0, Math.round(n))))} />
          <Num label={ar ? "تكاليف مباشرة أولية" : "Initial direct costs"} value={leaseIDC} onChange={setLeaseIDC} />
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm text-cream/80">
            <thead><tr className="text-gold">
              <th className="p-2 text-start">{ar ? "الفترة" : "Period"}</th>
              <th className="p-2 text-start">{ar ? "الالتزام الافتتاحي" : "Opening liability"}</th>
              <th className="p-2 text-start">{ar ? "الفائدة" : "Interest"}</th>
              <th className="p-2 text-start">{ar ? "الدفعة" : "Payment"}</th>
              <th className="p-2 text-start">{ar ? "الالتزام الختامي" : "Closing liability"}</th>
              <th className="p-2 text-start">{ar ? "إهلاك حق الاستخدام" : "ROU depreciation"}</th>
              <th className="p-2 text-start">{ar ? "القيمة الدفترية" : "ROU book value"}</th>
            </tr></thead>
            <tbody>{leaseRows.map((r) => (
              <tr key={r.period} className="border-t border-gold/10">
                <td className="p-2">{r.period}</td><td className="p-2">{fmt(r.openingLiability)}</td><td className="p-2">{fmt(r.interest)}</td><td className="p-2">{fmt(r.payment)}</td><td className="p-2">{fmt(r.closingLiability)}</td><td className="p-2">{fmt(r.rouDepreciation)}</td><td className="p-2">{fmt(r.rouBookValue)}</td>
              </tr>
            ))}</tbody>
          </table>
          {!leaseRows.length && <p className="text-sm text-cream/60 mt-2">{ar ? "تحقق من المدخلات." : "Check your inputs."}</p>}
        </div>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card title={ar ? "حاسبة الزكاة (هيئة الزكاة)" : "Zakat calculator (GAZT method)"} id="zakat">
          <div className="grid gap-3 grid-cols-2">
            <Num label={ar ? "حقوق الملكية" : "Equity"} value={zEquity} onChange={setZEquity} />
            <Num label={ar ? "ديون طويلة الأجل" : "Long-term debt"} value={zDebt} onChange={setZDebt} />
            <Num label={ar ? "المخصصات" : "Provisions"} value={zProvisions} onChange={setZProvisions} />
            <Num label={ar ? "صافي الأصول الثابتة" : "Net fixed assets"} value={zFixed} onChange={setZFixed} />
            <Num label={ar ? "صافي الدخل" : "Net income"} value={zIncome} onChange={setZIncome} />
          </div>
          <dl className="mt-4 space-y-1 text-cream/80 text-sm">
            <div className="flex justify-between"><dt>{ar ? "وعاء الزكاة" : "Zakat base"}</dt><dd>{fmt(zakat.zakatBase)}</dd></div>
            <div className="flex justify-between"><dt>{ar ? "الوعاء المعدّل" : "Adjusted base"}</dt><dd>{fmt(zakat.adjustedBase)}</dd></div>
            <div className="flex justify-between text-gold"><dt>{ar ? "الزكاة المستحقة (2.5%)" : "Zakat due (2.5%)"}</dt><dd>{fmt(zakat.zakatDue)}</dd></div>
          </dl>
        </Card>
        <Card title={ar ? "تحويل العملات" : "Currency converter"} id="currency">
          <div className="grid gap-3 grid-cols-2">
            <Num label={ar ? "المبلغ" : "Amount"} value={cAmt} onChange={setCAmt} />
            <Num label={ar ? "سعر الصرف" : "Exchange rate"} value={cRate} onChange={setCRate} />
          </div>
          <dl className="mt-4 space-y-1 text-cream/80 text-sm">
            <div className="flex justify-between"><dt>{ar ? "سعر الصرف" : "Rate"}</dt><dd>{fmt(conv.rate)}</dd></div>
            <div className="flex justify-between text-gold"><dt>{ar ? "المبلغ المحوّل" : "Converted amount"}</dt><dd>{fmt(conv.converted)}</dd></div>
          </dl>
        </Card>
      </div>

      <div className="rounded-xl border border-gold/30 bg-gold/5 p-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-cream">{ar ? "تريد تطبيق هذه القيود داخل SAP حقيقي الشكل؟" : "Want to post these entries in a real-looking SAP?"}</p>
        <div className="flex gap-2">
          <Link to="/assessment" className="rounded-md bg-gold px-4 py-2 text-sm text-background">{ar ? "اختبر جاهزيتك" : "Check your readiness"}</Link>
          <Link to="/quick-interview" className="rounded-md border border-gold/40 px-4 py-2 text-sm text-gold">{ar ? "🎙️ مقابلة صوتية سريعة" : "🎙️ Quick voice interview"}</Link>
          <Link to="/cv-builder" className="rounded-md border border-gold/40 px-4 py-2 text-sm text-gold">{ar ? "قيّم سيرتك الذاتية" : "Score your CV"}</Link>
        </div>
      </div>
    </div>
  );
}
