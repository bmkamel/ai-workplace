import { createSeedState, type SapState } from "./sap-posting";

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

/**
 * Parse a stored training ledger for `country`, repairing instead of
 * dead-ending the learner on an error screen:
 * - corrupt JSON / non-object -> fresh seed for the requested country;
 * - country mismatch (a ledger written under another country's key, e.g.
 *   after a botched switch) -> seed for the requested country; the other
 *   country's own key is untouched, so nothing is lost there;
 * - missing/extra fields -> valid documents, orders, periods and counters
 *   are preserved, defaults filled for the rest.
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
  const documents = Array.isArray(data.documents)
    ? data.documents.filter(
        (d) => isRecord(d) && typeof d.docNumber === "string" && Array.isArray(d.lines),
      )
    : null;
  const purchaseOrders = Array.isArray(data.purchaseOrders)
    ? data.purchaseOrders.filter((p) => isRecord(p) && typeof p.poNumber === "string")
    : null;
  const repaired =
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
      documents: (documents ?? seed.documents) as SapState["documents"],
      purchaseOrders: (purchaseOrders ?? seed.purchaseOrders) as SapState["purchaseOrders"],
      closedPeriods: Array.isArray(data.closedPeriods)
        ? data.closedPeriods.filter((p): p is string => typeof p === "string")
        : seed.closedPeriods,
      counters,
      salesOrders: Array.isArray(data.salesOrders)
        ? (data.salesOrders as SapState["salesOrders"])
        : [],
      deliveries: Array.isArray(data.deliveries) ? (data.deliveries as SapState["deliveries"]) : [],
      vendors: Array.isArray(data.vendors) ? (data.vendors as SapState["vendors"]) : undefined,
      customers: Array.isArray(data.customers)
        ? (data.customers as SapState["customers"])
        : undefined,
    },
  };
}
