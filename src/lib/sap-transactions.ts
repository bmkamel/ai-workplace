import {
  ACCOUNTS,
  PostingError,
  addDays,
  checkDate,
  clearLine,
  generateTaxLines,
  partyFor,
  positive,
  postDocument,
  taxFor,
  type PostingLineInput,
  type SalesOrder,
  type SapState,
  type SapDocument,
  type Delivery,
} from "./sap-posting";

type Invoice = {
  partyId: string;
  reference: string;
  invoiceDate: string;
  postingDate: string;
  grossCents: number;
  dueDate?: string;
  headerText?: string;
  items: Pick<PostingLineInput, "account" | "amountCents" | "taxCode" | "costCenter" | "text">[];
};
export function postInvoice(
  state: SapState,
  kind: "vendor" | "customer",
  input: Invoice,
  source?: SapDocument["source"],
) {
  const vendor = kind === "vendor";
  const party = partyFor(state, kind, input.partyId);
  checkDate(input.invoiceDate, "invoice date");
  if (!input.reference.trim()) throw new PostingError("Invoice reference is required");
  const vat = vendor ? "1150" : "2050";
  if (!input.items.some((i) => i.account !== vat))
    throw new PostingError("Invoice requires a net amount");
  const lines: PostingLineInput[] = input.items.map((item) => {
    const acct = ACCOUNTS[item.account];
    if (
      !acct ||
      acct.reconciliation ||
      (item.account !== vat &&
        !(vendor ? acct.type === "expense" || acct.code === "1500" : acct.type === "revenue"))
    )
      throw new PostingError("Invalid invoice account " + item.account);
    if (item.account !== vat && !item.taxCode)
      throw new PostingError("Select a tax code or zero rate");
    if (item.account === vat && item.taxCode) throw new PostingError("Do not tax a VAT line");
    return { ...item, dc: vendor ? "D" : "C" };
  });
  const dueDate = input.dueDate ?? addDays(input.invoiceDate, party.paymentTermsDays);
  if (dueDate < input.invoiceDate) throw new PostingError("Due date precedes invoice");
  const reconciliation: PostingLineInput = {
    kind,
    account: vendor ? "2010" : "1100",
    dc: vendor ? "C" : "D",
    dueDate,
    amountCents: input.grossCents,
    text: party.name,
    ...(vendor ? { vendorId: party.id } : { customerId: party.id }),
  };
  const expanded = generateTaxLines(lines, state);
  return postDocument(state, {
    docType: vendor ? "KR" : source?.deliveryNumber ? "RV" : "DR",
    postingDate: input.postingDate,
    documentDate: input.invoiceDate,
    reference: input.reference.trim(),
    headerText: input.headerText,
    source,
    lines: vendor ? [...expanded, reconciliation] : [reconciliation, ...expanded],
  });
}

// F-53 and F-28 clear precisely the selected lines. A difference requires
// correction, never an implicit write-off or a silent partial clearing.
export function postPayment(
  state: SapState,
  kind: "vendor" | "customer",
  input: {
    partyId: string;
    postingDate: string;
    documentDate: string;
    amountCents: number;
    reference: string;
    bankAccount: string;
    documents: string[];
  },
) {
  const vendor = kind === "vendor";
  const party = partyFor(state, kind, input.partyId);
  if (!["1020", "1015"].includes(input.bankAccount))
    throw new PostingError("Select a bank account");
  const selected = new Set(input.documents);
  if (!selected.size || selected.size !== input.documents.length)
    throw new PostingError("Select distinct open items");
  let total = 0;
  for (const number of selected) {
    const doc = state.documents.find((d) => d.docNumber === number);
    if (!doc || doc.status !== "posted" || doc.postingDate > input.postingDate)
      throw new PostingError("Invalid document on payment date");
    if (doc.paymentBlock) throw new PostingError("Payment blocked — review in MRBR");
    const items = doc.lines.filter(
      (l) => l.kind === kind && (vendor ? l.vendorId : l.customerId) === party.id,
    );
    if (
      items.length !== 1 ||
      !items[0].openItem ||
      items[0].cleared ||
      items[0].dc !== (vendor ? "C" : "D")
    )
      throw new PostingError("Item already cleared or wrong business partner");
    total += items[0].amountCents;
  }
  if (input.amountCents !== total) throw new PostingError("Unassigned amount must be zero");
  const result = postDocument(state, {
    docType: vendor ? "KZ" : "DZ",
    postingDate: input.postingDate,
    documentDate: input.documentDate,
    reference: input.reference,
    headerText: party.name,
    lines: [
      {
        kind,
        account: vendor ? "2010" : "1100",
        dc: vendor ? "D" : "C",
        amountCents: total,
        ...(vendor ? { vendorId: party.id } : { customerId: party.id }),
      },
      {
        account: input.bankAccount,
        dc: vendor ? "C" : "D",
        amountCents: total,
        text: input.reference,
      },
    ],
  });
  selected.add(result.document.docNumber);
  for (const doc of result.state.documents) {
    if (!selected.has(doc.docNumber)) continue;
    for (const line of doc.lines)
      if (line.kind === kind && (vendor ? line.vendorId : line.customerId) === party.id)
        clearLine(line, result.document);
  }
  return result;
}

export function createSalesOrder(state: SapState, input: Omit<SalesOrder, "orderNumber">) {
  partyFor(state, "customer", input.customerId);
  checkDate(input.orderDate, "order date");
  checkDate(input.deliveryDate, "requested delivery date");
  if (input.deliveryDate < input.orderDate) throw new PostingError("Delivery precedes order");
  if (!input.material.trim() || !input.customerReference.trim())
    throw new PostingError("Enter material and customer PO");
  positive(input.quantity, "Order quantity");
  positive(input.unitPriceCents, "Sales price");
  positive(input.quantity * input.unitPriceCents, "Order value");
  taxFor(state, input.taxCode, "output");
  const orders = state.salesOrders ?? [];
  if (
    orders.some(
      (o) =>
        o.customerId === input.customerId && o.customerReference === input.customerReference.trim(),
    )
  )
    throw new PostingError("Duplicate customer PO");
  const order = {
    ...input,
    material: input.material.trim(),
    customerReference: input.customerReference.trim(),
    orderNumber: String(100000000 + orders.length + 1),
  };
  return { state: { ...state, salesOrders: [...orders, order] }, order };
}

// Moving-average inventory by material. Keep the residual rounding unit
// in stock until the last issue so the subledger always ties to 1200.
export function stock(state: SapState, material: string) {
  let quantity = 0,
    value = 0,
    lastDate = "";
  const keys = new Set(
    state.purchaseOrders.filter((p) => p.material === material).map((p) => p.poNumber),
  );
  const orders = new Set(
    state.salesOrders?.filter((o) => o.material === material).map((o) => o.orderNumber),
  );
  for (const d of state.documents) {
    if (d.status !== "posted" || !d.source?.quantity) continue;
    const receipt = d.docType === "WE" && keys.has(d.source.poNumber ?? "");
    const issue = d.docType === "WL" && orders.has(d.source.orderNumber ?? "");
    if (!receipt && !issue) continue;
    const sign = receipt ? 1 : -1;
    quantity += sign * d.source.quantity;
    value += sign * d.lines.find((l) => l.account === "1200")!.amountCents;
    if (d.postingDate > lastDate) lastDate = d.postingDate;
  }
  return { quantity, value, lastDate };
}
export function undelivered(state: SapState, order: SalesOrder) {
  return (
    order.quantity -
    (state.deliveries ?? [])
      .filter((d) => d.orderNumber === order.orderNumber)
      .reduce((s, d) => s + d.quantity, 0)
  );
}
export function postDelivery(
  state: SapState,
  input: {
    orderNumber: string;
    postingDate: string;
    quantity: number;
    picked: number;
    shippingPoint: string;
  },
) {
  const order = state.salesOrders?.find((o) => o.orderNumber === input.orderNumber);
  if (!order) throw new PostingError("Sales order not found");
  if (input.shippingPoint !== "1000") throw new PostingError("Unknown shipping point");
  if (input.postingDate < order.orderDate) throw new PostingError("Goods issue precedes order");
  positive(input.quantity, "Delivery quantity");
  if (input.quantity !== input.picked)
    throw new PostingError("Complete picking before goods issue");
  if (input.quantity > undelivered(state, order))
    throw new PostingError("Delivery exceeds open order quantity");
  const inventory = stock(state, order.material);
  if (input.quantity > inventory.quantity)
    throw new PostingError("Insufficient stock — check MIGO");
  if (input.postingDate < inventory.lastDate)
    throw new PostingError("Goods issue precedes latest stock movement");
  const cost = Number(
    (BigInt(inventory.value) * BigInt(input.quantity) +
      BigInt(Math.floor(inventory.quantity / 2))) /
      BigInt(inventory.quantity),
  );
  const deliveryNumber = String(80000000 + (state.deliveries?.length ?? 0) + 1);
  const result = postDocument(state, {
    docType: "WL",
    postingDate: input.postingDate,
    reference: deliveryNumber,
    headerText: order.material,
    source: { orderNumber: order.orderNumber, deliveryNumber, quantity: input.quantity },
    lines: [
      { account: "5010", dc: "D", amountCents: cost, costCenter: "1000", text: order.material },
      { account: "1200", dc: "C", amountCents: cost, text: order.material },
    ],
  });
  const delivery: Delivery = {
    deliveryNumber,
    orderNumber: order.orderNumber,
    postingDate: input.postingDate,
    quantity: input.quantity,
    issueDocNumber: result.document.docNumber,
  };
  (result.state.deliveries ??= []).push(delivery);
  return { ...result, delivery };
}

export function postBilling(state: SapState, deliveryNumber: string, billingDate: string) {
  const delivery = state.deliveries?.find((d) => d.deliveryNumber === deliveryNumber);
  if (!delivery || delivery.billingDocNumber)
    throw new PostingError("Delivery missing or already billed");
  if (billingDate < delivery.postingDate) throw new PostingError("Billing precedes goods issue");
  const order = state.salesOrders?.find((o) => o.orderNumber === delivery.orderNumber);
  if (!order) throw new PostingError("Missing sales order");
  const item = {
    account: "4010",
    amountCents: order.unitPriceCents * delivery.quantity,
    taxCode: order.taxCode,
    text: order.material,
  };
  const grossCents = generateTaxLines([{ ...item, dc: "C" }], state).reduce(
    (s, l) => s + l.amountCents,
    0,
  );
  const result = postInvoice(
    state,
    "customer",
    {
      partyId: order.customerId,
      postingDate: billingDate,
      invoiceDate: billingDate,
      items: [item],
      reference: deliveryNumber,
      grossCents,
      headerText: "F2 · " + order.customerReference,
    },
    { orderNumber: order.orderNumber, deliveryNumber, quantity: delivery.quantity },
  );
  result.state.deliveries!.find((d) => d.deliveryNumber === deliveryNumber)!.billingDocNumber =
    result.document.docNumber;
  return result;
}
