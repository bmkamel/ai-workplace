#!/usr/bin/env node
/**
 * Seed standard_videos from data/video-manifest.json.
 * Dry-run by default: validates entries and prints the rows + honest coverage.
 * Apply with --apply; needs env (names only, never commit values):
 *   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 * Only `published` entries with https url + source + rights + durationSec seed.
 */
import { readFileSync } from "node:fs";

const manifest = JSON.parse(readFileSync(new URL("../data/video-manifest.json", import.meta.url), "utf8"));
const entries = manifest.entries ?? [];
const errors = [];
for (const [i, v] of entries.entries()) {
  if (!v.scope || !v.code) errors.push(`#${i}: scope/code required`);
  if (v.status === "published") {
    if (!/^https:\/\//.test(v.url ?? "")) errors.push(`#${i} ${v.code}: published needs https url`);
    if (!v.source?.trim()) errors.push(`#${i} ${v.code}: published needs source`);
    if (!v.rights?.trim()) errors.push(`#${i} ${v.code}: published needs rights`);
    if (!v.durationSec) errors.push(`#${i} ${v.code}: published needs durationSec`);
  }
}
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }

const published = entries.filter((v) => v.status === "published");
console.log(`manifest: ${entries.length} entries, ${published.length} published, ${entries.length - published.length} planned/in-production`);
const rows = published.map((v, i) => ({
  academy_slug: v.scope,
  standard_code: v.code,
  title: v.language === "en" ? v.titleEn : v.titleAr,
  url: v.url,
  provider: v.provider ?? null,
  language: v.language ?? "ar",
  sort_order: v.sortOrder ?? i,
  duration_sec: v.durationSec,
  transcript: (v.language === "en" ? v.transcriptEn : v.transcriptAr) ?? null,
  source: v.source,
  rights: v.rights,
  status: "published",
}));
if (!process.argv.includes("--apply")) {
  console.log("dry-run (pass --apply to upsert). Rows:", JSON.stringify(rows, null, 2));
  process.exit(0);
}
const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) { console.error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY env vars first."); process.exit(1); }
const res = await fetch(`${url}/rest/v1/standard_videos`, {
  method: "POST",
  headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates" },
  body: JSON.stringify(rows),
});
console.log(res.status, await res.text());
if (!res.ok) process.exit(1);
