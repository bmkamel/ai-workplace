"""bmk_seed.py — Auto-seed test data prerequisites for Playwright scenarios.

Provisioned per-user (idempotent):
  • user_onboarding row (country + industry + target job level, completed)
  • user_career_history row (linked to a virtual_company + job_level)
  • interviews row (status='in_progress') ready for "send message → save"

Uses the Supabase service role via PostgREST (no extra deps).
"""
from __future__ import annotations
import json, os, urllib.request, urllib.error
from typing import Any

SUPABASE_URL = os.environ["VITE_SUPABASE_URL"].rstrip("/")
SERVICE_KEY = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
REST = f"{SUPABASE_URL}/rest/v1"
HEADERS = {
    "apikey": SERVICE_KEY,
    "Authorization": f"Bearer {SERVICE_KEY}",
    "Content-Type": "application/json",
}


def _req(method: str, path: str, body: Any = None, extra_headers: dict | None = None) -> Any:
    data = None if body is None else json.dumps(body).encode()
    hdrs = {**HEADERS, **(extra_headers or {})}
    req = urllib.request.Request(f"{REST}{path}", data=data, headers=hdrs, method=method)
    try:
        with urllib.request.urlopen(req) as r:
            txt = r.read()
            return json.loads(txt) if txt else None
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"{method} {path} → {e.code}: {e.read().decode()[:300]}") from e


def _first(path: str) -> dict | None:
    rows = _req("GET", path)
    return rows[0] if rows else None


def _upsert(table: str, body: dict, on_conflict: str) -> dict:
    rows = _req(
        "POST", f"/{table}?on_conflict={on_conflict}",
        body=[body],
        extra_headers={"Prefer": "resolution=merge-duplicates,return=representation"},
    )
    return rows[0]


def ensure_reference_ids() -> dict[str, str]:
    """Pick the first active country / industry / job_level / virtual_company."""
    country = _first("/countries?is_active=eq.true&select=id,code&limit=1")
    industry = _first("/industries?is_active=eq.true&select=id,slug&limit=1")
    job_level = _first("/job_levels?is_active=eq.true&select=id,slug&order=rank.asc&limit=1")
    company = _first("/virtual_companies?is_active=eq.true&select=id,slug&limit=1")
    missing = [k for k, v in {"country": country, "industry": industry,
                              "job_level": job_level, "company": company}.items() if not v]
    if missing:
        raise RuntimeError(f"missing seeded reference data: {missing}")
    return {
        "country_id": country["id"], "industry_id": industry["id"],
        "job_level_id": job_level["id"], "company_id": company["id"],
    }


def seed_onboarding(user_id: str, refs: dict[str, str]) -> dict:
    _upsert("user_onboarding", {
        "user_id": user_id,
        "country_id": refs["country_id"],
        "industry_id": refs["industry_id"],
        "job_level_id": refs["job_level_id"],
        "target_role": "Financial Analyst",
        "current_step": 4,
        "completed": True,
    }, on_conflict="user_id")
    return _first(f"/user_onboarding?user_id=eq.{user_id}&select=user_id&limit=1") or {"user_id": user_id}


def seed_career_history(user_id: str, refs: dict[str, str]) -> dict:
    # No unique constraint → only insert when none exists for this user
    existing = _first(f"/user_career_history?user_id=eq.{user_id}&select=id&limit=1")
    if existing:
        return existing
    rows = _req("POST", "/user_career_history",
                body=[{"user_id": user_id, "company_id": refs["company_id"],
                       "job_level_id": refs["job_level_id"],
                       "notes": "Auto-seeded for Playwright tests"}],
                extra_headers={"Prefer": "return=representation"})
    return rows[0]


def seed_interview(user_id: str, refs: dict[str, str], reuse: bool = True) -> dict:
    """Return an in_progress interview ready for the scenario.
    reuse=True (default) returns an existing in-progress one if any."""
    if reuse:
        existing = _first(
            f"/interviews?user_id=eq.{user_id}&status=eq.in_progress"
            f"&order=started_at.desc&select=id,status,virtual_company_id,job_level_id&limit=1")
        if existing:
            return existing
    rows = _req("POST", "/interviews", body=[{
        "user_id": user_id,
        "virtual_company_id": refs["company_id"],
        "job_level_id": refs["job_level_id"],
        "status": "in_progress",
        "language": "ar",
    }], extra_headers={"Prefer": "return=representation"})
    return rows[0]


def seed_all(user_id: str, *, fresh_interview: bool = False) -> dict:
    """One-call seeding for the full interview scenario."""
    refs = ensure_reference_ids()
    onboarding = seed_onboarding(user_id, refs)
    career = seed_career_history(user_id, refs)
    interview = seed_interview(user_id, refs, reuse=not fresh_interview)
    return {"refs": refs, "onboarding_user_id": onboarding["user_id"],
            "career_id": career["id"], "interview_id": interview["id"]}


if __name__ == "__main__":
    import sys
    from bmk_auth import bootstrap_session
    session = bootstrap_session()
    uid = session["user"]["id"]
    out = seed_all(uid, fresh_interview="--fresh" in sys.argv)
    print(json.dumps({"user_id": uid, **out}, indent=2))
