"""Browser smoke test intended to run only after OS-level outbound egress is denied."""
import asyncio
import json
import os
import sys
from pathlib import Path
from urllib.parse import urlparse
from playwright.async_api import async_playwright

BASE = os.environ.get("BMK_BASE_URL", "http://127.0.0.1:8080")
OUT = Path(__file__).parent / "screenshots_isolated"
OUT.mkdir(exist_ok=True)

PAGES = ["/", "/about", "/auth", "/academies", "/career-paths", "/status"]
ALLOWED_HOSTS = {"127.0.0.1", "localhost"}
PLACEHOLDERS = ("REPLACE this", "data-lovable-blank-page-placeholder", "PlaceholderIndex", "Lorem ipsum")

async def main():
    failures = []
    attempted_external = set()
    results = []

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        ctx = await browser.new_context(viewport={"width": 1280, "height": 900})

        for path in PAGES:
            page = await ctx.new_page()
            console_errors = []
            page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)

            def request_seen(req):
                host = urlparse(req.url).hostname
                if host and host not in ALLOWED_HOSTS and not req.url.startswith("data:"):
                    attempted_external.add(req.url)
            page.on("request", request_seen)

            err = None
            status = None
            try:
                resp = await page.goto(BASE + path, wait_until="domcontentloaded", timeout=20000)
                status = resp.status if resp else None
                await page.wait_for_timeout(500)
                html = await page.content()
                title = await page.title()
                if path == "/academies":
                    await page.get_by_test_id("video-hero-unavailable").wait_for(state="visible", timeout=3000)
                    body_text = await page.locator("body").inner_text()
                    if "Unable to play media" in body_text:
                        err = "native video playback error leaked instead of the fallback"
                if path == "/status":
                    body_text = await page.locator("body").inner_text()
                    unverified_labels = ("Service health is currently unverified", "غير متحقق")
                    if not any(label in body_text for label in unverified_labels):
                        err = "service health is not presented as unverified"
                if status is None or status >= 400:
                    err = f"HTTP {status}"
                for needle in PLACEHOLDERS:
                    if needle in html:
                        err = f"placeholder found: {needle}"
                if len(html) < 500:
                    err = (err + " | " if err else "") + "rendered HTML unexpectedly small"
                shot = OUT / (path.strip("/").replace("/", "_") or "home")
                await page.screenshot(path=str(shot.with_suffix(".png")), full_page=False)
                results.append({"path": path, "status": status, "title": title, "console_errors": console_errors[:10], "error": err})
            except Exception as exc:
                err = f"{type(exc).__name__}: {exc}"
                results.append({"path": path, "status": status, "title": "", "console_errors": console_errors[:10], "error": err})
            if err:
                failures.append({"path": path, "error": err})
            await page.close()

        await browser.close()

    report = {
        "base": BASE,
        "pages": results,
        "external_requests_attempted": sorted(attempted_external),
        "failures": failures,
    }
    (OUT / "summary.json").write_text(json.dumps(report, ensure_ascii=False, indent=2))

    if attempted_external:
        print("External requests attempted while egress denied:")
        for url in sorted(attempted_external):
            print(url)
        failures.append({"path": "*", "error": "external network request attempted"})

    print(json.dumps(report, ensure_ascii=False, indent=2))
    if failures:
        sys.exit(1)

if __name__ == "__main__":
    asyncio.run(main())
