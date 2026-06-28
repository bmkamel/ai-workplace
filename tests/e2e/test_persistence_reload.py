"""Playwright E2E report v2 — adds RELOAD phase.

Flow:
  Phase A — send 3 prompts, verify each writes user+assistant rows to DB.
  Phase B — full page reload; open same conversation from sidebar; verify
            all 6 bubbles re-render with correct text from DB.
  Phase C — send a 4th prompt AFTER reload; verify it appends to the SAME
            conversation_id (no new row in assistant_conversations).

Artifacts under /mnt/documents/bmk-e2e-reports/<run-id>/:
  screenshots/, video/session.webm, trace.zip, console.log,
  results.json, report.html
"""
from __future__ import annotations
import asyncio, json, os, sys, time, html, shutil
from datetime import datetime, timezone
from pathlib import Path
import urllib.request
from playwright.async_api import async_playwright

# ---- config -----------------------------------------------------------------
SUPABASE_URL = os.environ["VITE_SUPABASE_URL"]
ANON_KEY     = os.environ["VITE_SUPABASE_PUBLISHABLE_KEY"]
SERVICE_KEY  = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
PROJECT_REF  = SUPABASE_URL.split("//")[1].split(".")[0]
STORAGE_KEY  = f"sb-{PROJECT_REF}-auth-token"
EMAIL        = os.environ.get("BMK_TEST_EMAIL", "playwright-test@bmk.local")
PASSWORD     = os.environ.get("BMK_TEST_PASSWORD", "PlaywrightTest!2026")
APP          = os.environ.get("BMK_APP_URL", "http://localhost:8080")

RUN_ID   = datetime.now(timezone.utc).strftime("%Y%m%d-%H%M%S")
BASE_DIR = Path(os.environ.get("BMK_REPORT_DIR", "/mnt/documents/bmk-e2e-reports")) / f"{RUN_ID}-reload"
SHOTS    = BASE_DIR / "screenshots"
VIDEO    = BASE_DIR / "video"
for d in (SHOTS, VIDEO):
    d.mkdir(parents=True, exist_ok=True)

PROMPTS_PRE = [
    "قبل-التحميل 1: المعادلة المحاسبية في جملة واحدة.",
    "قبل-التحميل 2: الفرق بين الأصول والالتزامات سطر واحد.",
    "قبل-التحميل 3: عرّف حقوق الملكية بإيجاز.",
]
PROMPT_POST = "بعد-إعادة-التحميل: تابع نفس المحادثة بسطر قصير."

# ---- supabase helpers -------------------------------------------------------
def sign_in():
    req = urllib.request.Request(
        f"{SUPABASE_URL}/auth/v1/token?grant_type=password",
        data=json.dumps({"email": EMAIL, "password": PASSWORD}).encode(),
        headers={"apikey": ANON_KEY, "Content-Type": "application/json"}, method="POST")
    return json.loads(urllib.request.urlopen(req).read())

def rest(path, method="GET"):
    req = urllib.request.Request(
        f"{SUPABASE_URL}/rest/v1/{path}",
        headers={"apikey": SERVICE_KEY, "Authorization": f"Bearer {SERVICE_KEY}"}, method=method)
    body = urllib.request.urlopen(req).read()
    return json.loads(body) if body else []

def cleanup(user_id):
    convs = rest(f"assistant_conversations?user_id=eq.{user_id}&select=id")
    for c in convs:
        rest(f"assistant_conversations?id=eq.{c['id']}", method="DELETE")
    return len(convs)

# ---- ui helpers -------------------------------------------------------------
async def wait_for_textarea(page):
    ta = page.locator("textarea").first
    await ta.wait_for(state="visible", timeout=30_000)
    for _ in range(80):
        if not await ta.is_disabled():
            return ta
        await page.wait_for_timeout(250)
    raise RuntimeError("textarea never became enabled")

async def send_and_wait(page, prompt, expected_bubbles, timeout_s=60):
    ta = await wait_for_textarea(page)
    await ta.fill(prompt)
    await ta.press("Enter")
    deadline = time.time() + timeout_s
    last = 0
    while time.time() < deadline:
        last = await page.evaluate(
            "() => document.querySelectorAll('.whitespace-pre-wrap, .prose').length")
        if last >= expected_bubbles:
            break
        await page.wait_for_timeout(400)
    return last

async def read_bubbles(page):
    return await page.evaluate(
        "() => Array.from(document.querySelectorAll('.whitespace-pre-wrap, .prose'))"
        ".map(n => (n.textContent || '').trim())")

# ---- report rendering -------------------------------------------------------
def render_html(r: dict) -> str:
    color = "#16a34a" if r["verdict"] == "PASS" else "#dc2626"
    rows = []
    for s in r["steps"]:
        ok = s.get("ok", False)
        rows.append(f"""
        <tr style="background:{'#f0fdf4' if ok else '#fef2f2'}">
          <td>{s['phase']}</td><td>{s['label']}</td>
          <td style="font-size:12px;max-width:260px">{html.escape(s.get('detail',''))}</td>
          <td>{'✅' if ok else '❌'}</td>
          <td><code style="font-size:11px">{(s.get('conv_id') or '')[:8]}…</code></td>
          <td>{s.get('screenshot') and f'<a href="screenshots/{s["screenshot"]}">view</a>' or ''}</td>
        </tr>""")
    return f"""<!doctype html><html lang="ar" dir="rtl"><head>
<meta charset="utf-8"><title>BMK E2E Reload Report — {r['run_id']}</title>
<style>
  body{{font-family:system-ui,sans-serif;margin:24px;background:#f8fafc;color:#0f172a}}
  h1{{margin:0 0 4px}} .meta{{color:#64748b;font-size:13px;margin-bottom:18px}}
  .verdict{{display:inline-block;padding:6px 14px;border-radius:8px;color:#fff;
    background:{color};font-weight:600}}
  table{{border-collapse:collapse;width:100%;background:#fff;margin-top:12px}}
  th,td{{border:1px solid #e2e8f0;padding:8px;text-align:right;vertical-align:top;font-size:13px}}
  th{{background:#0f172a;color:#fff}}
  .grid{{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin:16px 0}}
  .card{{background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:12px}}
  .card .v{{font-size:22px;font-weight:700}} .card .l{{font-size:12px;color:#64748b}}
  pre{{background:#0f172a;color:#e2e8f0;padding:12px;border-radius:6px;overflow:auto;font-size:11px}}
  details{{background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:10px;margin-top:14px}}
</style></head><body>
<h1>BMK Assistant — Persistence + Reload E2E</h1>
<div class="meta">Run <code>{r['run_id']}</code> · {r['started_at']} → {r['finished_at']}
 · user <code>{r['user_id']}</code></div>
<div class="verdict">{r['verdict']}</div>

<div class="grid">
  <div class="card"><div class="l">Phases</div><div class="v">3</div></div>
  <div class="card"><div class="l">Steps</div><div class="v">{len(r['steps'])}</div></div>
  <div class="card"><div class="l">Conv rows</div><div class="v">{r['unique_conversations']}</div></div>
  <div class="card"><div class="l">Msg rows</div><div class="v">{r['total_db_messages']}</div></div>
  <div class="card"><div class="l">Errors</div><div class="v">{len(r['errors'])}</div></div>
</div>

<table><thead><tr>
  <th>Phase</th><th>Step</th><th>Detail</th><th>Result</th><th>Conv</th><th>Shot</th>
</tr></thead><tbody>{''.join(rows)}</tbody></table>

<p style="margin-top:18px">
  📹 <a href="video/session.webm">Video</a> · 🧵 <a href="trace.zip">Trace</a>
  · 📜 <a href="console.log">Console</a> · 🗂️ <a href="results.json">JSON</a>
</p>

<details><summary>Raw JSON</summary>
<pre>{html.escape(json.dumps(r, indent=2, ensure_ascii=False))}</pre>
</details>
</body></html>"""

# ---- main -------------------------------------------------------------------
async def main():
    started = datetime.now(timezone.utc).isoformat()
    session = sign_in()
    user_id = session["user"]["id"]
    removed = cleanup(user_id)
    print(f"[setup] {user_id} · cleaned {removed}")

    r = {
        "run_id": RUN_ID, "started_at": started, "finished_at": None,
        "app_url": APP, "user_id": user_id, "email": EMAIL,
        "steps": [], "errors": [], "console": [],
        "verdict": "FAIL", "unique_conversations": 0, "total_db_messages": 0,
        "phase_a_conv_id": None, "phase_b_bubbles": [], "phase_c_conv_id": None,
    }

    def step(phase, label, ok, detail="", conv_id=None, shot=None):
        r["steps"].append({"phase": phase, "label": label, "ok": bool(ok),
                           "detail": detail, "conv_id": conv_id, "screenshot": shot})
        flag = "✅" if ok else "❌"
        print(f"  [{phase}] {label}: {flag} {detail}")

    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        ctx = await browser.new_context(
            viewport={"width": 1280, "height": 1800},
            record_video_dir=str(VIDEO),
            record_video_size={"width": 1280, "height": 800})
        await ctx.tracing.start(screenshots=True, snapshots=True, sources=True)
        page = await ctx.new_page()
        page.on("pageerror", lambda e: r["errors"].append(f"pageerror: {e}"))
        page.on("console",  lambda m: r["console"].append(f"{m.type}: {m.text}"))

        try:
            # ===== Phase A: send 3 prompts ====================================
            print("\n=== Phase A: initial conversation ===")
            await page.goto(APP, wait_until="domcontentloaded")
            await page.evaluate(
                f"window.localStorage.setItem("
                f"{json.dumps(STORAGE_KEY)}, {json.dumps(json.dumps(session))})")
            await page.goto(f"{APP}/assistant", wait_until="networkidle")
            await page.wait_for_timeout(2000)

            first_conv = None
            for i, p in enumerate(PROMPTS_PRE, start=1):
                ui = await send_and_wait(page, p, i * 2)
                shot = f"A_step_{i}.png"
                await page.screenshot(path=str(SHOTS / shot))
                convs = rest(f"assistant_conversations?user_id=eq.{user_id}&select=id,updated_at&order=updated_at.desc")
                cid = convs[0]["id"] if convs else None
                first_conv = first_conv or cid
                msgs = rest(f"assistant_messages?conversation_id=eq.{cid}&select=role,content&order=created_at.asc")
                u = [m for m in msgs if m["role"] == "user"]
                a = [m for m in msgs if m["role"] == "assistant"]
                ok = (ui >= i * 2 and len(u) == i and len(a) == i
                      and u[-1]["content"] == p and cid == first_conv)
                step("A", f"send #{i}", ok,
                     f"ui={ui} db_u={len(u)} db_a={len(a)}", cid, shot)
            r["phase_a_conv_id"] = first_conv

            # ===== Phase B: reload + reopen ===================================
            print("\n=== Phase B: reload & reopen ===")
            await page.reload(wait_until="networkidle")
            await page.wait_for_timeout(2500)
            await page.screenshot(path=str(SHOTS / "B_after_reload.png"))

            # Wait for sidebar History list (cursor-pointer divs) to populate
            sidebar_ok = False
            for _ in range(40):
                count = await page.evaluate(
                    "() => document.querySelectorAll('aside div.cursor-pointer').length")
                if count >= 1:
                    sidebar_ok = True; break
                await page.wait_for_timeout(250)
            step("B", "sidebar shows conversation", sidebar_ok,
                 detail="found history entry" if sidebar_ok else "no entry visible",
                 conv_id=first_conv, shot="B_after_reload.png")

            # Click first conversation in History
            await page.locator("aside div.cursor-pointer").first.click()
            await page.wait_for_timeout(1500)
            # wait for 6 bubbles to render
            for _ in range(40):
                cnt = await page.evaluate(
                    "() => document.querySelectorAll('.whitespace-pre-wrap, .prose').length")
                if cnt >= 6: break
                await page.wait_for_timeout(300)
            bubbles = await read_bubbles(page)
            r["phase_b_bubbles"] = bubbles
            await page.screenshot(path=str(SHOTS / "B_conv_loaded.png"))

            # Compare bubbles to DB content (odd indices = user prompts)
            db_msgs = rest(
                f"assistant_messages?conversation_id=eq.{first_conv}"
                f"&select=role,content&order=created_at.asc")
            db_user = [m["content"] for m in db_msgs if m["role"] == "user"]
            db_asst = [m["content"] for m in db_msgs if m["role"] == "assistant"]

            user_in_ui = all(p in " ".join(bubbles) for p in PROMPTS_PRE)
            step("B", "all 3 user prompts re-rendered", user_in_ui,
                 f"ui_bubbles={len(bubbles)} db_user={len(db_user)}",
                 first_conv, "B_conv_loaded.png")

            asst_in_ui = all(
                any(a[:30] in b for b in bubbles)
                for a in db_asst if a) if db_asst else False
            step("B", "assistant replies re-rendered", asst_in_ui,
                 f"db_assistant={len(db_asst)}", first_conv)

            bubble_count_ok = len(bubbles) >= 6
            step("B", "bubble count >= 6 after reload", bubble_count_ok,
                 f"got {len(bubbles)}", first_conv)

            # ===== Phase C: new prompt appends to same conversation ===========
            print("\n=== Phase C: continue after reload ===")
            ui = await send_and_wait(page, PROMPT_POST, 8)
            await page.screenshot(path=str(SHOTS / "C_after_post_send.png"))
            convs2 = rest(f"assistant_conversations?user_id=eq.{user_id}&select=id")
            same_count = len(convs2) == 1
            step("C", "still exactly 1 conversation row", same_count,
                 f"rows={len(convs2)}", first_conv, "C_after_post_send.png")

            msgs2 = rest(
                f"assistant_messages?conversation_id=eq.{first_conv}"
                f"&select=role,content&order=created_at.asc")
            u2 = [m for m in msgs2 if m["role"] == "user"]
            a2 = [m for m in msgs2 if m["role"] == "assistant"]
            post_ok = (len(u2) == 4 and len(a2) == 4
                       and u2[-1]["content"] == PROMPT_POST
                       and ui >= 8)
            r["phase_c_conv_id"] = first_conv
            step("C", "4th prompt appended to same conv", post_ok,
                 f"ui={ui} db_u={len(u2)} db_a={len(a2)}", first_conv)

        except Exception as e:
            r["errors"].append(f"exception: {type(e).__name__}: {e}")
            print(f"[error] {e}")
        finally:
            await ctx.tracing.stop(path=str(BASE_DIR / "trace.zip"))
            await ctx.close()
            await browser.close()

    for v in VIDEO.glob("*.webm"):
        shutil.move(str(v), str(VIDEO / "session.webm")); break

    convs_final = rest(f"assistant_conversations?user_id=eq.{user_id}&select=id")
    r["unique_conversations"] = len(convs_final)
    if convs_final:
        msgs_final = rest(
            f"assistant_messages?conversation_id=eq.{convs_final[0]['id']}&select=id")
        r["total_db_messages"] = len(msgs_final)
    r["finished_at"] = datetime.now(timezone.utc).isoformat()
    all_ok = bool(r["steps"]) and all(s["ok"] for s in r["steps"])
    r["verdict"] = "PASS" if all_ok else "FAIL"

    (BASE_DIR / "results.json").write_text(
        json.dumps(r, indent=2, ensure_ascii=False), encoding="utf-8")
    (BASE_DIR / "report.html").write_text(render_html(r), encoding="utf-8")
    (BASE_DIR / "console.log").write_text("\n".join(r["console"]), encoding="utf-8")

    print("\n" + "=" * 60)
    print(f"VERDICT: {r['verdict']}")
    print(f"Report:  {BASE_DIR}/report.html")
    sys.exit(0 if all_ok else 1)


if __name__ == "__main__":
    asyncio.run(main())
