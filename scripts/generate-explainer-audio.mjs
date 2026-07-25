#!/usr/bin/env node
// Generate bilingual voice-over MP3s for the Platform Explainer.
// Usage: node scripts/generate-explainer-audio.mjs
// Requires: LOVABLE_API_KEY env var, ffmpeg/ffprobe on PATH, lovable-assets CLI.

import { execSync, spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync, existsSync, readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const tmpDir = "/tmp/explainer-audio";
mkdirSync(tmpDir, { recursive: true });

const apiKey = process.env.LOVABLE_API_KEY;
if (!apiKey) throw new Error("LOVABLE_API_KEY missing");

// Load chapters by stripping TS types.
const chaptersModulePath = resolve(root, "src/data/explainer-script.ts");
let src2 = readFileSync(chaptersModulePath, "utf8");
src2 = src2
  .replace(/export type[\s\S]*?^\};\s*/m, "")
  .replace(/export type[\s\S]*?;\s*\n/g, "")
  .replace(/:\s*Chapter\[\]/g, "")
  .replace(/export const/g, "const");
const shimPath = resolve(tmpDir, "chapters.mjs");
writeFileSync(shimPath, src2 + "\nexport { CHAPTERS };\n");
const { CHAPTERS } = await import(pathToFileURL(shimPath).href + `?t=${Date.now()}`);


const VOICES = {
  ar: { voice: "alloy", instructions: "Speak in clear Modern Standard Arabic, professional male narrator tone, moderate pace, warm and confident." },
  en: { voice: "onyx", instructions: "Speak in clear American English, professional male narrator tone, moderate pace, warm and confident." },
};

async function tts(text, lang) {
  const cfg = VOICES[lang];
  let lastErr;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const res = await fetch("https://ai.gateway.lovable.dev/v1/audio/speech", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "openai/gpt-4o-mini-tts",
          input: text,
          voice: cfg.voice,
          instructions: cfg.instructions,
          response_format: "mp3",
        }),
      });
      if (res.ok) return Buffer.from(await res.arrayBuffer());
      if (res.status === 429 || res.status >= 500) {
        lastErr = new Error(`TTS ${lang} ${res.status}`);
        await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
        continue;
      }
      throw new Error(`TTS ${lang} ${res.status}: ${await res.text().catch(() => "")}`);
    } catch (e) {
      lastErr = e;
      await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
    }
  }
  throw lastErr;
}


function probeSeconds(file) {
  const r = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", file], { encoding: "utf8" });
  return parseFloat(r.stdout.trim());
}

async function build(lang) {
  const listPath = resolve(tmpDir, `list-${lang}.txt`);
  const parts = [];
  let cursor = 0;
  const timings = [];
  for (let i = 0; i < CHAPTERS.length; i++) {
    const ch = CHAPTERS[i];
    const partFile = resolve(tmpDir, `${lang}-${i.toString().padStart(2, "0")}.mp3`);
    if (!existsSync(partFile)) {
      console.log(`  → TTS ${lang} ch${i + 1} "${ch.id}"`);
      const buf = await tts(ch.narration[lang], lang);
      writeFileSync(partFile, buf);
    } else {
      console.log(`  ✓ cached ${lang} ch${i + 1}`);
    }
    const dur = probeSeconds(partFile);
    timings.push({ id: ch.id, startAt: cursor, duration: dur });
    cursor += dur + 0.6; // small pause between chapters
    parts.push(partFile);
  }
  // Build concat list with silent pauses.
  const silencePath = resolve(tmpDir, "silence.mp3");
  if (!existsSync(silencePath)) {
    execSync(`ffmpeg -y -f lavfi -i "anullsrc=r=24000:cl=mono" -t 0.6 -q:a 9 -acodec libmp3lame "${silencePath}"`, { stdio: "ignore" });
  }
  const lines = [];
  parts.forEach((p, idx) => {
    lines.push(`file '${p}'`);
    if (idx < parts.length - 1) lines.push(`file '${silencePath}'`);
  });
  writeFileSync(listPath, lines.join("\n"));
  const outPath = resolve(tmpDir, `explainer-${lang}.mp3`);
  execSync(`ffmpeg -y -f concat -safe 0 -i "${listPath}" -c:a libmp3lame -b:a 96k "${outPath}"`, { stdio: "ignore" });
  console.log(`  ✓ built ${outPath} (${(probeSeconds(outPath)).toFixed(1)}s)`);
  return { outPath, timings, totalDuration: probeSeconds(outPath) };
}

console.log("=== Generating AR ===");
const ar = await build("ar");
console.log("=== Generating EN ===");
const en = await build("en");

// Upload via lovable-assets
function upload(file, filename) {
  const r = spawnSync("lovable-assets", ["create", "--file", file, "--filename", filename], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`upload failed: ${r.stderr}`);
  return r.stdout;
}
const arJson = upload(ar.outPath, "explainer-ar.mp3");
const enJson = upload(en.outPath, "explainer-en.mp3");
writeFileSync(resolve(root, "src/assets/explainer-ar.mp3.asset.json"), arJson);
writeFileSync(resolve(root, "src/assets/explainer-en.mp3.asset.json"), enJson);

writeFileSync(
  resolve(root, "src/data/explainer-timings.json"),
  JSON.stringify(
    {
      ar: { chapters: ar.timings, total: ar.totalDuration },
      en: { chapters: en.timings, total: en.totalDuration },
    },
    null,
    2,
  ),
);
console.log("✓ Timings and assets written.");
