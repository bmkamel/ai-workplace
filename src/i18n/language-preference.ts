import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import type { Lang } from "./translations";

const languageCookie = "bmk_lang";

function readLanguageCookie(cookies: string): Lang | null {
  for (const entry of cookies.split(";")) {
    const value = entry.trim();
    if (value === `${languageCookie}=ar`) return "ar";
    if (value === `${languageCookie}=en`) return "en";
  }
  return null;
}

export const readInitialLanguage = createIsomorphicFn()
  .server(() => readLanguageCookie(getRequestHeader("cookie") ?? ""))
  .client(() => readLanguageCookie(document.cookie));

export function persistLanguage(lang: Lang) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${languageCookie}=${lang}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
}
