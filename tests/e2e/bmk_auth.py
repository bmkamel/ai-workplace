"""bmk_auth.py — Self-bootstrapping Supabase auth helper for Playwright tests.

Idempotently provisions a test user via the Admin API (creates if missing,
no-ops if exists), signs in, and exposes helpers to inject the session into
the browser so tests skip the manual sign-in step.

Usage in a test:

    from bmk_auth import bootstrap_session, inject_session
    session = bootstrap_session()         # creates user (if needed) + signs in
    await page.goto(APP)                  # establish origin
    await inject_session(page, session)   # localStorage write
    await page.goto(f"{APP}/assistant")   # already authenticated

Required env vars: VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY,
SUPABASE_SERVICE_ROLE_KEY. Optional: TEST_USER_EMAIL, TEST_USER_PASSWORD.
"""
from __future__ import annotations
import json, os, sys, urllib.request, urllib.error
from typing import Any

SUPABASE_URL = os.environ["VITE_SUPABASE_URL"].rstrip("/")
ANON_KEY = os.environ["VITE_SUPABASE_PUBLISHABLE_KEY"]
SERVICE_KEY = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
PROJECT_REF = SUPABASE_URL.split("//")[1].split(".")[0]
STORAGE_KEY = f"sb-{PROJECT_REF}-auth-token"

EMAIL = os.environ.get("TEST_USER_EMAIL", "playwright-test@bmk.local")
PASSWORD = os.environ.get("TEST_USER_PASSWORD", "PlaywrightTest!2026")


def _post(url: str, body: dict, headers: dict) -> tuple[int, dict]:
    req = urllib.request.Request(
        url, data=json.dumps(body).encode(),
        headers={"Content-Type": "application/json", **headers}, method="POST")
    try:
        with urllib.request.urlopen(req) as r:
            return r.status, json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read() or b"{}")


def _admin_find_user(email: str) -> dict | None:
    """List users (page 1, 1000 max) and return match by email."""
    req = urllib.request.Request(
        f"{SUPABASE_URL}/auth/v1/admin/users?per_page=1000",
        headers={"apikey": SERVICE_KEY, "Authorization": f"Bearer {SERVICE_KEY}"})
    with urllib.request.urlopen(req) as r:
        data = json.loads(r.read())
    for u in data.get("users", []):
        if (u.get("email") or "").lower() == email.lower():
            return u
    return None


def ensure_test_user(email: str = EMAIL, password: str = PASSWORD) -> dict:
    """Create the user via Admin API if missing (email auto-confirmed).
    Returns the user record. Safe to call repeatedly."""
    existing = _admin_find_user(email)
    if existing:
        return existing
    status, body = _post(
        f"{SUPABASE_URL}/auth/v1/admin/users",
        {"email": email, "password": password, "email_confirm": True,
         "user_metadata": {"full_name": "Playwright Test"}},
        {"apikey": SERVICE_KEY, "Authorization": f"Bearer {SERVICE_KEY}"})
    if status >= 300:
        # Race: someone else created it between list & insert
        if "already" in json.dumps(body).lower():
            found = _admin_find_user(email)
            if found: return found
        raise RuntimeError(f"admin create failed [{status}]: {body}")
    print(f"[bmk_auth] created test user: {email}")
    return body


def sign_in(email: str = EMAIL, password: str = PASSWORD) -> dict[str, Any]:
    """Exchange email+password for a full Supabase session (with refresh_token)."""
    status, body = _post(
        f"{SUPABASE_URL}/auth/v1/token?grant_type=password",
        {"email": email, "password": password},
        {"apikey": ANON_KEY})
    if status >= 300 or "access_token" not in body:
        raise RuntimeError(f"sign-in failed [{status}]: {body}")
    return body


def bootstrap_session(email: str = EMAIL, password: str = PASSWORD) -> dict:
    """Ensure user exists → sign in → return session dict ready for injection."""
    ensure_test_user(email, password)
    return sign_in(email, password)


async def inject_session(page, session: dict) -> None:
    """Write the session into the current origin's localStorage.
    The page must already be on the same origin as the app (call page.goto first)."""
    await page.evaluate(
        f"window.localStorage.setItem({json.dumps(STORAGE_KEY)}, {json.dumps(json.dumps(session))})")


async def install_test_mode(page, app_url: str) -> dict:
    """One-call bootstrap: navigate to app origin, inject session, return session.
    Caller can then page.goto(any protected route)."""
    session = bootstrap_session()
    await page.goto(app_url, wait_until="domcontentloaded")
    await inject_session(page, session)
    # Optional: also wire the BMK_TEST_MODE_TOKEN header bypass if available
    test_token = os.environ.get("BMK_TEST_MODE_TOKEN")
    if test_token:
        await page.add_init_script(f"window.__BMK_TEST_TOKEN = {json.dumps(test_token)};")
    return session


if __name__ == "__main__":
    # Smoke test: provision + sign in and print user id
    s = bootstrap_session()
    print(json.dumps({"user_id": s["user"]["id"], "expires_in": s.get("expires_in")}, indent=2))
    sys.exit(0)
