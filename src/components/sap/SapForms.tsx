import { useEffect, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageProvider";
import { SAP_MATERIALS } from "@/data/sap-materials";
import {
  ACCOUNTS,
  createPurchaseOrderItems,
  fmt,
  miroMatch,
  money,
  openItems,
  parties,
  postGoodsReceipt,
  postMiro,
  settings,
  units,
  taxChoices,
  type SapDocument,
  type SapState,
} from "@/lib/sap-posting";
import {
  createSalesOrder,
  postBilling,
  postDelivery,
  postInvoice,
  postPayment,
  stock,
  undelivered,
} from "@/lib/sap-transactions";
import { sanitizeInvoiceDraftItems } from "@/lib/sap-draft";
import { LinesTable } from "./LinesTable";
import { SapBtn, SapPanel, SapStatusStrip, sapSelect } from "./SapUi";
import type { LedgerProps } from "./useSapState";
import { useSapEvidence } from "./useSapEvidence";

type Props = LedgerProps & { tcode: string };
const today = () => new Date().toISOString().slice(0, 10);
const grid = "grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-sm";
function Field({
  label,
  value,
  set,
  type = "text",
  list,
}: {
  label: string;
  value: string;
  set: (v: string) => void;
  type?: string;
  list?: string;
}) {
  return (
    <label>
      {label}
      <input
        className={sapSelect}
        type={type}
        list={list}
        value={value}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  );
}
function Choice({
  label,
  value,
  set,
  children,
}: {
  label: string;
  value: string;
  set: (v: string) => void;
  children: ReactNode;
}) {
  return (
    <label>
      {label}
      <select className={sapSelect} value={value} onChange={(e) => set(e.target.value)}>
        {children}
      </select>
    </label>
  );
}
function Partner({
  state,
  kind,
  value,
  set,
}: {
  state: SapState;
  kind: "vendor" | "customer";
  value: string;
  set: (v: string) => void;
}) {
  const ar = useLang().lang === "ar";
  return (
    <Choice
      label={kind === "vendor" ? (ar ? "المورد" : "Vendor") : ar ? "العميل" : "Customer"}
      value={value}
      set={set}
    >
      {parties(state, kind).map((p) => (
        <option key={p.id} value={p.id}>
          {p.code} · {p.name} · NET{p.paymentTermsDays}
        </option>
      ))}
    </Choice>
  );
}
function Tax({
  state,
  sale,
  value,
  set,
}: {
  state: SapState;
  sale: boolean;
  value: string;
  set: (v: string) => void;
}) {
  return (
    <Choice label={useLang().lang === "ar" ? "رمز الضريبة" : "Tax Code"} value={value} set={set}>
      {taxChoices(state, sale ? "output" : "input").map((t) => (
        <option key={t.code} value={t.code}>
          {t.code} · {t.label}
        </option>
      ))}
    </Choice>
  );
}
type Result = { state: SapState; document?: SapDocument; number?: string };
const nextSteps: Record<string, string> = {
  FB60: "F-53",
  FB70: "F-28",
  ME21N: "MIGO",
  MIGO: "MIRO",
  MIRO: "F-53",
  VA01: "VL01N",
  VL01N: "VF01",
  VF01: "F-28",
  "F-28": "FBL5N",
  "F-53": "FBL1N",
};
function Transaction({
  children,
  run,
  state,
  update,
  tcode,
  onPosted,
}: Props & { children: ReactNode; run: () => Result; onPosted?: () => void }) {
  const ar = useLang().lang === "ar";
  const [result, setResult] = useState<Result>();
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const saveSapEvidence = useSapEvidence();
  const order = tcode === "VA01" || tcode === "ME21N";
  function clear() {
    setResult(undefined);
    setError("");
    setSaved(false);
  }
  async function execute(post: boolean) {
    clear();
    setBusy(true);
    try {
      const r = run();
      if (post) {
        await update(r.state);
        if (r.document) {
          try {
            await saveSapEvidence(r.state, r.document, tcode);
          } catch {
            setError(
              ar
                ? "رُحّل المستند محلياً لكن تعذر حفظ دليله على الخادم؛ دفتر المتصفح ليس دليلاً رسمياً."
                : "Document posted locally but server evidence could not be saved; the browser ledger is not official evidence.",
            );
          }
        }
      }
      setResult(r);
      setSaved(post);
      if (post) onPosted?.();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const next = nextSteps[tcode];
  const doc = result?.document;
  return (
    <div className="space-y-4 text-sm">
      <fieldset
        className="space-y-4 min-w-0"
        disabled={busy}
        onChange={clear}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("button")) clear();
        }}
      >
        {children}
      </fieldset>
      <div className="flex flex-wrap gap-3">
        <SapBtn disabled={busy || saved} onClick={() => execute(false)}>
          {ar ? "محاكاة" : "Simulate"}
        </SapBtn>
        <SapBtn disabled={busy || saved} variant="emphasized" onClick={() => execute(true)}>
          {order
            ? ar
              ? "حفظ"
              : "Save"
            : tcode === "VL01N"
              ? ar
                ? "ترحيل الصرف"
                : "Post Goods Issue"
              : ar
                ? "ترحيل"
                : "Post"}
        </SapBtn>
      </div>
      {error && (
        <div role="alert">
          <SapStatusStrip tone="error">
            {error} —{" "}
            {ar
              ? "النموذج محفوظ أعلاه؛ صحّح القيم ثم أعد المحاكاة."
              : "Your form is kept above; correct the values and simulate again."}
          </SapStatusStrip>
        </div>
      )}
      {result && (
        <div role="status">
          <SapStatusStrip tone={saved ? "success" : "info"}>
            {saved ? (ar ? "تم الحفظ" : "Saved") : ar ? "محاكاة فقط" : "Simulation only"} ·{" "}
            {saved && result.number} {order && (ar ? "دون قيد مالي" : "No FI posting")}
            {doc && saved && (
              <Link
                className="underline font-bold"
                to="/erp-sap/fb03"
                search={{ doc: doc.docNumber }}
              >
                {doc.docType} {doc.docNumber}
              </Link>
            )}
            {doc?.paymentBlock && <b> · {ar ? "محجوب عن الدفع" : "Payment blocked"} (MRBR)</b>}
            {saved && (
              <Link className="ms-4 underline" to={"/erp-sap/" + next.toLowerCase()}>
                {next} →
              </Link>
            )}
          </SapStatusStrip>
        </div>
      )}
      {doc && <LinesTable lines={doc.lines} ar={ar} decimals={settings(state).decimals} />}
    </div>
  );
}

function Invoice(props: Props) {
  const { state, tcode } = props;
  const sale = tcode === "FB70";
  const kind = sale ? "customer" : "vendor";
  const ar = useLang().lang === "ar";
  // Draft survives pack switch/reload (per tcode+country); cleared on post.
  const draftKey = `sap-draft:${tcode}:${state.country}`;
  const [draft] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(draftKey) ?? "null");
    } catch {
      return null;
    }
  });
  const partyOptions = parties(state, kind);
  const [partyId, setParty] = useState(
    partyOptions.some((x) => x.id === draft?.partyId) ? draft.partyId : partyOptions[0].id,
  );
  const [postingDate, setDate] = useState(draft?.postingDate || today);
  const [invoiceDate, setInvoice] = useState(draft?.invoiceDate || today);
  const [reference, setReference] = useState(draft?.reference ?? "");
  const [gross, setGross] = useState(draft?.gross ?? "");
  const [due, setDue] = useState(draft?.due ?? "");
  const [text, setText] = useState(draft?.text ?? "");
  const vat = sale ? "2050" : "1150";
  const cfg = settings(state);
  const blank = {
    account: sale ? "4010" : "6020",
    amount: "",
    text: "",
    taxCode: sale ? cfg.output : cfg.input,
    costCenter: sale ? "" : "1000",
  };
  const [items, setItems] = useState<(typeof blank)[]>(() =>
    sanitizeInvoiceDraftItems(draft?.items, {
      validAccounts: Object.keys(ACCOUNTS),
      validTaxCodes: taxChoices(state, sale ? "output" : "input").map((t) => t.code),
      blank,
    }),
  );
  function clearDraft() {
    try {
      sessionStorage.removeItem(draftKey);
    } catch {
      /* ignore */
    }
    setParty(partyOptions[0].id);
    setDate(today);
    setInvoice(today);
    setReference("");
    setGross("");
    setDue("");
    setText("");
    setItems([blank]);
  }
  useEffect(() => {
    try {
      sessionStorage.setItem(
        draftKey,
        JSON.stringify({ partyId, postingDate, invoiceDate, reference, gross, due, text, items }),
      );
    } catch {
      /* best-effort */
    }
  }, [draftKey, partyId, postingDate, invoiceDate, reference, gross, due, text, items]);
  const manual = items.some((i) => i.account === vat);
  const accounts = Object.values(ACCOUNTS).filter((a) =>
    a.code === vat
      ? cfg.vatInForce
      : sale
        ? a.type === "revenue"
        : a.type === "expense" || a.code === "1500",
  );
  function run() {
    return postInvoice(state, kind, {
      partyId,
      reference,
      invoiceDate,
      postingDate,
      grossCents: money(gross, state),
      dueDate: due || undefined,
      headerText: text,
      items: items.map(({ amount, ...i }) => ({
        ...i,
        amountCents: money(amount, state),
        taxCode: i.account === vat ? undefined : i.taxCode,
      })),
    });
  }
  return (
    <Transaction
      {...props}
      run={run}
      onPosted={() => {
        try {
          sessionStorage.removeItem(draftKey);
        } catch {
          /* ignore */
        }
      }}
    >
      <SapPanel title={sale ? "DR · 1100" : "KR · 2010"}>
        <div className={grid}>
          <Partner {...{ state, kind }} value={partyId} set={setParty} />
          <Field
            label={ar ? "تاريخ الفاتورة" : "Invoice Date"}
            type="date"
            value={invoiceDate}
            set={setInvoice}
          />
          <Field
            label={ar ? "تاريخ الترحيل" : "Posting Date"}
            type="date"
            value={postingDate}
            set={setDate}
          />
          <Field label={ar ? "المرجع" : "Reference"} value={reference} set={setReference} />
          <Field
            label={(ar ? "الإجمالي" : "Gross") + " · " + cfg.currency}
            value={gross}
            set={setGross}
          />
          <Field
            label={ar ? "تاريخ الاستحقاق (اختياري)" : "Due Date (optional)"}
            value={due}
            set={setDue}
            type="date"
          />
          <Field label={ar ? "نص المستند" : "Header Text"} value={text} set={setText} />
        </div>
      </SapPanel>
      <SapPanel title={ar ? "بنود الأستاذ" : "G/L items"}>
        {items.map((item, index) => {
          const patch = (patch: Partial<typeof item>) =>
            setItems(items.map((v, i) => (i === index ? { ...v, ...patch } : v)));
          return (
            <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6 mb-3 items-end" key={index}>
              <Choice
                label={ar ? "الحساب" : "G/L Account"}
                value={item.account}
                set={(account) => patch({ account })}
              >
                {accounts.map((a) => (
                  <option key={a.code} value={a.code}>
                    {a.code} {a.name}
                  </option>
                ))}
              </Choice>
              <Field
                label={ar ? "المبلغ" : "Amount"}
                value={item.amount}
                set={(amount) => patch({ amount })}
              />
              {item.account !== vat && (
                <Tax
                  state={state}
                  sale={sale}
                  value={item.taxCode}
                  set={(taxCode) => patch({ taxCode })}
                />
              )}
              <Field
                label={ar ? "مركز التكلفة" : "Cost Center"}
                value={item.costCenter}
                set={(costCenter) => patch({ costCenter })}
              />
              <Field
                label={ar ? "النص" : "Text"}
                value={item.text}
                set={(text) => patch({ text })}
              />
              <SapBtn
                disabled={items.length === 1}
                onClick={() => setItems(items.filter((_, i) => i !== index))}
              >
                {ar ? "حذف" : "Delete"}
              </SapBtn>
            </div>
          );
        })}
        <SapBtn onClick={() => setItems([...items, blank])}>{ar ? "+ بند" : "+ Line item"}</SapBtn>
        <span className="ms-3">
          <SapBtn onClick={clearDraft}>{ar ? "مسح المسودة فقط" : "Clear draft only"}</SapBtn>
        </span>
        {manual && (
          <span className="ms-3">
            {ar
              ? "سطر الضريبة اليدوي يحل محل الاحتساب الآلي"
              : "Manual VAT overrides automatic tax"}
          </span>
        )}
      </SapPanel>
    </Transaction>
  );
}

function Order(props: Props) {
  const { state, tcode } = props;
  const ar = useLang().lang === "ar";
  const sale = tcode === "VA01";
  const kind = sale ? "customer" : "vendor";
  const cfg = settings(state);
  const [party, setParty] = useState(parties(state, kind)[0].id);
  const [date, setDate] = useState(today);
  const [deliveryDate, setDelivery] = useState(today);
  const [notes, setNotes] = useState("");
  const blank = {
    material: sale ? (state.purchaseOrders[0]?.material ?? "") : "",
    quantity: "1",
    price: "",
    taxCode: sale ? cfg.output : cfg.input,
  };
  const [items, setItems] = useState([blank]);
  function total() {
    try {
      return fmt(
        items.reduce((s, i) => s + units(i.quantity) * money(i.price, state), 0),
        cfg.decimals,
      );
    } catch {
      return "—";
    }
  }
  const materials = new Map(
    SAP_MATERIALS.filter((m) => m.gl_code === "1200").map((m) => [m.code, m.en]),
  );
  for (const po of state.purchaseOrders)
    if (!materials.has(po.material)) materials.set(po.material, po.material);
  function run() {
    const lines = items.map((i) => ({
      material: i.material,
      quantity: units(i.quantity),
      unitPriceCents: money(i.price, state),
      taxCode: i.taxCode,
    }));
    if (!sale)
      return createPurchaseOrderItems(
        state,
        { vendorId: party, poDate: date, deliveryDate, notes },
        lines,
      );
    const r = createSalesOrder(state, {
      ...lines[0],
      orderDate: date,
      customerId: party,
      customerReference: notes,
      deliveryDate,
    });
    return { state: r.state, number: r.order.orderNumber };
  }
  return (
    <Transaction {...props} run={run}>
      <SapPanel
        title={sale ? "OR · Sales area 1000 / 10 / 00" : "NB · Purchasing org. 1000 · Plant 1000"}
      >
        <div className={grid}>
          <Partner state={state} kind={kind} value={party} set={setParty} />
          <Field label={ar ? "تاريخ الطلب" : "Order Date"} type="date" value={date} set={setDate} />
          <Field
            label={ar ? "تاريخ التسليم" : "Delivery Date"}
            type="date"
            value={deliveryDate}
            set={setDelivery}
          />
          <Field
            label={sale ? (ar ? "طلب العميل" : "Customer PO") : ar ? "ملاحظات" : "Notes"}
            value={notes}
            set={setNotes}
          />
        </div>
      </SapPanel>
      <SapPanel title={ar ? "بنود الطلب" : "Item overview"}>
        <datalist id="materials">
          {Array.from(materials, ([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </datalist>
        {items.map((item, index) => {
          const patch = (patch: Partial<typeof item>) =>
            setItems(items.map((v, i) => (i === index ? { ...v, ...patch } : v)));
          return (
            <div key={index} className="border-b pb-3 mb-3">
              <div className={grid}>
                <Field
                  label={ar ? "المادة" : "Material"}
                  list="materials"
                  value={item.material}
                  set={(material) => {
                    const m = SAP_MATERIALS.find((m) => m.code === material);
                    patch(m && !sale ? { material, price: String(m.unit_price) } : { material });
                  }}
                />
                <Field
                  label={ar ? "الكمية (وحدة)" : "Quantity (EA)"}
                  value={item.quantity}
                  set={(quantity) => patch({ quantity })}
                />
                <Field
                  label={(ar ? "سعر الوحدة" : "Net Price") + " · " + cfg.currency}
                  value={item.price}
                  set={(price) => patch({ price })}
                />
                <Tax
                  state={state}
                  sale={sale}
                  value={item.taxCode}
                  set={(taxCode) => patch({ taxCode })}
                />
              </div>
              <p className="my-2">
                {materials.get(item.material)} · {ar ? "المخزون" : "Stock"}{" "}
                {stock(state, item.material).quantity} EA
              </p>
              {items.length > 1 && (
                <SapBtn onClick={() => setItems(items.filter((_, i) => i !== index))}>
                  {ar ? "حذف" : "Delete"}
                </SapBtn>
              )}
            </div>
          );
        })}
        <p className="mb-2 font-bold">
          {ar ? "صافي الطلب" : "Net order value"} · {total()} {cfg.currency}
        </p>
        {!sale && (
          <SapBtn onClick={() => setItems([...items, blank])}>
            {ar ? "+ بند" : "+ Line item"}
          </SapBtn>
        )}
      </SapPanel>
      <SapPanel title={ar ? "أحدث الطلبات" : "Recent orders"}>
        {sale
          ? state.salesOrders?.slice(-5).map((o) => (
              <p key={o.orderNumber}>
                {o.orderNumber} · {o.customerId} · {o.material} × {o.quantity}
              </p>
            ))
          : state.purchaseOrders.slice(-5).map((o) => (
              <p key={o.poNumber}>
                {o.poNumber} · {o.vendorId} · {o.material} × {o.quantity} ·{" "}
                {fmt(o.quantity * o.unitPriceCents, cfg.decimals)} {cfg.currency}
              </p>
            ))}
      </SapPanel>
    </Transaction>
  );
}

function Purchasing(props: Props) {
  const { state, tcode } = props;
  const miro = tcode === "MIRO";
  const ar = useLang().lang === "ar";
  const cfg = settings(state);
  const amount = (n: number) => fmt(n, cfg.decimals);
  const orders = state.purchaseOrders;
  const open = (p: (typeof orders)[number]) =>
    miro ? p.receivedQty - p.invoicedQty : p.quantity - p.receivedQty;
  const first = [...orders].reverse().find((o) => open(o) > 0) ?? orders[0];
  const [poNumber, setPO] = useState(first.poNumber);
  const po = orders.find((o) => o.poNumber === poNumber)!;
  const [qty, setQty] = useState(String(open(first)));
  const [price, setPrice] = useState(String(first.unitPriceCents / cfg.factor));
  const [taxCode, setTax] = useState(first.taxCode);
  const [postingDate, setDate] = useState(today);
  const [invoiceDate, setInvoice] = useState(today);
  const [reference, setReference] = useState("");
  const [gross, setGross] = useState("");
  const [ok, setOk] = useState(false);

  const input = () => ({
    poNumber,
    postingDate,
    invoiceDate,
    quantity: units(qty),
    unitPriceCents: money(price, state),
    taxCode,
    reference,
  });
  function run() {
    if (miro) return postMiro(state, { ...input(), grossCents: money(gross, state) });
    if (!ok || !reference.trim())
      throw new Error(ar ? "أدخل إذن التسليم وأكد البند" : "Enter delivery note and mark Item OK");
    return postGoodsReceipt(state, {
      poNumber,
      postingDate,
      quantity: units(qty),
      deliveryNote: reference,
    });
  }
  function preview() {
    try {
      return miroMatch(state, input());
    } catch {
      return null;
    }
  }
  const match = miro ? preview() : null;
  return (
    <Transaction {...props} run={run}>
      <SapPanel
        title={
          miro
            ? "RE · GR-based invoice verification"
            : "WE · 101 · Goods receipt for PO · 1000 / 0001"
        }
      >
        <div className={grid}>
          <Choice
            label={ar ? "أمر الشراء / البند" : "Purchase Order / Item"}
            value={poNumber}
            set={(value) => {
              const p = orders.find((o) => o.poNumber === value)!;
              setPO(value);
              setPrice(String(p.unitPriceCents / cfg.factor));
              setQty(String(open(p)));
              setTax(p.taxCode);
              setOk(false);
              setGross("");
            }}
          >
            {orders.map((o) => (
              <option key={o.poNumber} value={o.poNumber}>
                {o.poNumber} · {o.material} · {ar ? "متبقٍ" : "Open"} {open(o)} EA
              </option>
            ))}
          </Choice>
          <Field
            label={ar ? "تاريخ الترحيل" : "Posting Date"}
            type="date"
            value={postingDate}
            set={setDate}
          />
          <Field
            label={miro ? (ar ? "المرجع" : "Reference") : ar ? "إذن التسليم" : "Delivery Note"}
            value={reference}
            set={setReference}
          />
          <Field label={ar ? "الكمية" : "Quantity"} value={qty} set={setQty} />
          {miro && (
            <>
              <Field
                label={ar ? "تاريخ الفاتورة" : "Invoice Date"}
                type="date"
                value={invoiceDate}
                set={setInvoice}
              />
              <Field
                label={ar ? "سعر الوحدة بالفاتورة" : "Invoiced Unit Price"}
                value={price}
                set={setPrice}
              />
              <Tax state={state} sale={false} value={taxCode} set={setTax} />
              <Field
                label={(ar ? "الإجمالي" : "Gross") + " · " + cfg.currency}
                value={gross}
                set={setGross}
              />
            </>
          )}
        </div>
      </SapPanel>
      <SapPanel title={po.vendorId + " · " + po.material}>
        <p>
          {ar ? "المطلوب / المستلم / المفوتر" : "Ordered / Received / Invoiced"} · {po.quantity} /{" "}
          {po.receivedQty} / {po.invoicedQty} EA · {ar ? "سعر الطلب" : "PO price"}{" "}
          {amount(po.unitPriceCents)}
        </p>
        <p className="my-2">
          GR · {po.grDocNumbers.join(", ") || "—"} · RE · {po.invoiceDocNumbers.join(", ") || "—"}
        </p>
        {!miro && (
          <label>
            <input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} />{" "}
            {ar ? "البند مطابق" : "Item OK"}
          </label>
        )}
        {match && (
          <div className="space-y-2">
            <p>
              GR/IR · {amount(match.expectedNetCents)} · {ar ? "صافي الفاتورة" : "Invoice net"}{" "}
              {amount(match.invoicedNetCents)} · {ar ? "فرق السعر" : "Variance"}{" "}
              {amount(match.varianceCents)}
            </p>
            <p>
              VAT · {amount(match.taxCents)} · {ar ? "الإجمالي المحسوب" : "Calculated gross"}{" "}
              <b>{amount(match.grossCents)}</b>
            </p>
            {match.warnings.map((w) => (
              <SapStatusStrip key={w} tone="warning">
                {w}
              </SapStatusStrip>
            ))}
          </div>
        )}
      </SapPanel>
    </Transaction>
  );
}

function Shipping(props: Props) {
  const { state, tcode } = props;
  const ar = useLang().lang === "ar";
  const billing = tcode === "VF01";
  const deliveries = state.deliveries ?? [];
  const orders = state.salesOrders ?? [];
  const choices = billing
    ? deliveries.filter((d) => !d.billingDocNumber).map((d) => d.deliveryNumber)
    : orders.filter((o) => undelivered(state, o) > 0).map((o) => o.orderNumber);
  const [selected, setSelected] = useState(choices.at(-1) ?? "");
  const delivery = billing ? deliveries.find((d) => d.deliveryNumber === selected) : undefined;
  const order = orders.find((o) => o.orderNumber === (billing ? delivery?.orderNumber : selected));
  const [date, setDate] = useState(today);
  const [qty, setQty] = useState(order ? String(undelivered(state, order)) : "");
  const [picked, setPicked] = useState("");
  const [shippingPoint, setPoint] = useState("1000");
  function run() {
    if (billing) return postBilling(state, selected, date);
    const result = postDelivery(state, {
      orderNumber: selected,
      quantity: units(qty),
      picked: units(picked),
      postingDate: date,
      shippingPoint,
    });
    return { ...result, number: result.delivery.deliveryNumber };
  }
  if (!order)
    return (
      <SapStatusStrip tone="info">
        {ar ? "لا توجد مراجع مفتوحة" : "No open references"} ·{" "}
        <Link className="underline" to={billing ? "/erp-sap/vl01n" : "/erp-sap/va01"}>
          {billing ? "VL01N" : "VA01"}
        </Link>
      </SapStatusStrip>
    );
  return (
    <Transaction {...props} run={run}>
      <SapPanel title={billing ? "F2 · Delivery-related billing" : "LF · 601 · Goods issue"}>
        <div className={grid}>
          <Choice
            label={billing ? (ar ? "التسليم" : "Delivery") : ar ? "أمر البيع" : "Sales Order"}
            value={selected}
            set={(v) => {
              setSelected(v);
              setPicked("");
              if (!billing)
                setQty(String(undelivered(state, orders.find((o) => o.orderNumber === v)!)));
            }}
          >
            {[...new Set([selected, ...choices])].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </Choice>
          <Field
            label={
              billing
                ? ar
                  ? "تاريخ الفوترة"
                  : "Billing Date"
                : ar
                  ? "تاريخ الصرف"
                  : "Goods Issue Date"
            }
            type="date"
            value={date}
            set={setDate}
          />
          {!billing && (
            <>
              <Field
                label={ar ? "نقطة الشحن" : "Shipping Point"}
                value={shippingPoint}
                set={setPoint}
              />
              <Field label={ar ? "كمية التسليم" : "Delivery Quantity"} value={qty} set={setQty} />
              <Field
                label={ar ? "الكمية المجهزة" : "Picked Quantity"}
                value={picked}
                set={setPicked}
              />
            </>
          )}
        </div>
      </SapPanel>
      <SapPanel title={order.customerId + " · " + order.customerReference}>
        <p>
          SO {order.orderNumber} · {order.material} · {order.quantity} EA · {order.taxCode} ·{" "}
          {fmt(order.unitPriceCents, settings(state).decimals)} {settings(state).currency} / EA
        </p>
        <p>
          {delivery
            ? "WL " + delivery.issueDocNumber + " · " + delivery.quantity + " EA"
            : (ar ? "المتبقي / المخزون" : "Open / Stock") +
              " · " +
              undelivered(state, order) +
              " / " +
              stock(state, order.material).quantity}
        </p>
      </SapPanel>
    </Transaction>
  );
}

function Payment(props: Props) {
  const { state, tcode } = props;
  const ar = useLang().lang === "ar";
  const vendor = tcode === "F-53";
  const kind = vendor ? "vendor" : "customer";
  const cfg = settings(state);
  const amount = (n: number) => fmt(n, cfg.decimals);
  const all = openItems(state, { status: "open" }).filter((i) =>
    vendor ? i.vendorId && i.dc === "C" : i.customerId && i.dc === "D",
  );
  const [partyId, setParty] = useState(
    (vendor ? all[0]?.vendorId : all[0]?.customerId) ?? parties(state, kind)[0].id,
  );
  const [postingDate, setDate] = useState(today);
  const [documentDate, setDoc] = useState(today);
  const [bankAccount, setBank] = useState("1020");
  const [value, setValue] = useState("");
  const [reference, setReference] = useState("");
  const [documents, setDocuments] = useState<string[]>([]);
  const items = all.filter((i) => (vendor ? i.vendorId : i.customerId) === partyId);
  const assigned = items
    .filter((i) => documents.includes(i.docNumber))
    .reduce((s, i) => s + i.amountCents, 0);
  function difference() {
    try {
      return amount((value ? money(value, state) : 0) - assigned);
    } catch {
      return "—";
    }
  }
  return (
    <Transaction
      {...props}
      run={() =>
        postPayment(state, kind, {
          partyId,
          postingDate,
          documentDate,
          reference,
          bankAccount,
          amountCents: money(value, state),
          documents,
        })
      }
    >
      <SapPanel title={vendor ? "KZ · 2010" : "DZ · 1100"}>
        <div className={grid}>
          <Partner
            state={state}
            kind={kind}
            value={partyId}
            set={(v) => {
              setParty(v);
              setDocuments([]);
            }}
          />
          <Field
            label={ar ? "تاريخ المستند" : "Document Date"}
            value={documentDate}
            set={setDoc}
            type="date"
          />
          <Field
            label={ar ? "تاريخ الترحيل" : "Posting Date"}
            value={postingDate}
            set={setDate}
            type="date"
          />
          <Field label={ar ? "المرجع" : "Reference"} value={reference} set={setReference} />
          <Choice label={ar ? "البنك" : "Bank Account"} value={bankAccount} set={setBank}>
            <option value="1020">1020 · Bank</option>
            <option value="1015">1015 · Clearing</option>
          </Choice>
          <Field
            label={(ar ? "المبلغ" : "Amount") + " · " + cfg.currency}
            value={value}
            set={setValue}
          />
        </div>
      </SapPanel>
      <SapPanel title={ar ? "اختيار البنود المفتوحة" : "Process open items"}>
        {items.map((i) => (
          <label className="flex flex-wrap gap-3 py-2 border-b" key={i.docNumber}>
            <input
              type="checkbox"
              disabled={!!i.paymentBlock}
              checked={documents.includes(i.docNumber)}
              onChange={(e) =>
                setDocuments(
                  e.target.checked
                    ? [...documents, i.docNumber]
                    : documents.filter((n) => n !== i.docNumber),
                )
              }
            />
            <span>
              {i.docType} {i.docNumber}
            </span>
            <span>{i.reference}</span>
            <span>
              {ar ? "الاستحقاق" : "Due"} {i.dueDate}
            </span>
            {i.paymentBlock && <b>MRBR · {i.paymentBlock}</b>}
            <b className="ms-auto">{amount(i.amountCents)}</b>
          </label>
        ))}
        {!items.length && <p>{ar ? "لا بنود مفتوحة" : "No open items"}</p>}
        <p className="mt-3">
          {ar ? "المخصص" : "Assigned"} · {amount(assigned)} · {ar ? "غير مخصص" : "Unassigned"} ·{" "}
          <b>{difference()}</b>
        </p>
      </SapPanel>
    </Transaction>
  );
}
export function SapForms(props: Props) {
  switch (props.tcode) {
    case "FB60":
    case "FB70":
      return <Invoice {...props} />;
    case "ME21N":
    case "VA01":
      return <Order {...props} />;
    case "MIGO":
    case "MIRO":
      return <Purchasing {...props} />;
    case "VL01N":
    case "VF01":
      return <Shipping {...props} />;
    case "F-28":
    case "F-53":
      return <Payment {...props} />;
    default:
      throw new Error("Unknown transaction");
  }
}
