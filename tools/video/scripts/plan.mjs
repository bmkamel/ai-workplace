#!/usr/bin/env node
/** Dry-run production plan for a lesson variant: narration segments routed
 * to Nabra (Arabic dialect) / Kokoro (English terms + English variant),
 * caption SRT from the original text, and the FFmpeg assembly command.
 * Real TTS/render runs where the models are installed (see README); this
 * script never fabricates audio and prints exactly what would run. */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const [lessonPath = "tools/video/lessons/sap-fb60.json", country = "EG", lang = "ar"] = process.argv.slice(2);
const lesson = JSON.parse(readFileSync(lessonPath, "utf8"));
const v = lesson.variants.find((x) => x.country === country && x.language === lang)
  ?? lesson.variants.find((x) => x.language === lang);
if (!v) { console.error("no variant", country, lang); process.exit(1); }
const PRON = { FB60: "F B sixty", SAP: "S A P", VAT: "V A T", GOSI: "go-see", Post: "post" };
const segments = v.narration.split(new RegExp(`(${Object.keys(PRON).join("|")})`, "g")).filter(Boolean)
  .map((t) => PRON[t] ? { text: t, spoken: PRON[t], voice: "kokoro:af_heart" }
    : { text: t, spoken: t, voice: v.language === "en" ? "kokoro:af_heart"
      : v.country === "SA" ? "nabra:Nabra-Saudi-82M" : v.country === "EG" ? "nabra:Nabra-Egyptian" : "nabra:Nabra-82M" });
const out = `tools/video/out/${lesson.id}-${v.country}-${v.language}`;
mkdirSync(out, { recursive: true });
const srt = segments.map((s, i) => `${i + 1}\n00:00:${String(i * 4).padStart(2, "0")},000 --> 00:00:${String(i * 4 + 4).padStart(2, "0")},000\n${s.text.trim()}\n`).join("\n");
writeFileSync(`${out}/captions.srt`, srt);
writeFileSync(`${out}/plan.json`, JSON.stringify({ lesson: lesson.id, variant: v, segments,
  template: `${lesson.template}?country=${v.country}&lang=${v.language}`,
  captions: "faster-whisper timing check + authored SRT (libass/HarfBuzz burn-in)",
  assemble: `ffmpeg -i scene.mp4 -i narration.wav -vf subtitles=captions.srt -c:a aac -af loudnorm ${out}/final.mp4` }, null, 2));
console.log(JSON.stringify({ out, segments }, null, 2));
