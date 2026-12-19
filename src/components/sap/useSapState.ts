import { useEffect, useState } from "react";
import { useRouteContext } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { getCountryPackMeta } from "@/data/country-pack-meta";
import { accessibleCountryPacks } from "@/lib/country-entitlement";
import { createSeedState, parties, type Party, type SapState } from "@/lib/sap-posting";
import { saveLedger } from "@/lib/sap-storage";

export type LedgerProps = { state: SapState; update: (s: SapState) => Promise<void> };
type Ledger = { key: string; raw: string | null; state: SapState };
function mergeParties(
  known: Party[],
  rows: { code: string; name: string; payment_terms?: string | null; country?: string | null }[],
) {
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
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const [primary, setPrimary] = useState<string | null>(null);
  const [generation, setGeneration] = useState(0);
  const packs = accessibleCountryPacks({ primaryCountryCode: primary, addonCountryCodes: [] });
  useEffect(() => {
    let cancelled = false;
    async function load() {
      const [onboarding, vendors, customers] = await Promise.all([
        supabase
          .from("user_onboarding")
          .select("countries(code)")
          .eq("user_id", user.id)
          .maybeSingle(),
        supabase.from("erp_vendors").select("code,name,payment_terms,country").eq("user_id", user.id),
        supabase.from("erp_customers").select("code,name,country").eq("user_id", user.id),
      ]);
      if (cancelled) return;
      const primaryCountryCode = getCountryPackMeta(onboarding.data?.countries?.code)?.code ?? null;
      setPrimary(primaryCountryCode);
      const available = accessibleCountryPacks({ primaryCountryCode, addonCountryCodes: [] });
      const country =
        available.find((p) => p.code === sessionStorage.getItem(prefix + "country"))?.code ??
        primaryCountryCode ??
        available[0]?.code;
      if (!country) throw new Error("No country pack available");
      const key = prefix + country;
      setFailedKey(key);
      const raw = localStorage.getItem(key);
      const state: SapState = raw === null ? createSeedState(undefined, country) : JSON.parse(raw);
      if (
        state.country !== country ||
        !Array.isArray(state.documents) ||
        !Array.isArray(state.purchaseOrders)
      )
        throw new Error("Invalid training ledger");
      state.vendors = mergeParties(parties(state, "vendor"), vendors.data ?? []);
      state.customers = mergeParties(parties(state, "customer"), customers.data ?? []);
      setLedger({ key, raw, state });
    }
    load().catch((e) => {
      if (!cancelled) setError(e.message);
    });
    return () => {
      cancelled = true;
    };
  }, [prefix, user.id]);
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
  function recoverLedger() {
    if (failedKey) localStorage.removeItem(failedKey);
    sessionStorage.removeItem(prefix + "country");
    window.location.reload();
  }
  function switchCountry(code: string) {
    sessionStorage.setItem(prefix + "country", code);
    window.location.reload();
  }
  return { state: ledger?.state, update, reset, error, packs, switchCountry, generation, recoverLedger };
}
