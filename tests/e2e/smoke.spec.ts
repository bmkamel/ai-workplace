import { test, expect } from "@playwright/test";

test("homepage loads with correct title", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/BMK/);
  await expect(page.locator("body")).toBeVisible();
});

test("auth page renders login form", async ({ page }) => {
  await page.goto("/auth");
  await expect(page.locator('input[type="email"]')).toBeVisible();
  await expect(page.locator('input[type="password"]')).toBeVisible();
  await expect(page.locator('button[type="submit"]')).toBeVisible();
});

test("tools page has calculator sections", async ({ page }) => {
  await page.goto("/tools");
  await expect(page.locator("#depreciation")).toBeVisible();
  await expect(page.locator("#vat")).toBeVisible();
  await expect(page.locator("#loan")).toBeVisible();
});

test("404 page renders for invalid URLs", async ({ page }) => {
  await page.goto("/this-page-does-not-exist-xyz");
  await expect(page.locator("text=404")).toBeVisible();
  await expect(page.locator("text=/غير موجودة|not found/i")).toBeVisible();
});
