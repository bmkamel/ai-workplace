/**
 * BMK pronunciation dictionary + narration segmentation (pure, unit-tested).
 * Screen text keeps the real code (FB60); only the spoken form changes.
 * English terms inside Arabic narration are routed to the English voice
 * (Kokoro) so FB60 is pronounced "FB Sixty", never Arabised.
 */
export const PRONUNCIATION: Record<string, string> = {
  FB60: "F B sixty", FB50: "F B fifty", FB03: "F B zero three", FB08: "F B zero eight",
  FBL1N: "F B L one N", FBL5N: "F B L five N", F110: "F one ten", OB52: "O B fifty two",
  ME21N: "M E twenty one N", MIGO: "mee-go", MIRO: "mee-ro", MRBR: "M R B R",
  SAP: "S A P", "S/4HANA": "S four HANA", ERP: "E R P", VAT: "V A T", GR: "G R", IR: "I R",
  IFRS: "I F R S", IAS: "I A S", IPSAS: "I P S A S", CMA: "C M A", CPA: "C P A", CIA: "C I A",
  COA: "chart of accounts", WPS: "W P S", GOSI: "go-see", ZATCA: "zat-ka", ETA: "E T A",
  Oracle: "Oracle", NetSuite: "NetSuite", Odoo: "oh-doo", Dynamics: "Dynamics",
  Workday: "Workday", QuickBooks: "QuickBooks", Sage: "Sage", Excel: "Excel",
};

export interface NarrationSegment { text: string; spoken: string; lang: "ar" | "en"; }
const TERM_RE = new RegExp(
  `(${Object.keys(PRONUNCIATION).sort((a, b) => b.length - a.length)
    .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");

/** Split narration into Arabic / English-voice segments using the dictionary. */
export function segmentNarration(text: string, baseLang: "ar" | "en" = "ar"): NarrationSegment[] {
  if (baseLang === "en") return [{ text, spoken: applyPronunciation(text), lang: "en" }];
  const out: NarrationSegment[] = [];
  for (const part of text.split(TERM_RE).filter(Boolean)) {
    const spoken = PRONUNCIATION[part];
    out.push(spoken ? { text: part, spoken, lang: "en" } : { text: part, spoken: part, lang: "ar" });
  }
  return out;
}
export function applyPronunciation(text: string): string {
  return text.replace(TERM_RE, (m) => PRONUNCIATION[m] ?? m);
}
