import {
  createSeedState,
  settings,
  SEED_CUSTOMERS,
  SEED_VENDORS,
  type Party,
  type SapState,
} from "./sap-posting";

/** Resolve the simulation country: explicit session choice wins only when it
 * is an accessible pack; otherwise the learner's primary country. */
export function resolveSapCountry(
  sessionChoice: string | null | undefined,
  primary: string | null | undefined,
  accessibleCodes: string[],
): string | null {
  const codes = accessibleCodes.map((c) => c.toUpperCase());
  const pick = (v: string | null | undefined) =>
    v && codes.includes(v.trim().toUpperCase()) ? v.trim().toUpperCase() : null;
  return pick(sessionChoice) ?? pick(primary) ?? codes[0] ?? null;
}

export type ParsedSapLedger = { state: SapState; repaired: boolean; reason?: string };

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const isValidLine = (l: unknown): l is Record<string, unknown> =>
  isRecord(l) &&
  typeof l.account === "string" &&
  (l.dc === "D" || l.dc === "C") &&
  typeof l.amountCents === "number" &&
  Number.isSafeInteger(l.amountCents) &&
  l.amountCents > 0;

/**
 * Parse a stored training ledger for `country`, repairing instead of
 * dead-ending the learner on an error screen:
 * - corrupt JSON / non-object -> fresh seed for the requested country;
 * - country mismatch (a ledger written under another country's key, e.g.
 *   after a botched switch) -> seed for the requested country; the other
 *   country's own key is untouched, so nothing is lost there;
 * - missing/extra fields -> valid documents, orders, periods and counters
 *   are preserved, defaults filled for the rest;
 * - stored seed documents written while a pack had no tax code (VAT line
 *   generated at the shared "Vundefined" 23% rate, party gross at the local
 *   rate, so the document is unbalanced) are MIGRATED: the VAT line is
 *   recomputed at this country's rate and the party line reset to
 *   net+VAT, preserving the document instead of dropping it. Dropping
 *   both seed documents left an empty ledger with no parties, which
 *   crashed FB60 and made the recover button a no-op (MA/GB/DE/TN live,
 *   2026-12-19). Other unbalanced/corrupt documents are dropped, foreign
 *   tax codes are remapped, an emptied document/order list is reseeded,
 *   and parties referenced by surviving documents/orders but missing
 *   from master data are restored as local training parties.
 */
export function parseSapLedger(raw: string | null, country: string): ParsedSapLedger {
  if (raw === null) return { state: createSeedState(undefined, country), repaired: false };
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { state: createSeedState(undefined, country), repaired: true, reason: "corrupt" };
  }
  if (!isRecord(data))
    return { state: createSeedState(undefined, country), repaired: true, reason: "corrupt" };
  if (typeof data.country === "string" && data.country.toUpperCase() !== country.toUpperCase())
    return {
      state: createSeedState(undefined, country),
      repaired: true,
      reason: "country-mismatch",
    };
  const seed = createSeedState(undefined, country);
  const cfg = settings({ country });
  const validInput = new Set(["V0", cfg.input]);
  const validOutput = new Set(["A0", cfg.output]);
  let sanitized = false;
  const remapTax = (code: unknown, direction: "input" | "output"): string | undefined => {
    if (typeof code !== "string" || !code) return undefined;
    const valid = direction === "input" ? validInput : validOutput;
    if (valid.has(code)) return code;
    sanitized = true;
    return direction === "input" ? cfg.input : cfg.output;
  };

  // Migrate a stored document whose tax was generated under a foreign /
  // undefined tax code: recompute the generated VAT line at the local rate
  // from the taxable base lines and reset the single party line to the
  // balancing gross. Returns null when the shape is not safely migratable.
  const migrateTaxDocument = (d: Record<string, unknown>): Record<string, unknown> | null => {
    const lines = d.lines as Record<string, unknown>[];
    if (lines.length < 2 || !lines.every(isValidLine)) return null;
    const vatLines = lines.filter(
      (l) => (l.account === "1150" || l.account === "2050") && l.taxGenerated === true,
    );
    const partyLines = lines.filter((l) => l.kind === "vendor" || l.kind === "customer");
    const baseLines = lines.filter(
      (l) =>
        typeof l.taxCode === "string" &&
        l.account !== "1150" &&
        l.account !== "2050" &&
        l.kind !== "vendor" &&
        l.kind !== "customer",
    );
    if (vatLines.length !== 1 || partyLines.length !== 1 || !baseLines.length) return null;
    const foreign = baseLines.some((l) => {
      const valid = l.dc === "D" ? validInput : validOutput;
      return !valid.has(l.taxCode as string);
    });
    const seedDoc = d.reference === "INV-RENT-001" || d.reference === "INV-SALE-001";
    if (!foreign && !seedDoc) return null;
    const vatLine = vatLines[0];
    const partyLine = partyLines[0];
    const base = baseLines.reduce((sum, l) => sum + (l.amountCents as number), 0);
    const vat = cfg.vatInForce ? Math.round((base * cfg.vatRatePercent) / 100) : 0;
    const others = lines.filter((l) => l !== vatLine && l !== partyLine);
    const otherDebit = others
      .filter((l) => l.dc === "D")
      .reduce((sum, l) => sum + (l.amountCents as number), 0);
    const otherCredit = others
      .filter((l) => l.dc === "C")
      .reduce((sum, l) => sum + (l.amountCents as number), 0);
    // Party gross that balances the migrated document.
    const gross =
      partyLine.dc === "C"
        ? otherDebit + (vatLine.dc === "D" ? vat : -vat) - otherCredit
        : otherCredit + (vatLine.dc === "C" ? vat : -vat) - otherDebit;
    if (!Number.isSafeInteger(gross) || gross <= 0) return null;
    const code = vatLine.dc === "D" ? cfg.input : cfg.output;
    const migrated = lines
      .filter((l) => l !== vatLine || vat > 0)
      .map((l) => {
        if (l === vatLine)
          return { ...l, amountCents: vat, text: `VAT ${code} (${cfg.vatRatePercent}%)` };
        if (l === partyLine) return { ...l, amountCents: gross };
        return l;
      });
    const balance = migrated.reduce(
      (sum, l) => sum + (l.dc === "D" ? 1 : -1) * (l.amountCents as number),
      0,
    );
    if (balance !== 0) return null;
    if (
      vat !== (vatLine.amountCents as number) ||
      gross !== (partyLine.amountCents as number) ||
      foreign
    )
      sanitized = true;
    return { ...d, lines: migrated };
  };

  const documents = Array.isArray(data.documents)
    ? data.documents
        .filter(
          (d): d is Record<string, unknown> =>
            isRecord(d) && typeof d.docNumber === "string" && Array.isArray(d.lines),
        )
        .map((d) => migrateTaxDocument(d) ?? d)
        .filter((d) => {
          const lines = d.lines as unknown[];
          if (lines.length < 2 || !lines.every(isValidLine)) return false;
          // VAT accounts in a no-VAT pack can never re-validate.
          if (!cfg.vatInForce && lines.some((l) => l.account === "1150" || l.account === "2050"))
            return false;
          const balance = lines.reduce(
            (sum, l) => sum + (l.dc === "D" ? 1 : -1) * (l.amountCents as number),
            0,
          );
          return balance === 0;
        })
        .map((d) => ({
          ...d,
          lines: (d.lines as Record<string, unknown>[]).map((l) => ({
            ...l,
            taxCode: remapTax(l.taxCode, l.dc === "D" ? "input" : "output"),
          })),
        }))
    : null;
  const purchaseOrders: Record<string, unknown>[] | null = Array.isArray(data.purchaseOrders)
    ? data.purchaseOrders
        .filter((p): p is Record<string, unknown> => isRecord(p) && typeof p.poNumber === "string")
        .map((p) => ({ ...p, taxCode: remapTax(p.taxCode, "input") ?? cfg.input }))
    : null;
  const salesOrders: Record<string, unknown>[] = Array.isArray(data.salesOrders)
    ? data.salesOrders
        .filter((o): o is Record<string, unknown> => isRecord(o))
        .map((o) => ({ ...o, taxCode: remapTax(o.taxCode, "output") ?? cfg.output }))
    : [];

  // Restore referenced-but-missing parties as local training master data.
  const restoreParties = (
    stored: unknown,
    seedParties: Party[],
    referenced: (string | undefined)[],
  ): Party[] | undefined => {
    const storedParties = Array.isArray(stored)
      ? (stored.filter((p) => isRecord(p) && typeof p.id === "string") as unknown as Party[])
      : null;
    const base: Party[] =
      storedParties && storedParties.some((p) => p.country === country)
        ? storedParties
        : [...(storedParties ?? []), ...seedParties.filter((p) => p.country === country)];
    if (!storedParties || !storedParties.some((p) => p.country === country)) sanitized = true;
    const known = new Set(base.map((p) => p.id));
    const missing = [...new Set(referenced.filter((id): id is string => !!id && !known.has(id)))];
    if (!missing.length) return base;
    sanitized = true;
    return [
      ...base,
      ...missing.map((id) => ({
        id,
        code: id,
        name: `${id} (recovered training party)`,
        paymentTermsDays: 30,
        country,
      })),
    ];
  };
  // A ledger whose documents/orders were all dropped as corrupt must not
  // stay empty: FB60 needs seed documents and local parties to render.
  const reseededDocs = documents !== null && documents.length === 0;
  const reseededOrders = purchaseOrders !== null && purchaseOrders.length === 0;
  if (reseededDocs || reseededOrders) sanitized = true;
  const finalDocuments = reseededDocs ? seed.documents : documents;
  const finalOrders = reseededOrders ? seed.purchaseOrders : purchaseOrders;
  const docLines = (finalDocuments ?? []).flatMap(
    (d) => (d as Record<string, unknown>).lines as Record<string, unknown>[],
  );
  const vendors = restoreParties(data.vendors, SEED_VENDORS, [
    ...docLines.map((l) => (typeof l.vendorId === "string" ? l.vendorId : undefined)),
    ...((finalOrders ?? []) as Record<string, unknown>[]).map((p) =>
      typeof p.vendorId === "string" ? p.vendorId : undefined,
    ),
  ]);
  const customers = restoreParties(data.customers, SEED_CUSTOMERS, [
    ...docLines.map((l) => (typeof l.customerId === "string" ? l.customerId : undefined)),
    ...salesOrders.map((o) => (typeof o.customerId === "string" ? o.customerId : undefined)),
  ]);

  const repaired =
    sanitized ||
    documents === null ||
    purchaseOrders === null ||
    documents.length !== (data.documents as unknown[]).length ||
    purchaseOrders.length !== (data.purchaseOrders as unknown[]).length ||
    !Array.isArray(data.closedPeriods) ||
    !isRecord(data.counters) ||
    data.country !== country;
  const counters: Record<string, number> = {};
  if (isRecord(data.counters))
    for (const [k, v] of Object.entries(data.counters))
      if (typeof v === "number" && Number.isFinite(v)) counters[k] = v;
  return {
    repaired,
    reason: repaired ? "fields" : undefined,
    state: {
      ...seed,
      ...(data as Partial<SapState>),
      country,
      companyCode: typeof data.companyCode === "string" ? data.companyCode : seed.companyCode,
      documents: (finalDocuments ?? seed.documents) as SapState["documents"],
      purchaseOrders: (finalOrders ?? seed.purchaseOrders) as SapState["purchaseOrders"],
      closedPeriods: Array.isArray(data.closedPeriods)
        ? data.closedPeriods.filter((p): p is string => typeof p === "string")
        : seed.closedPeriods,
      counters,
      salesOrders: salesOrders as SapState["salesOrders"],
      deliveries: Array.isArray(data.deliveries) ? (data.deliveries as SapState["deliveries"]) : [],
      vendors,
      customers,
    },
  };
}
