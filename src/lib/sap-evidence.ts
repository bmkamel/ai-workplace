import { getCountryPackMeta } from "@/data/country-pack-meta";
import type { LedgerDocumentType, LedgerEvent } from "@/lib/ledger-evidence";
import { PROVEN_PACK_VAT_RATE } from "@/lib/ledger-evidence";
import type { SapDocument, SapState } from "@/lib/sap-posting";

/**
 * Map one just-posted SAP training document to a server-regradable ledger
 * evidence event. Only the document the learner just posted is submitted —
 * seed documents pre-posted by createSeedState are never learner evidence.
 */
const DOC_TYPE_MAP: Record<string, LedgerDocumentType> = {
  KR: "vendor-invoice",
  RE: "vendor-invoice",
  DR: "customer-invoice",
  RV: "customer-invoice",
  KZ: "payment-out",
  ZP: "payment-out",
  DZ: "payment-in",
  SA: "journal",
};

export function sapDocumentToLedgerEvent(
  state: SapState,
  doc: SapDocument,
  screenId: string,
): LedgerEvent | null {
  if (doc.status !== "posted") return null;
  const documentType = DOC_TYPE_MAP[doc.docType] ?? "journal";
  const lines = doc.lines.map((l) => ({
    account: l.account,
    debitCents: l.dc === "D" ? l.amountCents : 0,
    creditCents: l.dc === "C" ? l.amountCents : 0,
  }));
  const grossCents = Math.max(
    lines.reduce((s, l) => s + l.debitCents, 0),
    lines.reduce((s, l) => s + l.creditCents, 0),
  );
  const taxCents = doc.lines
    .filter((l) => l.account === "1150" || l.account === "2050")
    .reduce((s, l) => s + l.amountCents, 0);
  const netCents = Math.max(0, grossCents - taxCents);
  const country = state.country ?? "AE";
  const taxRatePercent =
    PROVEN_PACK_VAT_RATE[country] ??
    (netCents > 0 && taxCents > 0 ? Math.round((taxCents / netCents) * 10000) / 100 : 0);
  return {
    documentType,
    system: "sap",
    screenId,
    ref: doc.reference || doc.docNumber,
    date: doc.postingDate,
    period: doc.postingDate.slice(0, 7),
    countryPackId: country,
    countryPackVersion: getCountryPackMeta(country)?.reviewedAt ?? "unversioned",
    netCents,
    taxRatePercent,
    taxCents,
    grossCents,
    lines,
  };
}
