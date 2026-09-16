import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { listPageVisibility, type PageVisibilityRow } from "@/lib/page-visibility.functions";
import { supabase } from "@/integrations/supabase/client";

const PREVIEW_KEY = "bmk:preview-as-user";
const PREVIEW_EVENT = "bmk:preview-as-user-changed";

/** Admin-only "view as normal user" toggle (session scoped, no data is changed). */
export function usePreviewAsUser() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const read = () => setEnabled(sessionStorage.getItem(PREVIEW_KEY) === "1");
    read();
    window.addEventListener(PREVIEW_EVENT, read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener(PREVIEW_EVENT, read);
      window.removeEventListener("storage", read);
    };
  }, []);

  const setPreview = (on: boolean) => {
    if (on) sessionStorage.setItem(PREVIEW_KEY, "1");
    else sessionStorage.removeItem(PREVIEW_KEY);
    window.dispatchEvent(new Event(PREVIEW_EVENT));
  };

  return { previewAsUser: enabled, setPreviewAsUser: setPreview };
}


export type PageState = {
  hidden: boolean;
  maintenance: boolean;
  messageAr: string | null;
  messageEn: string | null;
  availableAt: string | null;
  label: { ar: string; en: string } | null;
};

/** Public visibility settings for every registered page (cached 5 minutes). */
export function usePageVisibility() {
  const { data, isLoading } = useQuery({
    queryKey: ["page-visibility"],
    queryFn: () => listPageVisibility(),
    staleTime: 5 * 60 * 1000,
  });

  const rows: PageVisibilityRow[] = data ?? [];
  const byPath = new Map(rows.map((r) => [r.path, r]));

  /** Longest matching registered prefix wins, so /erp-sap/fb60 inherits /erp-sap. */
  function stateFor(pathname: string): PageState {
    let best: PageVisibilityRow | undefined;
    for (const r of rows) {
      if (pathname === r.path || pathname.startsWith(r.path + "/")) {
        if (!best || r.path.length > best.path.length) best = r;
      }
    }
    return {
      hidden: best ? !best.is_visible : false,
      maintenance: best?.maintenance_mode ?? false,
      messageAr: best?.message_ar ?? null,
      messageEn: best?.message_en ?? null,
      availableAt: best?.available_at ?? null,
      label: best ? { ar: best.label_ar, en: best.label_en } : null,
    };
  }

  function isHidden(pathname: string) {
    return stateFor(pathname).hidden;
  }

  return { rows, byPath, stateFor, isHidden, loading: isLoading };
}

const ADMIN_STICKY_KEY = "bmk:was-admin";

/**
 * True admin flag, ignoring the preview toggle.
 * Falls back to the user_roles table (and a sticky local flag) so a transient
 * RPC failure never locks an admin out of the admin screens.
 */
export function useIsRealAdmin() {
  const { data } = useQuery({
    queryKey: ["am-i-admin"],
    queryFn: async () => {
      const { data: isAdmin } = await supabase.rpc("am_i_admin");
      if (isAdmin) return true;
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) return false;
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", auth.user.id);
      return (roles ?? []).some((r) => r.role === "admin");
    },
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });

  useEffect(() => {
    if (data === true) localStorage.setItem(ADMIN_STICKY_KEY, "1");
  }, [data]);

  if (data !== undefined) return data;
  return typeof window !== "undefined" && localStorage.getItem(ADMIN_STICKY_KEY) === "1";
}

/**
 * Admin flag used by gates/nav: turns false while an admin previews the site
 * as a normal user, so hidden pages behave exactly as users experience them.
 */
export function useIsAdmin() {
  const real = useIsRealAdmin();
  const { previewAsUser } = usePreviewAsUser();
  return real && !previewAsUser;
}
