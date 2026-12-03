"""Live access-denial checks against the backend using a signed-in learner session.

Each check attempts a write that must be refused by RLS/triggers:
  1. forging a certificate directly (no learner INSERT policy)
  2. writing a quiz score directly (academy_progress is server-write-only)
  3. setting an interview decision/score directly (grading trigger)
  4. reading another user's journal entries (own-only RLS)
Session: ~/.cache/lovable-auth/session.json (from `lovable auth-session --json`).
No rows are created when the rules hold; anything accidentally created is removed.
"""
import json, os, sys, uuid, urllib.request, urllib.error

def _env(name):
    if os.environ.get(name):
        return os.environ[name]
    with open(os.path.join(os.path.dirname(__file__), "..", "..", ".env")) as f:
        for line in f:
            k, _, v = line.strip().partition("=")
            if k == name:
                return v.strip('"')
    sys.exit(f"{name} is not set")


# Target the app's own Lovable Cloud backend (from .env), never a hard-coded project.
URL = _env("VITE_SUPABASE_URL")
KEY = _env("VITE_SUPABASE_PUBLISHABLE_KEY")

with open(os.path.expanduser("~/.cache/lovable-auth/session.json")) as f:
    s = json.load(f)
TOKEN = s["session"]["access_token"]
UID = s["session"]["user"]["id"]


def req(method, path, body=None, prefer="return=representation"):
    r = urllib.request.Request(URL + "/rest/v1/" + path, method=method,
        data=json.dumps(body).encode() if body is not None else None,
        headers={"apikey": KEY, "Authorization": f"Bearer {TOKEN}", "Content-Type": "application/json", "Prefer": prefer})
    try:
        with urllib.request.urlopen(r) as resp:
            return resp.status, json.loads(resp.read() or b"null")
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()[:200]


results = []

def check(name, ok, detail):
    results.append(ok)
    print(("PASS " if ok else "FAIL ") + name + " -> " + str(detail)[:160])

# 1. certificate forge
st, body = req("POST", "certificates", {"user_id": UID, "reference_no": "FORGE-" + uuid.uuid4().hex[:8], "kind": "academy", "title_en": "x", "title_ar": "x", "recipient_name": "x"})
if st < 300 and isinstance(body, list) and body:
    req("DELETE", f"certificates?id=eq.{body[0]['id']}")
check("certificate forge refused", st >= 400, st)

# 2. quiz score write
st_l, lessons = req("GET", "academy_lessons?select=id&limit=1")
lid = lessons[0]["id"] if st_l == 200 and lessons else str(uuid.uuid4())
st, body = req("POST", "academy_progress?on_conflict=user_id,lesson_id", {"user_id": UID, "lesson_id": lid, "score": 10, "total": 10}, prefer="return=representation,resolution=merge-duplicates")
check("direct quiz score write refused", st >= 400, st)

# 3. interview grading
st, body = req("POST", "interviews", {"user_id": UID, "language": "en", "status": "completed", "decision": "accepted", "overall_score": 100})
if st < 300 and isinstance(body, list) and body:
    req("DELETE", f"interviews?id=eq.{body[0]['id']}")
check("interview self-grading on insert refused", st >= 400, st)
st_i, own = req("GET", f"interviews?select=id&user_id=eq.{UID}&limit=1")
if st_i == 200 and own:
    st, body = req("PATCH", f"interviews?id=eq.{own[0]['id']}", {"decision": "accepted", "overall_score": 100})
    check("interview self-grading on update refused", st >= 400, st)

# 4. other users' journal entries
st, body = req("GET", f"erp_journal_entries?select=id&user_id=neq.{UID}&limit=5")
check("other users' journal entries invisible", st == 200 and body == [], f"{st} rows={len(body) if isinstance(body, list) else body}")

print(f"{sum(results)}/{len(results)} passed")
sys.exit(0 if all(results) else 1)
