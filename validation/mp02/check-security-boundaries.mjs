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

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("MP-02 source security boundary gate passed");
