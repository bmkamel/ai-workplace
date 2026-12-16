#!/usr/bin/env node
/** Report which production tools exist on this machine; missing = honest
 * "install" line, never a silent skip. */
import { execFileSync } from "node:child_process";
const tools = [["ffmpeg", ["-version"]], ["node", ["-v"]], ["python3", ["-V"]],
  ["hyperframes", ["--version"]], ["whisper", ["--help"]]];
for (const [name, args] of tools) {
  try { console.log(name, "OK", execFileSync(name, args, { encoding: "utf8" }).split("\n")[0]); }
  catch { console.log(name, "MISSING — see tools/video/README.md install section"); }
}
console.log("models: Nabra (ar) / Kokoro (en) are downloaded per README; not bundled in git.");
