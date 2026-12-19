/**
 * Country entitlement model (owner decision 2026-12-16).
 * Subscription includes ONE primary country pack; additional country packs
 * are paid add-ons later. Paid subscriptions are still OFF, so during launch
 * every pack is free and nothing is charged or gated. This module is the
 * single gate to flip when PAID_SUBSCRIPTIONS_ENABLED turns true.
 * A pack drives tax/zakat/VAT, social insurance/pensions, labour, COA,
 * filing calendar, dialect/language defaults and simulator defaults.
 */
import { COUNTRY_PACK_META, getCountryPackMeta, type CountryPackMeta, type CountrySimulationProfile } from "@/data/country-pack-meta";
import { PAID_SUBSCRIPTIONS_ENABLED } from "@/lib/subscription-launch";

/** Indicative add-on pricing model — documented, NOT charged while launch is free. */
export const COUNTRY_ADDON_PRICING = {
  currency: "USD",
  monthlyPerAdditionalCountry: 4,
  annualPerAdditionalCountry: 36, // 25% annual discount
  includedCountriesPerSubscription: 1,
  institutionalNote: {
    ar: "المؤسسات: دولة أساسية ضمن العقد، وكل دولة إضافية بسعر مقعد مخفض يُتفق عليه في العقد.",
    en: "Institutions: one primary country in the contract; extra countries at a discounted per-seat rate agreed in contract.",
  },
} as const;

export type CountryEntitlement = {
  primaryCountryCode: string | null;
  addonCountryCodes: string[];
};

export type CountryAccess =
  | { allowed: true; reason: "launch_free" | "primary" | "addon" }
  | { allowed: false; reason: "addon_required" | "unknown_pack" };

/** Dialect + language defaults per country (video/AI voice + UI defaults). */
export const COUNTRY_LOCALE_DEFAULTS: Record<string, { dialect: { ar: string; en: string }; voiceLocale: string; defaultLang: "ar" | "en" }> = {
  EG: { dialect: { ar: "مصرية", en: "Egyptian" }, voiceLocale: "ar-EG", defaultLang: "ar" },
  SA: { dialect: { ar: "سعودية", en: "Saudi" }, voiceLocale: "ar-SA", defaultLang: "ar" },
  AE: { dialect: { ar: "إماراتية/خليجية", en: "Emirati/Gulf" }, voiceLocale: "ar-AE", defaultLang: "ar" },
  KW: { dialect: { ar: "كويتية", en: "Kuwaiti" }, voiceLocale: "ar-KW", defaultLang: "ar" },
  QA: { dialect: { ar: "قطرية/خليجية", en: "Qatari/Gulf" }, voiceLocale: "ar-QA", defaultLang: "ar" },
  OM: { dialect: { ar: "عمانية", en: "Omani" }, voiceLocale: "ar-OM", defaultLang: "ar" },
  BH: { dialect: { ar: "بحرينية/خليجية", en: "Bahraini/Gulf" }, voiceLocale: "ar-BH", defaultLang: "ar" },
  JO: { dialect: { ar: "أردنية شامية", en: "Jordanian Levantine" }, voiceLocale: "ar-JO", defaultLang: "ar" },
  LB: { dialect: { ar: "لبنانية شامية", en: "Lebanese Levantine" }, voiceLocale: "ar-LB", defaultLang: "ar" },
  SY: { dialect: { ar: "سورية شامية", en: "Syrian Levantine" }, voiceLocale: "ar-SY", defaultLang: "ar" },
  IQ: { dialect: { ar: "عراقية", en: "Iraqi" }, voiceLocale: "ar-IQ", defaultLang: "ar" },
  YE: { dialect: { ar: "يمنية", en: "Yemeni" }, voiceLocale: "ar-YE", defaultLang: "ar" },
  PS: { dialect: { ar: "فلسطينية شامية", en: "Palestinian Levantine" }, voiceLocale: "ar-PS", defaultLang: "ar" },
  LY: { dialect: { ar: "ليبية", en: "Libyan" }, voiceLocale: "ar-LY", defaultLang: "ar" },
  TN: { dialect: { ar: "تونسية", en: "Tunisian" }, voiceLocale: "ar-TN", defaultLang: "ar" },
  DZ: { dialect: { ar: "جزائرية", en: "Algerian" }, voiceLocale: "ar-DZ", defaultLang: "ar" },
  MA: { dialect: { ar: "مغربية دارجة", en: "Moroccan Darija" }, voiceLocale: "ar-MA", defaultLang: "ar" },
  SD: { dialect: { ar: "سودانية", en: "Sudanese" }, voiceLocale: "ar-SD", defaultLang: "ar" },
  DE: { dialect: { ar: "ألمانية فصحى رسمية", en: "Standard German (Hochdeutsch)" }, voiceLocale: "de-DE", defaultLang: "ar" },
};

export function countryLocaleDefaults(code: string | null | undefined) {
  const pack = getCountryPackMeta(code);
  return pack ? COUNTRY_LOCALE_DEFAULTS[pack.code] ?? null : null;
}

/**
 * Gate check. While paid subscriptions are off: always allowed (launch_free).
 * When on: primary + purchased add-ons allowed; others need the add-on.
 * `paidEnabled` is injectable for tests; production reads the launch flag.
 */
export function countryAccess(
  entitlement: CountryEntitlement,
  codeOrName: string | null | undefined,
  paidEnabled: boolean = PAID_SUBSCRIPTIONS_ENABLED,
): CountryAccess {
  const pack = getCountryPackMeta(codeOrName);
  if (!pack) return { allowed: false, reason: "unknown_pack" };
  if (!paidEnabled) return { allowed: true, reason: "launch_free" };
  const norm = (c: string | null) => getCountryPackMeta(c)?.code ?? null;
  if (norm(entitlement.primaryCountryCode) === pack.code) return { allowed: true, reason: "primary" };
  if (entitlement.addonCountryCodes.some((c) => norm(c) === pack.code)) return { allowed: true, reason: "addon" };
  return { allowed: false, reason: "addon_required" };
}

/** Packs the user can open right now, in rollout order. */
export function accessibleCountryPacks(
  entitlement: CountryEntitlement,
  paidEnabled: boolean = PAID_SUBSCRIPTIONS_ENABLED,
): CountryPackMeta[] {
  return COUNTRY_PACK_META.filter((p) => countryAccess(entitlement, p.code, paidEnabled).allowed);
}

/** Honest bilingual label for UI; never implies a charge during launch. */
export function countryAccessLabel(
  entitlement: CountryEntitlement,
  code: string,
  paidEnabled: boolean = PAID_SUBSCRIPTIONS_ENABLED,
): { ar: string; en: string } {
  const a = countryAccess(entitlement, code, paidEnabled);
  if (!a.allowed) return { ar: "دولة إضافية — تُضاف باشتراك إضافي عند إطلاق الاشتراكات", en: "Additional country — add-on when subscriptions launch" };
  if (a.reason === "launch_free") return { ar: "متاحة مجاناً خلال الإطلاق", en: "Free during launch" };
  if (a.reason === "primary") return { ar: "دولتك الأساسية ضمن الاشتراك", en: "Your primary country, included" };
  return { ar: "مضافة إلى اشتراكك", en: "Added to your subscription" };
}

/** Entitlement of a learner whose only pack is their onboarding country (no add-on purchases exist yet). */
export function entitlementFromPrimary(primaryCountryCode: string | null | undefined): CountryEntitlement {
  return { primaryCountryCode: getCountryPackMeta(primaryCountryCode)?.code ?? null, addonCountryCodes: [] };
}

/**
 * Tax profile a simulator may inject for a country: the pack's simulation
 * profile when the learner is entitled to the pack, otherwise locked.
 * One gate for country pages, onboarding and simulation tax injection.
 */
export function entitledSimulationProfile(
  entitlement: CountryEntitlement,
  codeOrName: string | null | undefined,
  paidEnabled: boolean = PAID_SUBSCRIPTIONS_ENABLED,
): { locked: false; profile: CountrySimulationProfile | null } | { locked: true; profile: null } {
  const access = countryAccess(entitlement, codeOrName, paidEnabled);
  if (!access.allowed) return { locked: true, profile: null };
  return { locked: false, profile: getCountryPackMeta(codeOrName)?.simulation ?? null };
}
