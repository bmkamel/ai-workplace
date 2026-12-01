import fs from "node:fs";
import path from "node:path";

const root = process.argv[2] ? path.resolve(process.argv[2]) : process.cwd();
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

const failures = [];
const pkg = JSON.parse(read("package.json"));
for (const group of ["dependencies", "devDependencies"]) {
  for (const name of Object.keys(pkg[group] ?? {})) {
    if (name.startsWith("@lovable.dev/")) failures.push(`package.json still depends on ${name}`);
  }
}

const lock = read("bun.lock");
if (lock.includes("lovable-core-prod/sandbox-npm-cache")) failures.push("bun.lock still uses Lovable package cache");
if (lock.includes('"@lovable.dev/cloud-auth-js":')) failures.push("bun.lock still contains Lovable Cloud Auth package");
if (lock.includes('"@lovable.dev/vite-tanstack-config":')) failures.push("bun.lock still contains Lovable Vite config package");

const auth = read("src/routes/auth.tsx");
if (auth.includes("integrations/lovable") || auth.includes("lovable.auth")) failures.push("auth route still uses Lovable auth");
if (!auth.includes("supabase.auth.signInWithOAuth")) failures.push("auth route does not use Supabase OAuth");

const client = read("src/integrations/supabase/client.ts");
if (client.includes("brokeredPreviewStorage") || client.includes("previewAuthStorage")) failures.push("Supabase client still uses Lovable preview broker");

const vite = read("vite.config.ts");
if (vite.includes("@lovable.dev/")) failures.push("Vite config still imports Lovable tooling");
for (const required of ["tanstackStart", "viteReact", "tailwindcss", "tsconfigPaths", "nitro"]) {
  if (!vite.includes(required)) failures.push(`Vite config missing ${required}`);
}

for (const removed of ["src/integrations/lovable/index.ts", "src/integrations/supabase/previewAuthStorage.ts"]) {
  if (fs.existsSync(path.join(root, removed))) failures.push(`obsolete file still present: ${removed}`);
}


const forbiddenRuntimeTokens = [
  "@lovable.dev/",
  "LOVABLE_API_KEY",
  "ai.gateway.lovable.dev",
  "brokeredPreviewStorage",
  "integrations/lovable",
  "fonts.googleapis.com",
  "fonts.gstatic.com",
];
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return entry.isFile() && /\.(ts|tsx|js|jsx|mjs|cjs)$/.test(entry.name) ? [full] : [];
  });
}
for (const file of walk(path.join(root, "src"))) {
  const content = fs.readFileSync(file, "utf8");
  for (const token of forbiddenRuntimeTokens) {
    if (content.includes(token)) failures.push(`${path.relative(root, file)} still contains forbidden runtime dependency: ${token}`);
  }
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("MP-01 independence static gate passed");
