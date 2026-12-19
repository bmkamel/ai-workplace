"""
Clean graduate journey E2E evidence harness (IR-18).

Runs a fresh-graduate account through the deterministic journey legs and
writes a stage-by-stage evidence record (JSON + screenshots). It never
creates accounts, never prints credentials, and refuses to touch the
production host unless BMK_E2E_ALLOW_PRODUCTION=1 is set explicitly by
the owner for a named test account.

Required environment:
  BMK_BASE_URL        isolated staging/preview origin (or localhost)
  BMK_E2E_EMAIL       fresh graduate test account email
  BMK_E2E_PASSWORD    fresh graduate test account password
Optional:
  BMK_E2E_ALLOW_PRODUCTION=1   owner-approved production test account
  BMK_E2E_OUT                  evidence directory (default: tests/e2e/graduate-evidence)
  BMK_E2E_MOBILE=1             run at a mobile viewport instead of desktop

Exit codes: 0 = every executed stage passed, 1 = a stage failed,
2 = BLOCKED (missing credentials or production guard) with the exact
blocker recorded in the evidence JSON. AI-graded legs (interview,
workspace evaluation) are recorded as observed/blocked, never as
reproducible-grade proof.
"""
import asyncio
import json
import os
import re
import sys
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse

BASE = os.environ.get("BMK_BASE_URL", "http://localhost:8080").rstrip("/")
EMAIL = os.environ.get("BMK_E2E_EMAIL", "")
PASSWORD = os.environ.get("BMK_E2E_PASSWORD", "")
ALLOW_PRODUCTION = os.environ.get("BMK_E2E_ALLOW_PRODUCTION") == "1"
MOBILE = os.environ.get("BMK_E2E_MOBILE") == "1"
OUT = Path(os.environ.get("BMK_E2E_OUT", Path(__file__).parent / "graduate-evidence"))
PRODUCTION_HOSTS = {"careersimulation.org", "www.careersimulation.org"}

STAGES = [
    "signin",
    "onboarding",
    "journey",
    "virtual-jobs",
    "dashboard",
    "transcript",
    "certificates",
    "persistence-relogin",
]


def masked_email(email: str) -> str:
    if "@" not in email:
        return "(missing)"
    local, domain = email.rsplit("@", 1)
    return f"{local[:1]}***@{domain}"


def write_evidence(record: dict) -> Path:
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / "evidence.json"
    path.write_text(json.dumps(record, ensure_ascii=False, indent=2))
    return path


def blocked_record(reason: str) -> dict:
    return {
        "kind": "clean-graduate-journey",
        "status": "BLOCKED",
        "blocker": reason,
        "baseUrl": BASE,
        "account": masked_email(EMAIL),
        "viewport": "mobile" if MOBILE else "desktop",
        "startedAtUtc": datetime.now(timezone.utc).isoformat(),
        "stages": [{"stage": stage, "status": "NOT_RUN"} for stage in STAGES],
        "note": "No live journey proof is claimed from a blocked run.",
    }


async def main() -> int:
    host = urlparse(BASE).hostname or ""
    if host in PRODUCTION_HOSTS and not ALLOW_PRODUCTION:
        record = blocked_record(
            "Production host refused: use an isolated environment, or set "
            "BMK_E2E_ALLOW_PRODUCTION=1 only for an owner-approved test account."
        )
        print(f"BLOCKED: {record['blocker']}")
        print(f"Evidence: {write_evidence(record)}")
        return 2
    if not EMAIL or not PASSWORD:
        record = blocked_record(
            "Fresh graduate test credentials missing: set BMK_E2E_EMAIL and "
            "BMK_E2E_PASSWORD for an isolated-environment account."
        )
        print(f"BLOCKED: {record['blocker']}")
        print(f"Evidence: {write_evidence(record)}")
        return 2

    try:
        from playwright.async_api import async_playwright
    except ImportError:
        record = blocked_record("Playwright is not installed in this environment.")
        print(f"BLOCKED: {record['blocker']}")
        print(f"Evidence: {write_evidence(record)}")
        return 2

    OUT.mkdir(parents=True, exist_ok=True)
    record = {
        "kind": "clean-graduate-journey",
        "status": "RUNNING",
        "baseUrl": BASE,
        "account": masked_email(EMAIL),
        "viewport": "mobile" if MOBILE else "desktop",
        "startedAtUtc": datetime.now(timezone.utc).isoformat(),
        "stages": [],
    }
    failures = 0

    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(headless=True)
        viewport = {"width": 390, "height": 844} if MOBILE else {"width": 1280, "height": 1000}
        context = await browser.new_context(viewport=viewport, is_mobile=MOBILE, has_touch=MOBILE)
        page = await context.new_page()
        console_errors: list[str] = []
        page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)

        async def stage(name: str, action) -> bool:
            nonlocal failures
            entry = {"stage": name, "status": "RUNNING", "url": page.url}
            try:
                detail = await action()
                entry.update({"status": "PASS", "detail": detail or "", "url": page.url})
            except Exception as error:  # record, never hide
                failures += 1
                entry.update({"status": "FAIL", "detail": str(error)[:500], "url": page.url})
            shot = OUT / f"{name}.png"
            try:
                await page.screenshot(path=str(shot))
                entry["screenshot"] = shot.name
            except Exception:
                pass
            record["stages"].append(entry)
            print(f"{entry['status']} {name} {entry.get('detail', '')}")
            return entry["status"] == "PASS"

        async def sign_in() -> str:
            await page.goto(f"{BASE}/auth?mode=signin&redirect=/onboarding", wait_until="domcontentloaded", timeout=30000)
            await page.locator('input[type="email"]').first.fill(EMAIL)
            await page.locator('input[type="password"]').first.fill(PASSWORD)
            await page.locator('button[type="submit"]').first.click()
            await page.wait_for_timeout(3000)
            if "/auth" in page.url:
                body = await page.locator("body").inner_text()
                raise AssertionError(f"Still on auth page after sign-in: {body[:200]!r}")
            return f"landed on {urlparse(page.url).path}"

        async def onboarding() -> str:
            await page.goto(f"{BASE}/onboarding", wait_until="domcontentloaded", timeout=30000)
            await page.wait_for_timeout(2500)
            if "/journey" in page.url:
                return "already completed; redirected to /journey"
            body = await page.locator("body").inner_text()
            if "تعذّر تحميل" in body or "could not be loaded" in body:
                raise AssertionError("Onboarding options failed to load (error state shown)")
            # Country: prefer Egypt (first in pack order), else first option.
            country = page.get_by_role("button", name=re.compile(r"مصر|Egypt")).first
            if await country.count() == 0:
                raise AssertionError("No Egypt country option found on onboarding step 1")
            await country.click()
            await page.wait_for_timeout(2000)
            # CV step is optional: skip/next.
            for label in ("تخطّي", "التالي", "Skip", "Next"):
                button = page.get_by_role("button", name=re.compile(label)).last
                if await button.count() and await button.is_enabled():
                    await button.click()
                    break
            await page.wait_for_timeout(2000)
            # Industry then level: first enabled option card each.
            for step_name in ("industry", "level"):
                options = page.locator("fieldset button:not([disabled])")
                count = await options.count()
                if count == 0:
                    raise AssertionError(f"No selectable {step_name} options")
                await options.first.click()
                await page.wait_for_timeout(2000)
            save = page.get_by_role("button", name=re.compile(r"حفظ ومتابعة|Save and continue")).first
            if await save.count() == 0:
                raise AssertionError("Onboarding review/save button not found")
            await save.click()
            await page.wait_for_timeout(3000)
            if "/journey" not in page.url:
                raise AssertionError(f"Onboarding did not reach /journey (at {page.url})")
            return "country/industry/level saved server-side; reached /journey"

        async def visit(path: str, needles: tuple[str, ...]) -> str:
            await page.goto(f"{BASE}{path}", wait_until="domcontentloaded", timeout=30000)
            await page.wait_for_timeout(2500)
            if "/auth" in page.url:
                raise AssertionError(f"{path} bounced to auth (session lost)")
            body = await page.locator("body").inner_text()
            if len(body.strip()) < 100:
                raise AssertionError(f"{path} rendered suspiciously little content")
            if needles and not any(needle in body for needle in needles):
                raise AssertionError(f"{path} missing expected content {needles}")
            return f"{path} rendered ({len(body.strip())} chars)"

        await stage("signin", sign_in)
        await stage("onboarding", onboarding)
        await stage("journey", lambda: visit("/journey", ("رحلتك", "Journey", "مرحلة", "stage")))
        await stage("virtual-jobs", lambda: visit("/virtual-jobs", ("الوظائف", "Virtual jobs", "وظيفة")))
        await stage("dashboard", lambda: visit("/dashboard", ("لوحة", "Dashboard", "مرحباً", "Welcome")))
        await stage("transcript", lambda: visit("/transcript", ("سجل", "Transcript", "خبرة", "Experience")))
        await stage("certificates", lambda: visit("/certificates", ("شهاد", "Certificate")))

        async def persistence() -> str:
            await context.clear_cookies()
            await page.evaluate("() => { try { localStorage.clear(); } catch {} }")
            detail = await sign_in()
            await page.goto(f"{BASE}/onboarding", wait_until="domcontentloaded", timeout=30000)
            await page.wait_for_timeout(2500)
            if "/journey" not in page.url:
                raise AssertionError("Completed onboarding did not persist across relogin")
            return f"relogin ok ({detail}); onboarding completion persisted"

        await stage("persistence-relogin", persistence)
        record["consoleErrors"] = console_errors[:20]
        await browser.close()

    record["finishedAtUtc"] = datetime.now(timezone.utc).isoformat()
    record["status"] = "FAIL" if failures else "PASS"
    record["note"] = (
        "Deterministic legs only. Interview/workspace AI grading, live AI, "
        "video, payment and SME sign-off are not proven by this run."
    )
    print(f"Evidence: {write_evidence(record)}")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
