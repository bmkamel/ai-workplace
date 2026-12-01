import fs from "node:fs";

const route = fs.readFileSync("src/routes/_authenticated/academy.$slug.tsx", "utf8");
const server = fs.readFileSync("src/lib/academy.functions.ts", "utf8");
const payment = fs.readFileSync("src/lib/payment-gateway.server.ts", "utf8");
const paypal = fs.readFileSync("src/lib/paypal.functions.ts", "utf8");

const failures = [];
if (route.includes('.from("academy_quizzes")')) failures.push("academy route still reads quiz table directly");
if (!route.includes("getQuizQuestions")) failures.push("academy route is not using safe server question loader");
if (!server.includes('.select("id, position, question_en, question_ar, options")')) failures.push("question loader safe allowlist missing");
if (!server.includes('.select("id, position, correct_index, options, explanation_en, explanation_ar")')) failures.push("server grader answer access missing");
if (!payment.includes("assertPaidLaunchApproved")) failures.push("Stripe direct path lacks paid launch guard");
if (!paypal.includes("assertPaidLaunchApproved")) failures.push("PayPal creation path lacks paid launch guard");

const aiGateway = fs.readFileSync("src/lib/ai-gateway.server.ts", "utf8");
const aiProviders = fs.readFileSync("src/lib/ai-providers.functions.ts", "utf8");
const integrationStore = fs.readFileSync("src/lib/integration-keys.server.ts", "utf8");
const integrations = fs.readFileSync("src/lib/integrations.functions.ts", "utf8");
if (aiGateway.includes('.from("ai_provider_keys")')) failures.push("AI gateway still reads plaintext provider keys from DB");
if (aiProviders.includes("api_key: data.apiKey")) failures.push("provider admin path still persists plaintext API keys");
if (integrationStore.includes('.select("provider,label,api_key')) failures.push("integration secret loader still selects DB plaintext key");
if (integrations.includes("? { api_key: data.api_key }")) failures.push("integration admin path still persists plaintext API keys");

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("MP-02 source security boundary gate passed");

const profileRoute = fs.readFileSync("src/routes/_authenticated/profile.tsx", "utf8");
const avatarServer = fs.readFileSync("src/lib/avatar.functions.ts", "utf8");
if (profileRoute.includes('storage.from("avatars").upload')) failures.push("profile route still writes private storage directly");
if (!profileRoute.includes("uploadAvatar")) failures.push("profile route missing authenticated avatar upload server boundary");
if (!avatarServer.includes("validatedAvatarBytes")) failures.push("server avatar upload lacks content signature validation");
