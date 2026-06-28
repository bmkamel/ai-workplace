"""Playwright E2E report generator for BMK Assistant persistence.

Verifies that messages typed in /assistant are written to:
  - public.assistant_conversations (single row reused across turns)
  - public.assistant_messages       (user + assistant rows, correct content)

Produces a full report bundle under /mnt/documents/bmk-e2e-reports/<run-id>/:
  - screenshots/step_<n>_before.png, step_<n>_after.png
  - video/session.webm                (full session recording)
  - trace.zip                         (Playwright trace, open with `playwright show-trace`)
  - console.log                       (browser console output)
  - results.json                      (machine-readable verdict + DB snapshots)
  - report.html                       (human-readable summary)

Env required:
  VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, SUPABASE_SERVICE_ROLE_KEY
Optional:
  BMK_APP_URL (default http://localhost:8080)
  BMK_REPORT_DIR (default /mnt/documents/bmk-e2e-reports)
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
BASE_DIR = Path(os.environ.get("BMK_REPORT_DIR", "/mnt/documents/bmk-e2e-reports")) / RUN_ID
SHOTS    = BASE_DIR / "screenshots"
VIDEO    = BASE_DIR / "video"
for d in (SHOTS, VIDEO):
    d.mkdir(parents=True, exist_ok=True)

PROMPTS = [
    "تقرير 1: ما هي المعادلة المحاسبية؟ في جملة واحدة.",
    "تقرير 2: ما الفرق بين الأصول والالتزامات؟ سطر واحد.",
    "تقرير 3: عرّف حقوق الملكية بإيجاز.",
]

# ---- supabase helpers -------------------------------------------------------
def sign_in():
    req = urllib.request.Request(
        f"{SUPABASE_URL}/auth/v1/token?grant_type=password",
        data=json.dumps({"email": EMAIL, "password": PASSWORD}).encode(),
        headers={"apikey": ANON_KEY, "Content-Type": "application/json"},
        method="POST")
    return json.loads(urllib.request.urlopen(req).read())

def rest(path, method="GET"):
    req = urllib.request.Request(
        f"{SUPABASE_URL}/rest/v1/{path}",
        headers={"apikey": SERVICE_KEY, "Authorization": f"Bearer {SERVICE_KEY}"},
        method=method)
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
    raise RuntimeError("textarea never became enabled (agent did not load)")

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

# ---- report rendering -------------------------------------------------------
def render_html(results: dict) -> str:
    verdict_color = "#16a34a" if results["verdict"] == "PASS" else "#dc2626"
    rows = []
    for s in results["steps"]:
        ok = s["last_user_matches"] and s["assistant_replied"]
        rows.append(f"""
        <tr style="background:{'#f0fdf4' if ok else '#fef2f2'}">
          <td>{s['step']}</td>
          <td style="max-width:240px">{html.escape(s['prompt'])}</td>
          <td>{s['ui_bubbles']}</td>
          <td>{s['db_user_msgs']} / {s['db_assistant_msgs']}</td>
          <td>{'✅' if s['last_user_matches'] else '❌'}</td>
          <td>{'✅' if s['assistant_replied'] else '❌'}</td>
          <td style="max-width:360px;font-family:monospace;font-size:12px">
              {html.escape((s['assistant_preview'] or '')[:180])}</td>
          <td><code style="font-size:11px">{s['conv_id'][:8]}…</code></td>
          <td>
            <a href="screenshots/step_{s['step']}_before.png">before</a> ·
            <a href="screenshots/step_{s['step']}_after.png">after</a>
          </td>
        </tr>""")
    return f"""<!doctype html><html lang="ar" dir="rtl"><head>
<meta charset="utf-8"><title>BMK E2E Report — {results['run_id']}</title>
<style>
  body{{font-family:system-ui,-apple-system,sans-serif;margin:24px;color:#0f172a;background:#f8fafc}}
  h1{{margin:0 0 4px}} .meta{{color:#64748b;font-size:13px;margin-bottom:18px}}
  .verdict{{display:inline-block;padding:6px 14px;border-radius:8px;color:#fff;
    background:{verdict_color};font-weight:600;font-size:14px}}
  table{{border-collapse:collapse;width:100%;background:#fff;margin-top:12px}}
  th,td{{border:1px solid #e2e8f0;padding:8px;text-align:right;vertical-align:top;font-size:13px}}
  th{{background:#0f172a;color:#fff;font-weight:600}}
  .grid{{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:16px 0}}
  .card{{background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:12px}}
  .card .v{{font-size:22px;font-weight:700;color:#0f172a}}
  .card .l{{font-size:12px;color:#64748b}}
  a{{color:#0ea5e9}}
  details{{background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:10px;margin-top:14px}}
  pre{{background:#0f172a;color:#e2e8f0;padding:12px;border-radius:6px;overflow:auto;font-size:11px}}
</style></head><body>
<h1>BMK Assistant — Persistence E2E Report</h1>
<div class="meta">Run <code>{results['run_id']}</code> · {results['started_at']} → {results['finished_at']}
 · المستخدم <code>{results['user_id']}</code></div>
<div class="verdict">{results['verdict']}</div>

<div class="grid">
  <div class="card"><div class="l">Steps</div><div class="v">{len(results['steps'])}</div></div>
  <div class="card"><div class="l">Conversations created</div><div class="v">{results['unique_conversations']}</div></div>
  <div class="card"><div class="l">Total DB messages</div><div class="v">{results['total_db_messages']}</div></div>
  <div class="card"><div class="l">Page errors</div><div class="v">{len(results['errors'])}</div></div>
</div>

<table>
<thead><tr>
  <th>#</th><th>Prompt</th><th>UI bubbles</th><th>DB user/asst</th>
  <th>User saved</th><th>Assistant saved</th><th>Assistant preview</th>
  <th>Conv ID</th><th>Shots</th>
</tr></thead>
<tbody>{''.join(rows)}</tbody>
</table>

<p style="margin-top:18px">
  📹 <a href="video/session.webm">Session video</a> ·
  🧵 <a href="trace.zip">Playwright trace</a> ·
  📜 <a href="console.log">Console log</a> ·
  🗂️ <a href="results.json">results.json</a>
</p>

<details><summary>Raw JSON</summary>
<pre>{html.escape(json.dumps(results, indent=2, ensure_ascii=False))}</pre>
</details>
</body></html>"""

# ---- main -------------------------------------------------------------------
async def main():
    started = datetime.now(timezone.utc).isoformat()
    session = sign_in()
    user_id = session["user"]["id"]
    removed = cleanup(user_id)
    print(f"[setup] signed in {user_id} · removed {removed} prior conversation(s)")

    results = {
        "run_id": RUN_ID, "started_at": started, "finished_at": None,
        "app_url": APP, "user_id": user_id, "email": EMAIL,
        "steps": [], "errors": [], "console": [],
        "verdict": "FAIL", "unique_conversations": 0, "total_db_messages": 0,
        "artifacts": {
            "html": "report.html", "json": "results.json",
            "video_dir": "video", "screenshots_dir": "screenshots",
            "trace": "trace.zip", "console_log": "console.log",
        },
    }

    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        ctx = await browser.new_context(
            viewport={"width": 1280, "height": 1800},
            record_video_dir=str(VIDEO),
            record_video_size={"width": 1280, "height": 800},
        )
        await ctx.tracing.start(screenshots=True, snapshots=True, sources=True)
        page = await ctx.new_page()
        page.on("pageerror", lambda e: results["errors"].append(f"pageerror: {e}"))
        page.on("console",  lambda m: results["console"].append(f"{m.type}: {m.text}"))

        try:
            await page.goto(APP, wait_until="domcontentloaded")
            await page.evaluate(
                f"window.localStorage.setItem("
                f"{json.dumps(STORAGE_KEY)}, {json.dumps(json.dumps(session))})")
            await page.goto(f"{APP}/assistant", wait_until="networkidle")
            await page.wait_for_timeout(2500)

            if "/auth" in page.url:
                raise RuntimeError(f"redirected to {page.url} — session injection failed")

            first_conv = None
            for i, prompt in enumerate(PROMPTS, start=1):
                await page.screenshot(path=str(SHOTS / f"step_{i}_before.png"))
                expected = i * 2
                ui = await send_and_wait(page, prompt, expected)
                await page.screenshot(path=str(SHOTS / f"step_{i}_after.png"))

                convs = rest(
                    f"assistant_conversations?user_id=eq.{user_id}"
                    f"&select=id,title,updated_at&order=updated_at.desc")
                conv_id = convs[0]["id"] if convs else None
                first_conv = first_conv or conv_id

                msgs = rest(
                    f"assistant_messages?conversation_id=eq.{conv_id}"
                    f"&select=role,content,created_at&order=created_at.asc") if conv_id else []
                chat = [m for m in msgs if m["role"] in ("user", "assistant")]
                u = [m for m in chat if m["role"] == "user"]
                a = [m for m in chat if m["role"] == "assistant"]
                last_user_ok = bool(u and u[-1]["content"] == prompt)
                asst_ok = len(a) == i and len(a[-1]["content"]) > 0 if a else False

                step = {
                    "step": i, "prompt": prompt,
                    "ui_bubbles": ui,
                    "db_total_msgs": len(chat),
                    "db_user_msgs": len(u), "db_assistant_msgs": len(a),
                    "last_user_matches": last_user_ok,
                    "assistant_replied": asst_ok,
                    "assistant_preview": (a[-1]["content"] if a else None),
                    "conv_id": conv_id,
                    "conv_reused": conv_id == first_conv,
                }
                results["steps"].append(step)
                print(f"[step {i}] ui={ui} db={len(chat)} user_ok={last_user_ok} "
                      f"asst_ok={asst_ok} conv={conv_id[:8] if conv_id else '∅'}")
        except Exception as e:
            results["errors"].append(f"exception: {type(e).__name__}: {e}")
            print(f"[error] {e}")
        finally:
            await ctx.tracing.stop(path=str(BASE_DIR / "trace.zip"))
            await ctx.close()
            await browser.close()

    # roll up video to deterministic name
    for v in VIDEO.glob("*.webm"):
        shutil.move(str(v), str(VIDEO / "session.webm"))
        break

    # verdict
    results["unique_conversations"] = len({s["conv_id"] for s in results["steps"] if s["conv_id"]})
    results["total_db_messages"] = sum(s["db_total_msgs"] for s in results["steps"])
    results["finished_at"] = datetime.now(timezone.utc).isoformat()
    all_ok = (results["steps"] and results["unique_conversations"] == 1 and all(
        s["last_user_matches"] and s["assistant_replied"]
        and s["db_user_msgs"] == s["step"] and s["db_assistant_msgs"] == s["step"]
        for s in results["steps"]))
    results["verdict"] = "PASS" if all_ok else "FAIL"

    # write artifacts
    (BASE_DIR / "results.json").write_text(
        json.dumps(results, indent=2, ensure_ascii=False), encoding="utf-8")
    (BASE_DIR / "report.html").write_text(render_html(results), encoding="utf-8")
    (BASE_DIR / "console.log").write_text("\n".join(results["console"]), encoding="utf-8")

    print("\n" + "=" * 60)
    print(f"VERDICT: {results['verdict']}")
    print(f"Report:  {BASE_DIR}/report.html")
    print(f"JSON:    {BASE_DIR}/results.json")
    print(f"Video:   {BASE_DIR}/video/session.webm")
    print(f"Trace:   {BASE_DIR}/trace.zip")
    sys.exit(0 if all_ok else 1)


if __name__ == "__main__":
    asyncio.run(main())
