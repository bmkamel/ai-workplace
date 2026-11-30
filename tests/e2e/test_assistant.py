"""Auto-sign-in BMK Assistant flow: sign in via Supabase REST → inject session → send a message → verify persisted."""
# Fail closed before importing Playwright, reading secrets or making network requests.
raise SystemExit('Legacy E2E quarantined: isolated restore and rewritten tests required')

import asyncio, json, os, sys
from pathlib import Path
import urllib.request
from playwright.async_api import async_playwright

SCREENSHOTS = Path(__file__).parent / "screenshots"
SCREENSHOTS.mkdir(parents=True, exist_ok=True)

SUPABASE_URL = os.environ["VITE_SUPABASE_URL"]
ANON_KEY = os.environ["VITE_SUPABASE_PUBLISHABLE_KEY"]
SERVICE_KEY = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
PROJECT_REF = SUPABASE_URL.split("//")[1].split(".")[0]
STORAGE_KEY = f"sb-{PROJECT_REF}-auth-token"
EMAIL = "playwright-test@bmk.local"
PASSWORD = "PlaywrightTest!2026"
APP = "http://localhost:8080"


def sign_in():
    """Exchange email+password for a Supabase session via the public Auth REST endpoint."""
    req = urllib.request.Request(
        f"{SUPABASE_URL}/auth/v1/token?grant_type=password",
        data=json.dumps({"email": EMAIL, "password": PASSWORD}).encode(),
        headers={"apikey": ANON_KEY, "Content-Type": "application/json"},
        method="POST",
    )
    return json.loads(urllib.request.urlopen(req).read())


def count_rows(user_id):
    """Count assistant conversations and messages for the test user via service role."""
    out = {}
    for table in ("assistant_conversations", "assistant_messages"):
        col = "user_id" if table == "assistant_conversations" else "conversation_id"
        if table == "assistant_messages":
            # filter via embedded conversation user
            url = f"{SUPABASE_URL}/rest/v1/{table}?select=id,conversation_id,role,content&order=created_at.desc&limit=10"
        else:
            url = f"{SUPABASE_URL}/rest/v1/{table}?{col}=eq.{user_id}&select=id,title,updated_at&order=updated_at.desc"
        req = urllib.request.Request(url, headers={"apikey": SERVICE_KEY, "Authorization": f"Bearer {SERVICE_KEY}"})
        out[table] = json.loads(urllib.request.urlopen(req).read())
    return out


async def main():
    session = sign_in()
    user_id = session["user"]["id"]
    print(f"signed in: user_id={user_id}, expires_at={session.get('expires_at')}")

    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        ctx = await browser.new_context(viewport={"width": 1280, "height": 1800})
        page = await ctx.new_page()
        page.on("console", lambda m: print(f"[console.{m.type}] {m.text[:400]}"))

        # 1. Establish localhost origin so localStorage write lands there
        await page.goto(APP, wait_until="domcontentloaded")
        await page.evaluate(f"window.localStorage.setItem({json.dumps(STORAGE_KEY)}, {json.dumps(json.dumps(session))})")
        await page.screenshot(path=str(SCREENSHOTS / "1_home_signed_in.png"))

        # 2. Open the assistant
        await page.goto(f"{APP}/assistant", wait_until="domcontentloaded")
        await page.wait_for_load_state("networkidle", timeout=15000)
        await page.screenshot(path=str(SCREENSHOTS / "2_assistant_loaded.png"))
        print("assistant url:", page.url)
        if "/auth" in page.url:
            print("FAIL: redirected to /auth — session not accepted")
            await browser.close(); sys.exit(1)

        # 3. Send a message
        textarea = page.locator("textarea").first
        await textarea.wait_for(state="visible", timeout=10000)
        await textarea.fill("اختبار آلي: ما هي المعادلة المحاسبية الأساسية؟ أجب في جملة واحدة.")
        await page.screenshot(path=str(SCREENSHOTS / "3_message_typed.png"))

        # Submit: click the Send button (lucide Send icon)
        await page.locator("button:has(svg.lucide-send), button[type='submit']").first.click()
        print("message sent, waiting for assistant reply…")

        # 4. Wait for assistant bubble to appear (response added to messages)
        try:
            await page.wait_for_function(
                "() => document.querySelectorAll('[class*=\"whitespace-pre-wrap\"], .prose, article').length >= 2",
                timeout=45000,
            )
        except Exception:
            pass
        await page.wait_for_timeout(2000)
        await page.screenshot(path=str(SCREENSHOTS / "4_reply_received.png"))

        body_text = await page.locator("body").inner_text()
        print("page contains 'محاسبية':", "محاسبية" in body_text or "equation" in body_text.lower())

        await browser.close()

    # 5. Verify persistence in DB
    rows = count_rows(user_id)
    convs = rows["assistant_conversations"]
    msgs = rows["assistant_messages"]
    print(f"\n=== DB verification ===")
    print(f"conversations for user: {len(convs)}")
    if convs:
        print(f"  latest: id={convs[0]['id']} title={convs[0]['title']!r} updated_at={convs[0]['updated_at']}")
        conv_id = convs[0]["id"]
        related = [m for m in msgs if m["conversation_id"] == conv_id]
        print(f"  messages in that conv (latest 10 scan): {len(related)}")
        for m in related[:6]:
            print(f"    [{m['role']}] {m['content'][:80]}")
    print("\nRESULT:", "PASS" if convs and any(m["conversation_id"] == convs[0]["id"] for m in msgs) else "FAIL (no persisted conv/messages)")


asyncio.run(main())
