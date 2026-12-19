"""
Clean graduate journey E2E evidence harness (IR-18) — Group 2 v2.

Honesty contract: this harness NEVER claims a full clean live journey
from partial legs. Overall status is PASS only when every REQUIRED stage
passed on a genuinely fresh account in an isolated environment; stages
that need a live browser/owner input (real signup+consent, AI interview,
server-graded task submission with attempt ids) are recorded BLOCKED /
OBSERVED, which makes the overall result PARTIAL (exit 3), not PASS.

Environment guard (allowlist, not denylist): only localhost/127.0.0.1 or
the exact origin in BMK_E2E_ISOLATED_ORIGIN may run. Production hosts and
Lovable preview hosts (which share the production database) are refused
unless BMK_E2E_ALLOW_PRODUCTION=1 AND the host is the production host,
for one owner-approved named test account.

Required: BMK_BASE_URL, BMK_E2E_EMAIL, BMK_E2E_PASSWORD
Optional: BMK_E2E_ISOLATED_ORIGIN, BMK_E2E_ALLOW_PRODUCTION=1,
  BMK_E2E_MOBILE=1, BMK_E2E_LANG=ar|en, BMK_E2E_COMMIT_SHA,
  BMK_E2E_EMAIL_2 / BMK_E2E_PASSWORD_2 (cross-user denial),
  BMK_E2E_ALLOW_RESUME=1 (resumed account: never a clean PASS),
  BMK_E2E_OUT (evidence root; each run gets a timestamped subdir)

Exit: 0 PASS (all required), 1 FAIL, 2 BLOCKED (guard/credentials),
3 PARTIAL (deterministic legs passed, required live legs still blocked).
Cleanup: this harness creates no accounts and deletes nothing. See
docs/reviews/group2-graduate-journey-acceptance-20261219.md cleanup plan.
"""
import asyncio
import json
import os
import re
import sys
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse
from zoneinfo import ZoneInfo

BASE = os.environ.get("BMK_BASE_URL", "http://localhost:8080").rstrip("/")
EMAIL = os.environ.get("BMK_E2E_EMAIL", "")
PASSWORD = os.environ.get("BMK_E2E_PASSWORD", "")
EMAIL2 = os.environ.get("BMK_E2E_EMAIL_2", "")
PASSWORD2 = os.environ.get("BMK_E2E_PASSWORD_2", "")
ALLOW_PRODUCTION = os.environ.get("BMK_E2E_ALLOW_PRODUCTION") == "1"
ALLOW_RESUME = os.environ.get("BMK_E2E_ALLOW_RESUME") == "1"
ISOLATED_ORIGIN = os.environ.get("BMK_E2E_ISOLATED_ORIGIN", "").rstrip("/")
MOBILE = os.environ.get("BMK_E2E_MOBILE") == "1"
LANG = os.environ.get("BMK_E2E_LANG", "ar")
COMMIT_SHA = os.environ.get("BMK_E2E_COMMIT_SHA", "(unset)")
OUT_ROOT = Path(os.environ.get("BMK_E2E_OUT", Path(__file__).parent / "graduate-evidence"))
RUN_ID = datetime.now(ZoneInfo("Asia/Dubai")).strftime("%Y%m%d-%H%M%S-%f")
OUT = OUT_ROOT / f"{RUN_ID}-{'mobile' if MOBILE else 'desktop'}-{LANG}"
PRODUCTION_HOSTS = {"careersimulation.org", "www.careersimulation.org"}
SHARED_DB_SUFFIXES = (".lovable.app", ".lovable.dev", ".lovableproject.com")
LOCAL_HOSTS = {"localhost", "127.0.0.1", "::1"}
ERROR_NEEDLES = ("تعذّر تحميل", "could not be loaded", "حدث خطأ", "Something went wrong")

# stage -> required for a clean PASS. Blocked required stage => PARTIAL.
STAGES = {
    "visitor-home": True, "signup-consent": True, "signin": True,
    "onboarding": True, "assessment": True, "journey": True,
    "virtual-jobs": True, "virtual-offers": True, "contracts": True,
    "workspace": True, "meetings": True, "erp-fb60": True,
    "office-skills": True, "country-packs": True, "dashboard": True,
    "transcript": True, "certificates-gate": True, "cv-builder": True,
    "cross-user-denial": True, "persistence-relogin": True,
    "ai-interview-observed": False,
}
BLOCKED_REASONS = {
    "signup-consent": "Real signup creates an account: run only on isolated staging or one owner-approved named production test account; consent-version read-back needs server evidence.",
    "ai-interview-observed": "AI grading is observed-only and not proven by this run, never credential evidence (Group 5 live-provider proof).",
}


def masked(email: str) -> str:
    if "@" not in email:
        return "(missing)"
    local, domain = email.rsplit("@", 1)
    return f"{local[:1]}***@{domain}"


def guard() -> str | None:
    host = (urlparse(BASE).hostname or "").lower()
    if host in PRODUCTION_HOSTS:
        return None if ALLOW_PRODUCTION else "Production host refused without BMK_E2E_ALLOW_PRODUCTION=1 for one owner-approved named test account."
    if host.endswith(SHARED_DB_SUFFIXES):
        return "Lovable preview host refused: preview and production share one database, so this is not an isolated clean journey."
    if host in LOCAL_HOSTS:
        return None
    if ISOLATED_ORIGIN and BASE == ISOLATED_ORIGIN:
        return None
    return "Origin not allowlisted: use localhost or set BMK_E2E_ISOLATED_ORIGIN to the exact isolated staging origin."


def base_record(status: str) -> dict:
    now = datetime.now(ZoneInfo("Asia/Dubai"))
    return {
        "kind": "clean-graduate-journey", "status": status, "runId": RUN_ID,
        "commitSha": COMMIT_SHA, "baseUrl": BASE, "account": masked(EMAIL),
        "secondAccount": masked(EMAIL2) if EMAIL2 else None,
        "viewport": "390x844" if MOBILE else "1280x1000", "language": LANG,
        "startedAtAsiaDubai": now.isoformat(),
        "startedAtUtc": datetime.now(timezone.utc).isoformat(),
        "stages": [], "consoleErrors": [],
        "cleanup": "No account created, nothing deleted by harness. Retire/delete the named test account and its rows per acceptance-doc cleanup plan; verify leftover rows = 0 before ACCEPTED moves.",
        "note": "PARTIAL/BLOCKED is not a live clean-journey proof. ACCEPTED stays 0 until a full PASS record exists and the owner accepts it.",
    }


def write_evidence(record: dict) -> Path:
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / "evidence.json"
    path.write_text(json.dumps(record, ensure_ascii=False, indent=2))
    return path


async def main() -> int:
    reason = guard()
    if reason or not EMAIL or not PASSWORD:
        record = base_record("BLOCKED")
        record["blocker"] = reason or "Fresh graduate credentials missing: set BMK_E2E_EMAIL and BMK_E2E_PASSWORD (isolated environment)."
        record["stages"] = [{"stage": s, "status": "NOT_RUN", "required": r} for s, r in STAGES.items()]
        print(f"BLOCKED: {record['blocker']}\nEvidence: {write_evidence(record)}")
        return 2
    try:
        from playwright.async_api import async_playwright
    except ImportError:
        record = base_record("BLOCKED")
        record["blocker"] = "Playwright is not installed in this environment."
        record["stages"] = [{"stage": s, "status": "NOT_RUN", "required": r} for s, r in STAGES.items()]
        print(f"BLOCKED: {record['blocker']}\nEvidence: {write_evidence(record)}")
        return 2

    record = base_record("RUNNING")
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        viewport = {"width": 390, "height": 844} if MOBILE else {"width": 1280, "height": 1000}
        context = await browser.new_context(viewport=viewport, is_mobile=MOBILE, has_touch=MOBILE)
        page = await context.new_page()
        page.on("console", lambda m: record["consoleErrors"].append(m.text[:300]) if m.type == "error" else None)

        async def stage(name, action=None, blocked=None):
            entry = {"stage": name, "required": STAGES[name], "status": "RUNNING", "url": page.url}
            if blocked:
                entry.update(status="BLOCKED", detail=blocked)
            else:
                try:
                    entry.update(status="PASS", detail=(await action()) or "", url=page.url)
                except Exception as error:
                    entry.update(status="FAIL", detail=str(error)[:500], url=page.url)
            try:
                OUT.mkdir(parents=True, exist_ok=True)
                await page.screenshot(path=str(OUT / f"{name}.png"))
                entry["screenshot"] = f"{name}.png"
            except Exception:
                pass
            record["stages"].append(entry)
            print(f"{entry['status']} {name} {entry.get('detail', '')[:160]}")

        async def visit(path, needles):
            await page.goto(f"{BASE}{path}", wait_until="domcontentloaded", timeout=30000)
            await page.wait_for_timeout(2500)
            if "/auth" in page.url and path != "/":
                raise AssertionError(f"{path} bounced to auth (session lost)")
            body = await page.locator("body").inner_text()
            if any(n in body for n in ERROR_NEEDLES):
                raise AssertionError(f"{path} shows an error state")
            if len(body.strip()) < 100:
                raise AssertionError(f"{path} rendered suspiciously little content")
            if needles and not any(n in body for n in needles):
                raise AssertionError(f"{path} missing expected content {needles}")
            return f"{path} rendered ({len(body.strip())} chars); visit only, no server-graded attempt claimed"

        async def sign_in(email=EMAIL, password=PASSWORD):
            await page.goto(f"{BASE}/auth?mode=signin&redirect=/onboarding", wait_until="domcontentloaded", timeout=30000)
            await page.locator('input[type="email"]').first.fill(email)
            await page.locator('input[type="password"]').first.fill(password)
            await page.locator('button[type="submit"]').first.click()
            await page.wait_for_timeout(3000)
            if "/auth" in page.url:
                raise AssertionError("Still on auth page after sign-in")
            return f"landed on {urlparse(page.url).path}"

        async def onboarding():
            await page.goto(f"{BASE}/onboarding", wait_until="domcontentloaded", timeout=30000)
            await page.wait_for_timeout(2500)
            if "/journey" in page.url:
                if not ALLOW_RESUME:
                    raise AssertionError("Account already completed onboarding: not a clean fresh graduate (set BMK_E2E_ALLOW_RESUME=1 only for a resumed, non-clean run)")
                return "RESUMED account (not clean); onboarding already completed"
            body = await page.locator("body").inner_text()
            if any(n in body for n in ERROR_NEEDLES):
                raise AssertionError("Onboarding options failed to load")
            country = page.get_by_role("button", name=re.compile(r"مصر|Egypt")).first
            if await country.count() == 0:
                raise AssertionError("No Egypt country option (pack order Egypt, Saudi Arabia, UAE)")
            await country.click(); await page.wait_for_timeout(2000)
            for label in ("تخطّي", "التالي", "Skip", "Next"):
                btn = page.get_by_role("button", name=re.compile(label)).last
                if await btn.count() and await btn.is_enabled():
                    await btn.click(); break
            await page.wait_for_timeout(2000)
            for step_name in ("industry", "level"):
                options = page.locator("fieldset button:not([disabled])")
                if await options.count() == 0:
                    raise AssertionError(f"No selectable {step_name} options")
                await options.first.click(); await page.wait_for_timeout(2000)
            save = page.get_by_role("button", name=re.compile(r"حفظ ومتابعة|Save and continue")).first
            if await save.count() == 0:
                raise AssertionError("Onboarding save button not found")
            await save.click(); await page.wait_for_timeout(3000)
            if "/journey" not in page.url:
                raise AssertionError(f"Onboarding did not reach /journey (at {page.url})")
            return "Egypt/industry/level saved; reached /journey"

        async def cross_user():
            if not EMAIL2 or not PASSWORD2:
                raise AssertionError("Second learner credentials missing (BMK_E2E_EMAIL_2/PASSWORD_2): cross-user denial not proven")
            await context.clear_cookies()
            await page.evaluate("() => { try { localStorage.clear(); sessionStorage.clear(); } catch {} }")
            await sign_in(EMAIL2, PASSWORD2)
            detail = await visit("/transcript", ("سجل", "Transcript", "خبرة", "Experience"))
            return f"second learner sees own transcript only (visit-level; server row denial needs attempt-id check): {detail}"

        async def persistence():
            await context.clear_cookies()
            await page.evaluate("() => { try { localStorage.clear(); sessionStorage.clear(); } catch {} }")
            await sign_in()
            await page.goto(f"{BASE}/onboarding", wait_until="domcontentloaded", timeout=30000)
            await page.wait_for_timeout(2500)
            if "/journey" not in page.url:
                raise AssertionError("Completed onboarding did not persist across relogin")
            return "relogin ok; onboarding completion persisted"

        await stage("visitor-home", lambda: visit("/", ("BMK", "Career", "مهن", "خريج")))
        await stage("signup-consent", blocked=BLOCKED_REASONS["signup-consent"])
        await stage("signin", sign_in)
        await stage("onboarding", onboarding)
        for name, path, needles in [
            ("assessment", "/assessment", ("تقييم", "Assessment")),
            ("journey", "/journey", ("رحلتك", "Journey", "مرحلة")),
            ("virtual-jobs", "/virtual-jobs", ("الوظائف", "Virtual jobs", "وظيفة")),
            ("virtual-offers", "/virtual-offers", ("عرض", "Offer")),
            ("contracts", "/contracts", ("عقد", "Contract")),
            ("workspace", "/workspace", ("مساحة", "Workspace", "عمل")),
            ("meetings", "/meetings", ("اجتماع", "Meeting")),
            ("erp-fb60", "/erp-sap/fb60", ("FB60", "فاتورة", "Invoice")),
            ("office-skills", "/office-skills", ("Excel", "Office", "مكتب")),
            ("country-packs", "/country-packs", ("مصر", "Egypt", "دولة", "Country")),
            ("dashboard", "/dashboard", ("لوحة", "Dashboard", "مرحباً", "Welcome")),
            ("transcript", "/transcript", ("سجل", "Transcript", "خبرة", "Experience")),
            ("certificates-gate", "/certificates", ("شهاد", "Certificate")),
            ("cv-builder", "/cv-builder", ("سيرة", "CV", "Resume")),
        ]:
            await stage(name, lambda p=path, n=needles: visit(p, n))
        await stage("ai-interview-observed", blocked=BLOCKED_REASONS["ai-interview-observed"])
        await stage("cross-user-denial", cross_user)
        await stage("persistence-relogin", persistence)
        await browser.close()

    record["finishedAtAsiaDubai"] = datetime.now(ZoneInfo("Asia/Dubai")).isoformat()
    failed = [s for s in record["stages"] if s["status"] == "FAIL"]
    blocked_required = [s for s in record["stages"] if s["required"] and s["status"] in ("BLOCKED", "NOT_RUN")]
    if record["consoleErrors"]:
        failed.append({"stage": "console-errors", "detail": f"{len(record['consoleErrors'])} console error(s)"})
    if ALLOW_RESUME:
        blocked_required.append({"stage": "clean-state", "detail": "resumed account"})
    record["status"] = "FAIL" if failed else ("PARTIAL" if blocked_required else "PASS")
    record["failedStages"] = [s["stage"] for s in failed]
    record["blockedRequiredStages"] = [s["stage"] for s in blocked_required]
    print(f"{record['status']} Evidence: {write_evidence(record)}")
    return 1 if failed else (3 if blocked_required else 0)


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
