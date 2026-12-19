# Group 1 panel 18:59 verification — 2026-12-19 Dubai

12 findings. Live rolled-back negative tests (zero Lovable credits):
- anon SELECT career_levels: DENIED 42501 (0027; scanner class regenerated).
- anon SELECT work_tasks: DENIED 42501 (no anon grant).
- authenticated self-purchase: ALLOWED before fix — own 999-credit listing
  inserted into marketplace_purchases at price 0 (real gap).
- authenticated self role insert: DENIED 42501.
Remaining classes are the previously mapped AI-steering / public-AI owner
policy (kept, limited) / contact / fake-score classes verified in
group1-panel-1706-verification-20261219.md; zero NOT claimed, re-run required.

Fix: migration 0030 (next free number; 0028 proposed in PR #226, 0029
applied) — purchases RPC-only via acquire_marketplace_listing (published,
not owner, price from listing, paid refused while points/payment disabled),
client purchase writes revoked, listing payload not client-readable, anon
listing read revoked. UI uses the server function. Apply 0030 live after
publish via Lovable database tool, zero credits, then negative re-tests.
