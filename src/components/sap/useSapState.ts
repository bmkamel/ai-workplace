import { useCallback, useEffect, useRef, useState } from "react";
import { useRouteContext } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { getCountryPackMeta } from "@/data/country-pack-meta";
import { accessibleCountryPacks } from "@/lib/country-entitlement";
import { createSeedState, parties, type Party, type SapState } from "@/lib/sap-posting";
import { parseSapLedger, resolveSapCountry } from "@/lib/sap-ledger";
import { saveLedger } from "@/lib/sap-storage";

export type LedgerProps = { state: SapState; update: (s: SapState) => Promise<void> };
type Ledger = { key: string; raw: string | null; state: SapState };
type MasterRow = {
  code: string;
  name: string;
  payment_terms?: string | null;
  country?: string | null;
};
function mergeParties(known: Party[], rows: MasterRow[]) {
  const merged = new Map(known.map((p) => [p.id, p]));
  for (const row of rows)
    merged.set(row.code, {
      id: row.code,
      code: row.code,
      name: row.name,
      paymentTermsDays: Number(row.payment_terms?.match(/^NET(\d+)$/)?.[1] ?? 30),
      // Preserve seed country when the DB row has none, else merging erases
      // locality and foreign parties leak into the simulation country.
      country: row.country?.trim().toUpperCase() || merged.get(row.code)?.country,
    });
  return [...merged.values()];
}

export function useSapState() {
  const { user } = useRouteContext({ from: "/_authenticated" });
  const prefix = "bmk-sap-training-v2:" + user.id + ":";
  const [ledger, setLedger] = useState<Ledger>();
  const [error, setError] = useState("");
  const [primary, setPrimary] = useState<string | null>(null);
  const [country, setCountry] = useState<string | null>(null);
  const [generation, setGeneration] = useState(0);
  const master = useRef<{ vendors: MasterRow[]; customers: MasterRow[] }>({
    vendors: [],
    customers: [],
  });
  const packs = accessibleCountryPacks({ primaryCountryCode: primary, addonCountryCodes: [] });

  // Load (and if needed repair) one country's ledger in place. Switching
  // country must never reload the page: a reload raced the session choice
  // and could land on a different pack, and a load error then hid the
  // country selector on every tcode (FB60/FB50/ME21N alike).
  const loadCountry = useCallback(
    async (code: string, forceRepair = false) => {
      setCountry(code);
      setError("");
      setLedger(undefined);
      const key = prefix + code;
      const raw = localStorage.getItem(key);
      // Never dead-end on a stored ledger: any parse failure falls back to
      // a fresh seed for this country, which is then persisted over the
      // corrupt entry so the recover button always has an effect.
      let parsed: ReturnType<typeof parseSapLedger>;
      try {
        parsed = parseSapLedger(raw, code);
      } catch {
        parsed = { state: createSeedState(undefined, code), repaired: true, reason: "corrupt" };
      }
      const { state, repaired } = parsed;
      state.vendors = mergeParties(parties(state, "vendor"), master.current.vendors);
      state.customers = mergeParties(parties(state, "customer"), master.current.customers);
      let storedRaw = raw;
      if (repaired || forceRepair) {
        // Persist the repair so the error does not return on the next tcode;
        // valid documents/orders were preserved by parseSapLedger.
        try {
          storedRaw = await saveLedger(key, raw, state);
        } catch {
          storedRaw = raw;
        }
      }
      setLedger({ key, raw: storedRaw, state });
      setGeneration((g) => g + 1);
    },
    [prefix],
  );

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const [onboarding, vendors, customers] = await Promise.all([
        supabase
          .from("user_onboarding")
          .select("countries(code)")
          .eq("user_id", user.id)
          .maybeSingle(),
        supabase
          .from("erp_vendors")
          .select("code,name,payment_terms,country")
          .eq("user_id", user.id),
        supabase.from("erp_customers").select("code,name,country").eq("user_id", user.id),
      ]);
      if (cancelled) return;
      master.current = { vendors: vendors.data ?? [], customers: customers.data ?? [] };
      const primaryCountryCode = getCountryPackMeta(onboarding.data?.countries?.code)?.code ?? null;
      setPrimary(primaryCountryCode);
      const available = accessibleCountryPacks({ primaryCountryCode, addonCountryCodes: [] });
      const resolved = resolveSapCountry(
        sessionStorage.getItem(prefix + "country"),
        primaryCountryCode,
        available.map((p) => p.code),
      );
      if (!resolved) throw new Error("No country pack available");
      await loadCountry(resolved);
    }
    load().catch((e) => {
      if (!cancelled) setError(e.message);
    });
    return () => {
      cancelled = true;
    };
  }, [loadCountry, prefix, user.id]);

  async function update(state: SapState) {
    if (!ledger || ledger.key !== prefix + state.country) throw new Error("Reload training ledger");
    const raw = await saveLedger(ledger.key, ledger.raw, state);
    setLedger({ ...ledger, raw, state });
  }
  async function reset() {
    if (!ledger) return;
    await update({
      ...createSeedState(undefined, ledger.state.country),
      vendors: ledger.state.vendors,
      customers: ledger.state.customers,
    });
    setGeneration((g) => g + 1);
  }
  // Recovery without reset: re-parse/repair the current country's ledger,
  // preserving every valid document. Never deletes the stored ledger.
  function recoverLedger() {
    const code = country ?? ledger?.state.country;
    // Force: re-parse, migrate and persist even when the stored shape
    // parses cleanly, so recovery is never a silent no-op.
    if (code) loadCountry(code, true).catch((e) => setError(e.message));
  }
  function switchCountry(code: string) {
    const target = getCountryPackMeta(code)?.code;
    if (!target || target === country) return;
    sessionStorage.setItem(prefix + "country", target);
    loadCountry(target).catch((e) => setError(e.message));
  }
  return {
    state: ledger?.state,
    country: country ?? ledger?.state.country ?? null,
    update,
    reset,
    error,
    packs,
    switchCountry,
    generation,
    recoverLedger,
  };
}
