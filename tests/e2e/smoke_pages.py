"""
BMK Smoke Tests — فحوصات QA للصفحات والوظائف الأساسية (IR-02).

تتحقق من:
  - استجابة كل مسار عام رئيسي (HTTP < 400 + render فعلي)، بما فيه الأسعار
    والصفحات القانونية (/pricing, /terms, /privacy, /refund-policy)
  - وجود عنوان H1 غير فارغ ومحتوى متوقع خاص بكل صفحة (لا يكفي HTTP 200)
  - عنوان مستند غير فارغ، وسم lang/dir، ونص عربي عند اللغة العربية
  - عدم وجود نصوص placeholder
  - عدم وجود أخطاء console بمستوى error أو طلبات شبكة >= 500 داخل localhost
  - مرور جوال (390px) للصفحات الحرجة: H1 ظاهر ولا تجاوز أفقي
  - اختبار سلبي: مسار غير موجود يعرض 404
  - تحذيرات وصول (صور بلا alt، عناصر تفاعلية بلا اسم) تُطبع ولا تُخفى

حدود صريحة: هذا فحص مسارات عامة بلا مصادقة. لا يثبت رحلة مستخدم مسجل؛
ذلك يحتاج بيئة staging معزولة (IR-03/IR-18) ولا يُدّعى هنا.
"""
import asyncio, sys, os, json, re
from pathlib import Path
from playwright.async_api import async_playwright

BASE = os.environ.get("BMK_BASE_URL", "http://localhost:8080")
OUT = Path(__file__).parent / "screenshots_smoke"
OUT.mkdir(exist_ok=True)

# (path, label, expected needles — يكفي وجود واحد منها في نص الصفحة أو عنوانها)
PAGES = [
    ("/",                  "الصفحة الرئيسية", ("BMK",)),
    ("/about",             "عن المنصة", ("BMK",)),
    ("/contact",           "تواصل معنا", ("info@careersimulation.org", "تواصل")),
    ("/pricing",           "الأسعار", ("الأسعار", "مجاني", "Pricing")),
    ("/terms",             "الشروط والأحكام", ("الشروط والأحكام", "Terms and Conditions")),
    ("/privacy",           "سياسة الخصوصية", ("سياسة الخصوصية", "Privacy Policy")),
    ("/refund-policy",     "سياسة عدم الاسترداد", ("عدم الاسترداد", "No-Refund")),
    ("/career-paths",      "المسارات المهنية", ("BMK",)),
    ("/academies",         "الأكاديميات", ("BMK",)),
    ("/for-organizations", "للمؤسسات", ("BMK",)),
    ("/jobs",              "الوظائف الافتراضية", ("BMK",)),
    ("/simulation",        "المحاكاة", ("BMK",)),
    ("/assessment",        "التقييم", ("BMK",)),
    ("/coa-templates",     "قوالب COA", ("BMK",)),
    ("/intellectual-property", "الملكية الفكرية", ("BMK",)),
    ("/status",            "حالة النظام", ("BMK",)),
    ("/auth",              "تسجيل الدخول", ("BMK",)),
]

# صفحات حرجة تُفحص أيضاً بعرض جوال
MOBILE_PATHS = {"/", "/pricing", "/terms", "/auth"}

PLACEHOLDER_NEEDLES = [
    "REPLACE this",
    "data-lovable-blank-page-placeholder",
    "PlaceholderIndex",
    "Lorem ipsum",
]

ARABIC = re.compile(r"[\u0600-\u06FF]")


async def check_page(ctx, path, label, needles, viewport, expect_not_found=False):
    page = await ctx.new_page()
    console_errors, net_errors, asset_404s = [], [], []
    page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
    page.on("response", lambda r: net_errors.append(f"{r.status} {r.url}")
            if r.status >= 500 and "localhost" in r.url else None)
    page.on("response", lambda r: asset_404s.append(r.url)
            if 400 <= r.status < 500 and "/__l5e/" in r.url else None)

    errors, warnings = [], []
    status_code, h1, title, lang = None, None, None, None
    try:
        resp = await page.goto(BASE + path, wait_until="domcontentloaded", timeout=20000)
        status_code = resp.status if resp else None
        await page.wait_for_timeout(800)
        try:
            await page.wait_for_load_state("domcontentloaded", timeout=5000)
        except Exception:
            pass
        await page.wait_for_timeout(800)
        html = await page.content()
        body_text = await page.locator("body").inner_text()
        title = await page.title()
        h1 = await page.locator("h1").first.text_content() if await page.locator("h1").count() else None
        meta = await page.evaluate("""() => ({
            lang: document.documentElement.lang || '',
            dir: document.documentElement.dir || '',
            imgsNoAlt: [...document.images].filter(i => !i.hasAttribute('alt')).length,
            unnamed: [...document.querySelectorAll('button, a[href]')]
              .filter(e => !(e.textContent || '').trim() && !e.getAttribute('aria-label') && !e.getAttribute('title')).length,
            overflow: document.documentElement.scrollWidth - window.innerWidth,
        })""")
        lang = meta["lang"]

        # فيديوهات تسويقية تُقدَّم من بيئة Lovable فقط؛ غيابها في CI ليس كسرًا للصفحة.
        for _ in range(len(asset_404s)):
            for j, m in enumerate(console_errors):
                if m.startswith("Failed to load resource"):
                    console_errors.pop(j); break
        for u in asset_404s:
            print("     asset 404 (ignored):", u)
        # CI بلا أسرار Supabase عمداً؛ رسالة غياب البيئة ليست عيب صفحة.
        kept = []
        for m in console_errors:
            if expect_not_found and m.startswith("Failed to load resource") and "404" in m:
                # الاختبار السلبي يتوقع 404؛ خطأ تحميل المورد هذا هو الدليل نفسه لا عيب إضافي.
                print("     expected-404 console error (ignored):", m[:160])
            elif "Missing Supabase environment variable" in m:
                print("     supabase-env console error (ignored in CI):", m[:160])
            else:
                kept.append(m)
        console_errors = kept

        if expect_not_found:
            if not (status_code == 404 or "404" in (h1 or "") or "404" in body_text):
                errors.append(f"negative route did not show 404 (status={status_code}, h1={h1!r})")
        elif status_code and status_code >= 400:
            errors.append(f"HTTP {status_code}")
        if not h1 or len(h1.strip()) < 2:
            errors.append("missing/empty H1")
        if not title or not title.strip():
            errors.append("missing document title")
        if not lang:
            errors.append("missing html lang")
        if lang.startswith("ar") and not ARABIC.search(body_text):
            errors.append("lang=ar but no Arabic text rendered")
        if len(body_text.strip()) < 100:
            errors.append(f"suspiciously short body text ({len(body_text.strip())} chars)")
        if needles and not any(n in body_text or n in (title or "") for n in needles):
            errors.append(f"expected content not found: {needles}")
        for needle in PLACEHOLDER_NEEDLES:
            if needle in html:
                errors.append(f"placeholder found: {needle}")
        if viewport == "mobile" and meta["overflow"] > 1:
            errors.append(f"horizontal overflow on mobile: {meta['overflow']}px")
        if meta["imgsNoAlt"]:
            warnings.append(f"images without alt: {meta['imgsNoAlt']}")
        if meta["unnamed"]:
            warnings.append(f"interactive elements without accessible name: {meta['unnamed']}")
        if console_errors:
            errors.append(f"console errors: {len(console_errors)}")
            for msg in console_errors[:3]:
                print(f"    console-error: {msg[:300]}")
                print(f"::error title=console {viewport} {path}::{msg[:300]}")
        if net_errors:
            errors.append(f"5xx: {len(net_errors)}")
            for msg in net_errors[:3]:
                print(f"    net-5xx: {msg[:300]}")

        shot = OUT / f"{viewport}-{path.strip('/').replace('/', '_') or 'home'}.png"
        await page.screenshot(path=str(shot))
    except Exception as e:
        errors.append(f"exception: {e}")

    row = {"path": path, "label": label, "viewport": viewport, "status": status_code,
           "h1": (h1 or "").strip()[:80], "title": (title or "")[:80], "lang": lang,
           "warnings": warnings, "error": " | ".join(errors) or None}
    print(("FAIL " if errors else "PASS "), viewport, path, "—", row["error"] or f"ok (h1={row['h1']!r})")
    for w in warnings:
        print("     a11y warning:", w)
    await page.close()
    return row


async def main():
    summary = []
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        desktop = await browser.new_context(viewport={"width": 1280, "height": 1800})
        for path, label, needles in PAGES:
            summary.append(await check_page(desktop, path, label, needles, "desktop"))
        # اختبار سلبي: مسار غير موجود يجب أن يعرض 404 لا صفحة فارغة ناجحة
        summary.append(await check_page(desktop, "/__ir02_no_such_route__", "مسار غير موجود",
                                        (), "desktop", expect_not_found=True))
        mobile = await browser.new_context(viewport={"width": 390, "height": 844},
                                           is_mobile=True, has_touch=True)
        for path, label, needles in PAGES:
            if path in MOBILE_PATHS:
                summary.append(await check_page(mobile, path, label, needles, "mobile"))
        await browser.close()

    failures = [r for r in summary if r["error"]]
    for r in failures:
        print(f"::error title=smoke {r['viewport']} {r['path']}::{r['error']}")
    (OUT / "summary.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2))
    print(f"\nTotal: {len(summary)}  Pass: {len(summary)-len(failures)}  Fail: {len(failures)}")
    print("Scope: public routes only, unauthenticated. Authenticated E2E NOT RUN "
          "(needs isolated staging, IR-03/IR-18).")
    if failures:
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())
