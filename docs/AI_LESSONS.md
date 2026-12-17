# AI Lessons — read before implementing

- VAT/AR: input VAT 1150, output VAT 2050, receivables 1100. Never post tax to 2100 (bank loans). Taxed invoice must fail clearly if VAT account missing.
- GR/IR clearing is 2015: MIGO credits 2015, MIRO/PO invoice clears 2015 — never double-count expense, never credit suppliers 2010 at goods receipt.
- SAP FB60: rent 1000 + 5% VAT = Dr expense 1000 + Dr input VAT 50 = Cr vendor 1050. Manual 1150 line overrides auto-tax; no double count.
- Standards: 79 academy entries, not 97 (97 = registry rows incl. superseded). Never market 97.
- LIFO is not an allowed IAS 2 valuation option; weighted average formula must be correct. Gross margin != net margin.
- Honest claims: no NFT minting, accreditation, real-jobs or points claims until actually built and proven. Build missing parts; do not delete features to fake completeness.
- Lovable is not synced to GitHub: a merge is not live. Batch Lovable transfers to save credits; verify live after publish.
- CI status may be unreadable via connector: state that honestly, add unit tests, never claim green without evidence.
- Non-SAP simulators (#40-#46): screens/codes/fields/workflows live in `src/lib/erp-simulators.ts` over one balanced engine; UI is `ErpSimulatorWorkbench` inside each hub. Training ledger is browser-local per system (not the shared ERP ledger, no points) — do not claim server persistence. Bank is 1020, depreciation 6030/1501; control accounts (1100/2010/1150/2050) and 2100 are blocked for manual journals.
- SAP P0 (#39): a partial MIRO can consume parts of several receipts. Retain the unmatched value per WE line and match only eligible receipts by posting date. A failed allocation must discard the tentative RE number, PO changes and earlier allocations together.
- SAP P0 storage: publish the next React state only after the entire ledger snapshot saves under a lock. Reject stale writers. Use pack minor units for both VAT and variance tolerance (three decimals for KW, OM and BH).
- QA gate: QA Smoke & Typecheck runs typecheck first, then unit tests, build, smoke. Pre-existing type errors on main fail every PR in ~27s; fix them on main, never weaken the gate. Rebase long Codex branches before review or AI_STATE/AI_LESSONS/country-packs will conflict.
- Docs-only required-check deadlock (2026-12-17): a required check whose workflow trigger uses `paths-ignore: docs/**, **/*.md` never reports on docs-only PRs, so branch protection blocks merge forever (ai-workplace #95, bmk-smart-erp #280). Never path-filter a required workflow at the trigger. Always trigger, detect docs-only inside the job, skip heavy steps, and report success. Do not bypass rules to merge around it.
