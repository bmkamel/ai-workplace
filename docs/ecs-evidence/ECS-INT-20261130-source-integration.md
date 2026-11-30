# ECS MP-01 source integration evidence — 2026-11-30

Status: source-tree integration candidate, not accepted or deployed. Claim: this evidence file; no runtime file edits beyond the verified history merge. Prior canonical ledger: ecs/mp-01/validation-20261130-1656 (136 requirements, all previously UNVERIFIED). Preserve original ECS-MDP-001 scope and IDs, including entrepreneurship and institutional portals.

## Reproducible evidence
- Main parent: 97ef9f53a278cb6776aa815c26cc32c88524ad7c (tree bc924773a95f54fe01e8cce20ccc50da99b467d5).
- Source parent: d61f5841731766a0736f8c33c545f79c4c577f31 (tree 13a36281fa803634919d2ea4a61d7e5665d19bc6).
- Common ancestor: f81dc4d42c031cde35d0780a60f9aa28ce6b299a (tree a8d2c24de17931f793025761b653f29d1a7e9b07).
- GitHub recursive tree API returned nontruncated trees. Compared leaf tuples path/mode/type/blob SHA for all paths against common ancestor. Main 655 entries, source 659, ancestor 654; 5 main-only changed paths, 12 source-only changed paths, no overlapping conflicts. Expected union 660 entries. Created tree 41293fa726681b4ef664b1a716103c7ff8238c71 from main plus exact source blobs. Re-read complete resulting tree: 660 entries, zero mismatches. Created merge commit d37d6604385379b962dd3de3f0d823b18db58678; re-read Git commit API and confirmed both ordered parents and tree SHA.
- Verified existing GitHub workflow triggers: Android tags v* or manual; E2E and QA push main, PR or manual. Cloudflare career-simulation-preview Builds triggers API returned empty list. No PR opened because E2E can use shared database and Lovable API credentials. No deployment or production change. Other external integrations not exhaustively audited.
- Cloudflare last verified deployment v10 698aa546-f0c3-4520-a942-1d26e90f7624; rollback candidate v9 928495aa-e5a5-4530-84ad-bfd425793ac0; no source SHA attestation or actual rollback test.
- Batch22 checksum verified in prior local recovery run. Three expected preimage blobs (4d59612baba3848cf1260a8b0e5dae905e2e6b83, 7574a2f9eeacf6fbd44bbb8840161db30d4c3573, 6a88fcfb59dbde2a57e2c7a2606adc393a3a22ef) returned GitHub 404 this run. Do not apply patch blindly; cumulative Batch21 source still missing. Local recovery guard tests were synthetic, not runtime tests.

## Remaining gates
No app build, database restore, live AI, financial journey, PR, or CI acceptance. G1 and ECS-R1 remain open. Next: recover missing cumulative patches and approved scope/evidence branches, prove deployed artifact identity, isolate database and CI, reproduce build/tests, and validate rollback. No use of ERP database, no payment transactions, no paid new services. Rollback of this candidate: retain original parents and leave the isolated branch unmerged; do not alter main or production. Structural union is not semantic compatibility proof.
