import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { entitlementFromPrimary, type CountryEntitlement } from "@/lib/country-entitlement";

/**
 * The signed-in learner's country entitlement: the country chosen in
 * onboarding is the primary pack. Add-on purchases do not exist yet, so the
 * add-on list is always empty. Access itself is decided by `countryAccess`.
 */
export function useCountryEntitlement(): { entitlement: CountryEntitlement; loading: boolean } {
  const [entitlement, setEntitlement] = useState<CountryEntitlement>(entitlementFromPrimary(null));
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data: auth } = await supabase.auth.getUser();
        const uid = auth.user?.id;
        if (!uid) return;
        const { data: ob } = await supabase.from("user_onboarding").select("country_id").eq("user_id", uid).maybeSingle();
        if (!ob?.country_id) return;
        const { data: c } = await supabase.from("countries").select("code").eq("id", ob.country_id).maybeSingle();
        if (!cancelled) setEntitlement(entitlementFromPrimary(c?.code ?? null));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);
  return { entitlement, loading };
}
