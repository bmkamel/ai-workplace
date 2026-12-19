import { describe, expect, it } from "vitest";
import { COUNTRY_PACK_META } from "@/data/country-pack-meta";
import { parseSapLedger } from "@/lib/sap-ledger";
import {
  createSeedState,
  parties,
  partyFor,
  settings,
  taxChoices,
  TAX_CODES,
} from "@/lib/sap-posting";

// Regression (2026-12-19): only AE/SA/EG/OM/BH had tax-code suffixes, so
// every other VAT pack collapsed onto a shared "Vundefined" code with the
// last pack's rate. Their seed ledger threw "Balance ... is not zero"
// (debit 6,150) and FB60 dead-ended on "ledger could not be loaded" for
// MA/GB/DE/TN and 10 more packs, while AE/SA passed.
describe("SAP seed/recovery for every country pack", () => {
  it("every pack seeds a balanced ledger with local parties and a real tax code", () => {
    for (const pack of COUNTRY_PACK_META) {
      const state = createSeedState("2026-12-19", pack.code);
      expect(state.country, pack.code).toBe(pack.code);
      expect(state.documents.length, pack.code).toBeGreaterThan(0);
      for (const doc of state.documents) {
        const debit = doc.lines.filter((l) => l.dc === "D").reduce((s, l) => s + l.amountCents, 0);
        const credit = doc.lines.filter((l) => l.dc === "C").reduce((s, l) => s + l.amountCents, 0);
        expect(debit, `${pack.code} ${doc.docNumber}`).toBe(credit);
        for (const line of doc.lines)
          if (line.taxCode) expect(line.taxCode, pack.code).not.toContain("undefined");
      }
      const cfg = settings(state);
      expect(cfg.input, pack.code).not.toContain("undefined");
      expect(cfg.output, pack.code).not.toContain("undefined");
      if (pack.simulation?.vatInForce) {
        expect(TAX_CODES[cfg.input]?.ratePct, pack.code).toBe(pack.simulation.vatRatePercent);
        expect(TAX_CODES[cfg.output]?.ratePct, pack.code).toBe(pack.simulation.vatRatePercent);
        expect(state.purchaseOrders[0]?.taxCode, pack.code).toBe(cfg.input);
      } else {
        expect(cfg.input, pack.code).toBe("V0");
        expect(cfg.output, pack.code).toBe("A0");
      }
      // Local fictional master data only — never foreign AE/EG/SA parties.
      for (const kind of ["vendor", "customer"] as const) {
        const list = parties(state, kind);
        expect(list.length, `${pack.code} ${kind}`).toBeGreaterThan(0);
        expect(
          list.every((p) => p.country === pack.code),
          `${pack.code} ${kind}: ${list.map((p) => `${p.id}/${p.country}`).join(",")}`,
        ).toBe(true);
      }
      // Seed documents reference parties that actually resolve.
      for (const doc of state.documents)
        for (const line of doc.lines) {
          if (line.vendorId)
            expect(partyFor(state, "vendor", line.vendorId).country).toBe(pack.code);
          if (line.customerId)
            expect(partyFor(state, "customer", line.customerId).country).toBe(pack.code);
        }
    }
  });

  it("tax codes are unique per VAT pack and legacy codes are preserved", () => {
    const vatPacks = COUNTRY_PACK_META.filter((p) => p.simulation?.vatInForce);
    const inputs = vatPacks.map((p) => settings({ country: p.code }).input);
    const outputs = vatPacks.map((p) => settings({ country: p.code }).output);
    expect(new Set(inputs).size).toBe(vatPacks.length);
    expect(new Set(outputs).size).toBe(vatPacks.length);
    expect(settings({ country: "AE" }).input).toBe("V1");
    expect(settings({ country: "SA" }).input).toBe("V2");
    expect(settings({ country: "EG" }).input).toBe("V3");
    expect(settings({ country: "OM" }).input).toBe("V4");
    expect(settings({ country: "BH" }).input).toBe("V5");
    for (const pack of COUNTRY_PACK_META) {
      const choices = taxChoices(createSeedState("2026-12-19", pack.code));
      expect(
        choices.every((t) => !t.code.includes("undefined")),
        pack.code,
      ).toBe(true);
    }
  });

  it("parseSapLedger seeds every pack from empty/corrupt storage without throwing", () => {
    for (const pack of COUNTRY_PACK_META) {
      for (const raw of [null, "{not json", "[]", "42"]) {
        const r = parseSapLedger(raw, pack.code);
        expect(r.state.country, `${pack.code} ${raw}`).toBe(pack.code);
        expect(r.state.documents.length, `${pack.code} ${raw}`).toBeGreaterThan(0);
      }
    }
  });

  it("recovers a stored MA ledger: drops unbalanced docs, remaps Vundefined, restores parties", () => {
    const ma = createSeedState("2026-12-19", "MA");
    const stored = JSON.stringify({
      country: "MA",
      companyCode: "1000",
      documents: [
        // Balanced but written in the broken era: foreign tax code + a
        // vendor that no longer exists in master data.
        {
          docNumber: "1900000009",
          docType: "KR",
          status: "posted",
          lines: [
            { account: "6020", dc: "D", amountCents: 100000, taxCode: "Vundefined", kind: "gl" },
            { account: "1150", dc: "D", amountCents: 20000, kind: "gl" },
            {
              account: "2010",
              dc: "C",
              amountCents: 120000,
              kind: "vendor",
              vendorId: "V-GONE-1",
            },
          ],
        },
        // Unbalanced (the 6,150-style seed failure): can never re-validate.
        {
          docNumber: "1900000010",
          docType: "KR",
          status: "posted",
          lines: [
            { account: "6020", dc: "D", amountCents: 615000, kind: "gl" },
            { account: "2010", dc: "C", amountCents: 600000, kind: "vendor", vendorId: "VMA001" },
          ],
        },
        { bogus: true },
      ],
      purchaseOrders: [{ poNumber: "4500000009", vendorId: "V-GONE-1", taxCode: "Vundefined" }],
      salesOrders: [{ orderNumber: "10000009", customerId: "C-GONE-1", taxCode: "Aundefined" }],
      closedPeriods: [],
      counters: {},
      vendors: [],
      customers: [],
    });
    const r = parseSapLedger(stored, "MA");
    expect(r.repaired).toBe(true);
    expect(r.state.documents.map((d) => d.docNumber)).toEqual(["1900000009"]);
    expect(r.state.documents[0].lines[0].taxCode).toBe(settings({ country: "MA" }).input);
    expect(r.state.purchaseOrders[0].taxCode).toBe(settings({ country: "MA" }).input);
    expect(r.state.salesOrders?.[0].taxCode).toBe(settings({ country: "MA" }).output);
    expect(partyFor(r.state, "vendor", "V-GONE-1").country).toBe("MA");
    expect(partyFor(r.state, "customer", "C-GONE-1").country).toBe("MA");
    expect(ma.country).toBe("MA");
  });

  it("recovers TN/GB/DE stored ledgers written under a foreign country key", () => {
    for (const code of ["TN", "GB", "DE", "MA"]) {
      const foreign = createSeedState("2026-12-19", "AE");
      const r = parseSapLedger(JSON.stringify(foreign), code);
      expect(r.reason, code).toBe("country-mismatch");
      expect(r.state.country, code).toBe(code);
      expect(r.state.documents, code).toEqual(createSeedState("2026-12-19", code).documents);
    }
  });
});
