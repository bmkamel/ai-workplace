"""Verify conversation persistence: send 3 messages sequentially, after each one
read assistant_conversations + assistant_messages via REST and assert the message
landed with correct role/content, and that the same conversation is reused."""
# Fail closed before importing Playwright, reading secrets or making network requests.
raise SystemExit('Legacy E2E quarantined: isolated restore and rewritten tests required')

import asyncio, json, os, sys, time
from pathlib import Path
import urllib.request
from playwright.async_api import async_playwright

SCREENSHOTS = Path(__file__).parent / "screenshots_persist"
SCREENSHOTS.mkdir(parents=True, exist_ok=True)

SUPABASE_URL = os.environ["VITE_SUPABASE_URL"]
ANON_KEY = os.environ["VITE_SUPABASE_PUBLISHABLE_KEY"]
SERVICE_KEY = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
PROJECT_REF = SUPABASE_URL.split("//")[1].split(".")[0]
STORAGE_KEY = f"sb-{PROJECT_REF}-auth-token"
EMAIL = "playwright-test@bmk.local"
PASSWORD = "PlaywrightTest!2026"
APP = "http://localhost:8080"

PROMPTS = [
    "اختبار 1: ما هي المعادلة المحاسبية؟ في جملة واحدة.",
    "اختبار 2: ما الفرق بين الأصول والالتزامات؟ سطر واحد.",
    "اختبار 3: عرّف حقوق الملكية بإيجاز.",
]


def sign_in():
    req = urllib.request.Request(
        f"{SUPABASE_URL}/auth/v1/token?grant_type=password",
        data=json.dumps({"email": EMAIL, "password": PASSWORD}).encode(),
        headers={"apikey": ANON_KEY, "Content-Type": "application/json"}, method="POST")
    return json.loads(urllib.request.urlopen(req).read())


def rest(path):
    req = urllib.request.Request(
        f"{SUPABASE_URL}/rest/v1/{path}",
        headers={"apikey": SERVICE_KEY, "Authorization": f"Bearer {SERVICE_KEY}"})
    return json.loads(urllib.request.urlopen(req).read())


def cleanup(user_id):
    """Delete prior test conversations to start fresh."""
    convs = rest(f"assistant_conversations?user_id=eq.{user_id}&select=id")
    for c in convs:
        req = urllib.request.Request(
            f"{SUPABASE_URL}/rest/v1/assistant_conversations?id=eq.{c['id']}",
            headers={"apikey": SERVICE_KEY, "Authorization": f"Bearer {SERVICE_KEY}"},
            method="DELETE")
        urllib.request.urlopen(req).read()
    print(f"cleanup: removed {len(convs)} prior conversation(s)")


async def send_and_wait(page, prompt, expected_count_after):
    """Type a prompt, press Enter, and wait for assistant bubble to settle."""
    ta = page.locator("textarea").first
    await ta.wait_for(state="visible")
    # wait until enabled (agent loaded)
    for _ in range(60):
        if not await ta.is_disabled():
            break
        await page.wait_for_timeout(250)
    await ta.fill(prompt)
    # press Enter to submit
    await ta.press("Enter")
    # wait until UI count of message bubbles reaches expected
    deadline = time.time() + 60
    last_count = 0
    while time.time() < deadline:
        # bubbles: divs with class containing whitespace-pre-wrap
        last_count = await page.evaluate("() => document.querySelectorAll('.whitespace-pre-wrap, .prose').length")
        if last_count >= expected_count_after:
            break
        await page.wait_for_timeout(500)
    return last_count


async def main():
    session = sign_in()
    user_id = session["user"]["id"]
    cleanup(user_id)
    print(f"signed in: {user_id}")

    results = {"steps": [], "errors": []}

    async with async_playwright() as pw:
        b = await pw.chromium.launch(headless=True)
        ctx = await b.new_context(viewport={"width": 1280, "height": 1800})
        page = await ctx.new_page()
        page.on("pageerror", lambda e: results["errors"].append(f"pageerror: {e}"))

        await page.goto(APP, wait_until="domcontentloaded")
        await page.evaluate(f"window.localStorage.setItem({json.dumps(STORAGE_KEY)}, {json.dumps(json.dumps(session))})")
        await page.goto(f"{APP}/assistant", wait_until="networkidle")
        await page.wait_for_timeout(2500)

        if "/auth" in page.url:
            print("FAIL: redirected to /auth"); sys.exit(1)

        first_conv_id = None
        for i, prompt in enumerate(PROMPTS, start=1):
            expected_bubbles = i * 2  # user + assistant after each round
            ui_count = await send_and_wait(page, prompt, expected_bubbles)
            await page.screenshot(path=str(SCREENSHOTS / f"step_{i}.png"))

            # Read DB
            convs = rest(f"assistant_conversations?user_id=eq.{user_id}&select=id,title,updated_at&order=updated_at.desc")
            assert convs, f"step {i}: no conversation row found"
            conv_id = convs[0]["id"]
            if first_conv_id is None:
                first_conv_id = conv_id
            else:
                assert conv_id == first_conv_id, f"step {i}: conversation_id changed ({conv_id} vs {first_conv_id})"

            msgs = rest(f"assistant_messages?conversation_id=eq.{conv_id}&select=role,content,created_at&order=created_at.asc")
            # filter out system messages if any
            chat_msgs = [m for m in msgs if m["role"] in ("user", "assistant")]

            user_msgs = [m for m in chat_msgs if m["role"] == "user"]
            assistant_msgs = [m for m in chat_msgs if m["role"] == "assistant"]

            last_user_ok = user_msgs and user_msgs[-1]["content"] == prompt
            assistant_has_reply = len(assistant_msgs) == i and len(assistant_msgs[-1]["content"]) > 0

            step = {
                "step": i,
                "prompt": prompt,
                "ui_bubbles": ui_count,
                "db_total_msgs": len(chat_msgs),
                "db_user_msgs": len(user_msgs),
                "db_assistant_msgs": len(assistant_msgs),
                "last_user_matches": bool(last_user_ok),
                "assistant_replied": bool(assistant_has_reply),
                "assistant_preview": assistant_msgs[-1]["content"][:100] if assistant_msgs else None,
                "conv_id": conv_id,
            }
            results["steps"].append(step)
            print(f"step {i}: ui={ui_count} db={len(chat_msgs)} user_ok={last_user_ok} reply_ok={assistant_has_reply}")
            print(f"   ↳ {step['assistant_preview']!r}")

        await b.close()

    # Verdict
    all_ok = all(
        s["last_user_matches"]
        and s["assistant_replied"]
        and s["db_user_msgs"] == s["step"]
        and s["db_assistant_msgs"] == s["step"]
        for s in results["steps"]
    )
    print("\n" + "=" * 60)
    print("PERSISTENCE VERIFICATION:", "PASS ✅" if all_ok else "FAIL ❌")
    print(f"Single conversation reused: {len({s['conv_id'] for s in results['steps']}) == 1}")
    print(f"Pageerrors: {len(results['errors'])}")
    if results["errors"]:
        for e in results["errors"]: print("  -", e)
    sys.exit(0 if all_ok else 1)


asyncio.run(main())
