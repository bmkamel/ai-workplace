#!/usr/bin/env node
/**
 * Evidence check before any staging E2E / clean-graduate run.
 * Usage:
 *   BMK_STAGING_SUPABASE_URL=... BMK_STAGING_ORIGIN=... \
 *   node scripts/verify-staging-isolation.mjs
 * Production URL is read from .env (VITE_SUPABASE_URL). Exits 1 and prints
 * BLOCKED when staging is absent or shares production's project/origin —
 * the historical preview+production shared-database state. Never prints keys.
 */
import { readFileSync } from "node:fs";

function ref(url) {
  try {
    const m = new URL(url).hostname.match(/^([a-z0-9-]{16,})\.(?:supabase\.(?:co|in)|lovable\.cloud)$/i);
    return m ? m[1].toLowerCase() : null;
  } catch {
    return null;
  }
}

let productionUrl = process.env.BMK_PRODUCTION_SUPABASE_URL;
if (!productionUrl) {
  try {
    const env = readFileSync(new URL("../.env", import.meta.url), "utf8");
    productionUrl = env
      .match(/^VITE_SUPABASE_URL=(.+)$/m)?.[1]
      ?.trim()
      .replace(/^["']|["']$/g, "");
  } catch {}
}
const stagingUrl = process.env.BMK_STAGING_SUPABASE_URL;
const stagingOrigin = process.env.BMK_STAGING_ORIGIN;
const productionOrigin = process.env.BMK_PRODUCTION_ORIGIN || "https://careersimulation.org";

const sRef = ref(stagingUrl);
const pRef = ref(productionUrl);
const problems = [];
if (!sRef) problems.push("BMK_STAGING_SUPABASE_URL missing/unrecognisable: no isolated staging provisioned");
if (!pRef) problems.push("production Supabase URL not found in .env");
if (sRef && pRef && sRef === pRef) problems.push("staging shares the production Supabase project");
if (stagingOrigin && new URL(stagingOrigin).origin === new URL(productionOrigin).origin)
  problems.push("staging origin equals production origin");

const evidence = {
  checkedAt: new Date().toISOString(),
  stagingRef: sRef,
  productionRef: pRef,
  stagingOrigin: stagingOrigin ?? null,
  isolated: problems.length === 0,
  problems,
};
console.log(JSON.stringify(evidence, null, 2));
if (problems.length) {
  console.error("BLOCKED: isolated staging not proven");
  process.exit(1);
}
